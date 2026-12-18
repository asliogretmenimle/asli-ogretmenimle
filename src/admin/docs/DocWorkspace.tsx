/**
 * AI belge çalışma alanı: solda sohbet (öğrenci bilgisi / istek), sağda belge.
 * Ders planı: plan + çalışma kâğıdı + cevap anahtarı + veli notu, hepsi PDF.
 * LGS denemesi: kitapçık + cevap anahtarı (PDF), çevrim içi yayın ve kazanım bazlı sonuç raporu.
 * Üretim arka planda sürer (background); sayfa kapatılıp açılsa da sonuç alınır.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowUp, ChevronLeft, Download, FileDown, LoaderCircle, RotateCcw, Sparkles, TriangleAlert } from 'lucide-react'
import { grades } from '../../data/curriculum'
import type { Grade } from '../../data/types'
import { cleanExam, type ExamDoc } from '../../components/exam/exam'
import { PrintHost, printDocument } from '../../components/print'
import { studioCall } from '../api'
import { sb } from '../supabase'
import { Button, Card, Empty, Select, Tabs, cx, inputCls, useToast } from '../ui'
import { useImageAttach } from '../studio/parts'
import { recordUsage, type OpenAIUsage } from '../studio/usage'
import { ExamPreview, ExamPublish, ExamResults, ExamSettingsCard, examPrintActions } from './ExamPanel'
import { ParentNote, PlanBody, WorksheetBody, WorksheetKey } from './PlanView'
import {
  defaultExamSettings,
  examContext,
  isExam,
  isPlan,
  kindInfo,
  nowIso,
  planContext,
  type AiDoc,
  type DocKind,
  type DocMessage,
  type ExamSettings,
  type PlanDoc,
} from './model'

const POLL_MS = 2500
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

type Poll = { status: string; result?: { reply?: string; doc?: PlanDoc | ExamDoc | null }; error?: string; usage?: OpenAIUsage | null; model?: string | null; effort?: string | null }

const CHIPS: Record<DocKind, string[]> = {
  plan: [
    'Elif 6. sınıf. Kesirlerde toplama-çıkarmada zorlanıyor, paydaları topluyor. Görsel öğreniyor, futbolu seviyor. 4 hafta, haftada 2 ders, 60 dk.',
    'Kerem 8. sınıf, LGS’ye hazırlanıyor. Üslü ve kareköklü ifadelerde hızlı ama dikkatsiz; veri analizinde iyi. 6 haftalık yoğun plan.',
    '3. sınıf öğrencisi; çarpım tablosunu ezberliyor ama anlamını açıklayamıyor. 3 hafta, haftada 3 kısa ders (40 dk).',
  ],
  exam: ['Seçili kazanımlardan LGS formatında deneme hazırla.', 'Yeni nesil, okuma ağırlıklı ve günlük hayat bağlamlı bir deneme hazırla.', 'Bir önceki denemeye benzer ama farklı sorulardan ikinci bir deneme hazırla.'],
}

export function DocWorkspace({ kind }: { kind: DocKind }) {
  const { id = '' } = useParams()
  const toast = useToast()
  const info = kindInfo[kind]
  const [row, setRow] = useState<AiDoc | null>(null)
  const ref = useRef<AiDoc | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState<{ job: string; at: number } | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [tab, setTab] = useState('main')
  const alive = useRef(true)
  const chain = useRef<Promise<void>>(Promise.resolve())
  const chatEnd = useRef<HTMLDivElement>(null)
  const att = useImageAttach()

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  // Kayıtlar sıraya konur: geç kalan bir kayıt yenisinin üzerine yazamaz
  const save = useCallback(
    (next: AiDoc) => {
      ref.current = next
      setRow(next)
      const p = chain.current
        .then(async () => {
          const { error } = await sb.from('ai_docs').update({ title: next.title, messages: next.messages, doc: next.doc, settings: next.settings }).eq('id', next.id)
          if (error) throw error
        })
        .catch((e: { message?: string }) => toast(`Kaydedilemedi: ${e.message ?? e}`, 'error'))
      chain.current = p
      return p
    },
    [toast],
  )
  const patch = (fn: (r: AiDoc) => AiDoc) => (ref.current ? save(fn(ref.current)) : Promise.resolve())

  const settings = (row?.settings ?? {}) as Partial<ExamSettings>
  const examSettings: ExamSettings = { ...defaultExamSettings(), ...settings }
  const planGrade = (settings.grade ?? 6) as Grade

  // ---------------------------------------------------------------- üretim
  const finish = async (job: string, p: Poll, prompt: string) => {
    if (p.usage) recordUsage({ responseId: job, usage: p.usage, model: p.model, effort: p.effort, mode: kind, docId: id })
    if (p.status === 'completed' && p.result) {
      const raw = p.result.doc ?? null
      const doc = raw && kind === 'exam' && isExam(raw) ? cleanExam(raw) : raw
      await patch((r) => ({
        ...r,
        doc: doc ?? r.doc,
        title: doc?.title && (!r.doc || r.title === 'Yeni belge') ? doc.title : r.title,
        messages: [...r.messages.filter((m) => m.pending !== job && m.job !== job), { role: 'assistant', text: p.result!.reply || 'Hazır.', at: nowIso() }],
      }))
      if (doc) setTab('main')
    } else {
      await patch((r) => ({
        ...r,
        messages: [...r.messages.filter((m) => m.pending !== job && m.job !== job), { role: 'error', text: p.error ?? 'Üretim başarısız oldu.', at: nowIso(), prompt }],
      }))
    }
    setBusy(null)
  }

  const poll = async (job: string, prompt: string) => {
    let fails = 0
    while (alive.current) {
      await sleep(POLL_MS)
      if (!alive.current) return
      try {
        const p = await studioCall<Poll>({ action: 'poll', id: job })
        fails = 0
        if (p.status === 'completed' || p.status === 'failed') return finish(job, p, prompt)
      } catch (e) {
        if (++fails >= 5) {
          // İş OpenAI'de sürüyor olabilir: kimliği sakla, "Sonucu kurtar" ile alınabilsin
          await patch((r) => ({
            ...r,
            messages: [...r.messages.filter((m) => m.pending !== job), { role: 'error', text: `Bağlantı sorunu: ${(e as Error).message}`, at: nowIso(), prompt, job }],
          }))
          return setBusy(null)
        }
      }
    }
  }

  const run = async (prompt: string, images: string[] = []) => {
    const r = ref.current
    if (!r || busy || !prompt.trim()) return
    const history = r.messages.filter((m) => (m.role === 'user' || m.role === 'assistant') && !m.pending && m.text.trim()).map((m) => ({ role: m.role, text: m.text }))
    const withUser: AiDoc = { ...r, messages: [...r.messages, { role: 'user', text: prompt, at: nowIso() }] }
    save(withUser)
    setBusy({ job: '', at: Date.now() })
    try {
      const context = kind === 'exam' ? examContext(examSettings) : planContext({ grade: planGrade })
      const { id: job } = await studioCall<{ id: string }>({ action: 'start', mode: kind, prompt, history, current: r.doc, context, images, doc: r.id })
      setBusy({ job, at: Date.now() })
      await save({ ...withUser, messages: [...withUser.messages, { role: 'assistant', text: '', at: nowIso(), pending: job, prompt }] })
      await poll(job, prompt)
    } catch (e) {
      setBusy(null)
      await save({ ...withUser, messages: [...withUser.messages, { role: 'error', text: (e as Error).message, at: nowIso(), prompt }] })
    }
  }

  const recover = async (job: string, prompt: string) => {
    if (busy) return
    setBusy({ job, at: Date.now() })
    try {
      const p = await studioCall<Poll>({ action: 'poll', id: job })
      if (p.status === 'completed' || p.status === 'failed') return await finish(job, p, prompt)
      await patch((r) => ({ ...r, messages: [...r.messages.filter((m) => m.job !== job), { role: 'assistant', text: '', at: nowIso(), pending: job, prompt }] }))
      await poll(job, prompt)
    } catch (e) {
      setBusy(null)
      toast(`Sonuç kurtarılamadı: ${(e as Error).message}`, 'error')
    }
  }

  const send = () => {
    const t = draft.trim()
    if (!t || busy) return
    const imgs = att.images
    setDraft('')
    att.setImages([])
    run(t, imgs)
  }

  // ---------------------------------------------------------------- yükleme
  useEffect(() => {
    let cancelled = false
    sb.from('ai_docs')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error || !data) return setLoadError(error?.message ?? 'Belge bulunamadı')
        const r = { ...(data as AiDoc), messages: (data.messages ?? []) as DocMessage[], settings: data.settings ?? {} }
        ref.current = r
        setRow(r)
        const last = r.messages[r.messages.length - 1]
        if (last?.pending) {
          // Sayfa yeniden açıldı: devam eden üretimi izlemeyi sürdür
          setBusy({ job: last.pending, at: new Date(last.at).getTime() })
          poll(last.pending, last.prompt ?? '')
        }
      })
    return () => {
      cancelled = true
    }
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!busy) return
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - busy.at) / 1000)), 500)
    return () => clearInterval(t)
  }, [busy])

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [row?.messages.length, busy])

  if (loadError) return <Empty title="Belge açılamadı" desc={loadError} action={<Link to={`/yonetim/${info.path}`} className="font-extrabold text-brand">{info.plural}</Link>} />
  if (!row)
    return (
      <div className="grid h-[60vh] place-items-center">
        <LoaderCircle className="animate-spin text-brand" size={32} />
      </div>
    )

  const doc = row.doc
  const plan = isPlan(doc) ? doc : null
  const exam = isExam(doc) ? doc : null
  const visible = row.messages.filter((m) => !m.pending)

  const tabs =
    kind === 'plan'
      ? [
          { value: 'main', label: 'Ders planı' },
          { value: 'sheet', label: 'Çalışma kâğıdı' },
          { value: 'key', label: 'Cevap anahtarı' },
          { value: 'parent', label: 'Veli notu' },
        ]
      : [
          { value: 'main', label: 'Kitapçık' },
          { value: 'results', label: 'Sonuçlar' },
          { value: 'publish', label: 'Yayın' },
        ]

  const printActions = plan
    ? [
        { label: 'Ders planı', run: () => printDocument(`${plan.title} - Ders planı`, <PlanBody d={plan} print />) },
        { label: 'Çalışma kâğıdı', run: () => printDocument(`${plan.worksheet.title} - Çalışma kağıdı`, <WorksheetBody d={plan} print />) },
        { label: 'Cevap anahtarı', run: () => printDocument(`${plan.worksheet.title} - Cevap anahtarı`, <WorksheetKey d={plan} />) },
        { label: 'Veli notu', run: () => printDocument(`${plan.title} - Veli notu`, <ParentNote d={plan} />) },
      ]
    : exam
      ? examPrintActions(exam)
      : []

  return (
    <div className="space-y-4">
      <PrintHost />
      <div className="flex flex-wrap items-center gap-2">
        <Link to={`/yonetim/${info.path}`} className="inline-flex items-center gap-1 text-sm font-extrabold text-ink-soft hover:text-ink">
          <ChevronLeft size={16} /> {info.plural}
        </Link>
        <input
          defaultValue={row.title}
          onBlur={(e) => e.target.value.trim() && e.target.value !== row.title && patch((r) => ({ ...r, title: e.target.value.trim().slice(0, 200) }))}
          className="min-w-0 flex-1 rounded-xl bg-transparent px-2 py-1 text-xl font-black outline-none focus:bg-white focus:ring-1 focus:ring-line"
          aria-label="Başlık"
        />
        {printActions.map((a) => (
          <Button key={a.label} size="sm" variant="secondary" icon={<FileDown size={15} />} onClick={a.run}>
            {a.label} PDF
          </Button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(320px,400px)_1fr]">
        {/* Sol: ayarlar + sohbet */}
        <div className="space-y-4">
          <Card pad>
            {kind === 'exam' ? (
              <ExamSettingsCard value={examSettings} disabled={!!busy} onChange={(v) => patch((r) => ({ ...r, settings: v }))} />
            ) : (
              <label className="flex items-center gap-3 text-sm font-bold">
                <span className="text-ink-soft">Öğrencinin sınıfı</span>
                <Select value={String(planGrade)} onChange={(g) => patch((r) => ({ ...r, settings: { ...r.settings, grade: Number(g) as Grade } }))} options={grades.map((g) => ({ value: String(g), label: `${g}. sınıf` }))} />
              </label>
            )}
          </Card>

          <Card pad>
            <div className="max-h-[50vh] space-y-3 overflow-auto">
              {!visible.length && (
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-ink-soft">{info.desc}</p>
                  {CHIPS[kind].map((c) => (
                    <button key={c} type="button" onClick={() => setDraft(c)} className="block w-full rounded-xl bg-paper px-3 py-2 text-left text-sm font-semibold hover:bg-brand-soft">
                      {c}
                    </button>
                  ))}
                </div>
              )}
              {visible.map((m, i) =>
                m.role === 'user' ? (
                  <div key={i} className="ml-8 rounded-2xl rounded-br-md bg-ink px-3 py-2 text-sm font-semibold whitespace-pre-wrap text-white">
                    {m.text}
                  </div>
                ) : m.role === 'error' ? (
                  <div key={i} className="rounded-2xl bg-bad-soft px-3 py-2 text-sm font-semibold text-red-900 ring-1 ring-red-200">
                    <p className="flex gap-2">
                      <TriangleAlert size={16} className="mt-0.5 shrink-0" /> {m.text}
                    </p>
                    {!busy && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {m.job && (
                          <Button size="sm" variant="secondary" icon={<Download size={14} />} onClick={() => recover(m.job!, m.prompt ?? '')}>
                            Sonucu kurtar
                          </Button>
                        )}
                        {m.prompt && (
                          <Button size="sm" variant={m.job ? 'ghost' : 'secondary'} icon={<RotateCcw size={14} />} onClick={() => run(m.prompt!)}>
                            Tekrar dene
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div key={i} className="mr-6 rounded-2xl rounded-bl-md bg-paper px-3 py-2 text-sm font-semibold whitespace-pre-wrap ring-1 ring-line">
                    {m.text}
                  </div>
                ),
              )}
              {busy && (
                <div className="flex items-center gap-2 rounded-2xl bg-brand-soft px-3 py-2 text-sm font-bold text-brand-ink">
                  <LoaderCircle size={16} className="animate-spin" /> Hazırlanıyor… {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}
                </div>
              )}
              <div ref={chatEnd} />
            </div>
            <div className="mt-3">
              {att.thumbs && <div className="mb-2">{att.thumbs}</div>}
              <div className="flex items-end gap-2 rounded-2xl bg-white p-2 ring-1 ring-line focus-within:ring-2 focus-within:ring-brand">
                {att.button()}
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onPaste={att.onPaste}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      send()
                    }
                  }}
                  rows={3}
                  placeholder={doc ? 'Değişiklik isteyin (ör. 3. dersi oyunlaştır, çalışma kâğıdını kolaylaştır)…' : kind === 'plan' ? 'Öğrencinizi anlatın: sınıf, zorlandığı konular, hedef, süre, ilgi alanları…' : 'İsteğinizi yazın…'}
                  className={cx(inputCls, 'min-h-0 flex-1 resize-none border-0 p-1 ring-0 focus:ring-0')}
                />
                <button type="button" onClick={send} disabled={!draft.trim() || !!busy} aria-label="Gönder" className="grid size-9 shrink-0 place-items-center rounded-xl bg-ink text-white disabled:opacity-40">
                  <ArrowUp size={18} />
                </button>
              </div>
              {att.picker}
            </div>
          </Card>
        </div>

        {/* Sağ: belge */}
        <Card pad>
          {!doc ? (
            <Empty icon={<Sparkles size={28} />} title="Henüz belge yok" desc={busy ? 'Hazırlanıyor; sayfadan ayrılsanız da üretim sürer.' : 'Soldan isteğinizi yazın.'} />
          ) : (
            <div className="space-y-4">
              <Tabs value={tab} onChange={setTab} tabs={tabs} />
              {plan && tab === 'main' && <PlanBody d={plan} />}
              {plan && tab === 'sheet' && <WorksheetBody d={plan} />}
              {plan && tab === 'key' && <WorksheetKey d={plan} />}
              {plan && tab === 'parent' && <ParentNote d={plan} />}
              {exam && tab === 'main' && <ExamPreview d={exam} />}
              {exam && tab === 'results' && <ExamResults row={row} d={exam} />}
              {exam && tab === 'publish' && <ExamPublish row={row} onSaved={(x) => { const n = { ...row, ...x }; ref.current = n; setRow(n) }} />}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
