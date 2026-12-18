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
import type { ExamDoc } from '../../components/exam/exam'
import { PrintHost, printDocument } from '../../components/print'
import { sb } from '../supabase'
import { Button, Card, Empty, Select, Tabs, cx, inputCls, useToast } from '../ui'
import { useImageAttach } from '../studio/parts'
import { recordUsage } from '../studio/usage'
import { fillPlan, mergeExam, partialDoc, partSizes, streamJob, thoughtTitle, type JobOutcome, type JobPhase } from './live'
import { ExamPreview, ExamPublish, ExamResults, ExamSettingsCard, examPrintActions } from './ExamPanel'
import { ParentNote, PlanBody, WorksheetBody, WorksheetKey } from './PlanView'
import {
  defaultExamSettings,
  examContext,
  examInstructions,
  examPartContext,
  examParts,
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

interface LivePart {
  text: string
  thought: string
  phase: JobPhase
}
interface Live {
  split: boolean
  parts: LivePart[]
}

const examSettingsOf = (r: AiDoc | null): ExamSettings => ({ ...defaultExamSettings(), ...((r?.settings ?? {}) as Partial<ExamSettings>) })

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
  const [busy, setBusy] = useState<{ at: number } | null>(null)
  const [live, setLive] = useState<Live | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [tab, setTab] = useState('main')
  const alive = useRef(true)
  const chain = useRef<Promise<void>>(Promise.resolve())
  const chatList = useRef<HTMLDivElement>(null)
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
  // Model yazdıkça belge sağda canlı oluşur. Deneme sıfırdan üretilirken ~4 soruluk parçalar aynı
  // anda yazılır (bkz. examParts): süre yarıdan fazla kısalır, kalite (düşünme düzeyi) aynı kalır.
  const liveRef = useRef<Live | null>(null)
  const flushTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const scheduleLive = () => {
    if (flushTimer.current) return
    flushTimer.current = setTimeout(() => {
      flushTimer.current = null
      if (alive.current && liveRef.current) setLive({ ...liveRef.current, parts: liveRef.current.parts.map((p) => ({ ...p })) })
    }, 150)
  }

  const setPendingJob = (key: string, i: number, job: string) =>
    patch((r) => ({
      ...r,
      messages: r.messages.map((m) => {
        if (m.pending !== key) return m
        const jobs = [...(m.jobs ?? [])]
        jobs[i] = job
        return { ...m, jobs }
      }),
    }))

  /** Parçaları (ya da tek işi) canlı izler, bitince belgeyi kaydeder */
  const execute = async (opts: { key: string; prompt: string; split: boolean; starts: (Record<string, unknown> | null)[]; resume: (string | null)[]; settings: ExamSettings }) => {
    const { key, prompt, split } = opts
    const count = Math.max(opts.starts.length, opts.resume.length)
    liveRef.current = { split, parts: Array.from({ length: count }, () => ({ text: '', thought: '', phase: 'connecting' as JobPhase })) }
    setLive(liveRef.current)
    setTab('main')
    const ids: (string | null)[] = Array.from({ length: count }, (_, i) => opts.resume[i] ?? null)

    const runPart = async (i: number): Promise<JobOutcome> => {
      const hooks = {
        alive: () => alive.current,
        onId: (id: string) => {
          ids[i] = id
          setPendingJob(key, i, id)
          const p = liveRef.current?.parts[i]
          if (p && p.phase === 'connecting') p.phase = 'thinking'
          scheduleLive()
        },
        onThought: (t: string) => {
          const p = liveRef.current?.parts[i]
          if (!p) return
          p.thought = t
          if (p.phase === 'connecting') p.phase = 'thinking'
          scheduleLive()
        },
        onText: (t: string) => {
          const p = liveRef.current?.parts[i]
          if (!p) return
          p.text = t
          p.phase = 'writing'
          scheduleLive()
        },
      }
      const start = opts.starts[i] ?? null
      if (!start && !ids[i]) return { status: 'failed', error: 'Üretim yarıda kaldı.' }
      let out = await streamJob(ids[i] ? null : start, ids[i], hooks)
      // Başlatılan bir parça başarısız olursa bir kez yeniden dene (diğer parçalar beklemez)
      if (out.status === 'failed' && start && alive.current) {
        const p = liveRef.current?.parts[i]
        if (p) Object.assign(p, { text: '', thought: '', phase: 'connecting' })
        ids[i] = null
        out = await streamJob(start, null, hooks)
      }
      const p = liveRef.current?.parts[i]
      if (p) p.phase = out.status === 'completed' ? 'done' : 'error'
      scheduleLive()
      if (ids[i] && out.usage) recordUsage({ responseId: ids[i]!, usage: out.usage, model: out.model, effort: out.effort, mode: kind, docId: id })
      return out
    }

    const outs = await Promise.all(Array.from({ length: count }, (_, i) => runPart(i)))
    if (!alive.current) return
    if (flushTimer.current) clearTimeout(flushTimer.current)
    flushTimer.current = null
    liveRef.current = null

    const done = outs.filter((o) => o.status === 'completed')
    const lost = outs.some((o) => o.status === 'lost')
    const firstError = outs.find((o) => o.status !== 'completed')?.error
    const drop = (r: AiDoc) => r.messages.filter((m) => m.pending !== key)
    const errorMsg = (text: string): DocMessage => ({ role: 'error', text, at: nowIso(), prompt, ...(lost ? { jobs: ids, split, job: ids.find(Boolean) ?? undefined } : {}) })

    if (!done.length) {
      setLive(null)
      setBusy(null)
      await patch((r) => ({ ...r, messages: [...drop(r), errorMsg(firstError ?? 'Üretim başarısız oldu.')] }))
      return
    }

    let doc: PlanDoc | ExamDoc | null = null
    let reply = ''
    if (split) {
      const s = opts.settings
      doc = mergeExam(outs.map((o) => (o.status === 'completed' ? (o.result?.doc as Record<string, unknown> | null) : null)), { grade: s.grade, durationMin: s.durationMin, instructions: examInstructions(s) })
      reply = `${doc.questions.length} soruluk deneme hazır.`
    } else {
      const raw = done[0].result?.doc ?? null
      doc = raw ? (kind === 'exam' ? mergeExam([raw as Record<string, unknown>], { grade: opts.settings.grade, durationMin: opts.settings.durationMin }) : (raw as PlanDoc)) : null
      reply = done[0].result?.reply || 'Hazır.'
    }
    const missing = outs.length - done.length
    await patch((r) => ({
      ...r,
      doc: doc ?? r.doc,
      title: doc?.title && (!r.doc || r.title === 'Yeni belge') ? doc.title : r.title,
      messages: [
        ...drop(r),
        { role: 'assistant', text: reply, at: nowIso() },
        ...(missing ? [errorMsg(`${missing} bölüm üretilemedi; deneme eksik kaldı. Eksik soruları sohbetten isteyebilirsiniz.`)] : []),
      ],
    }))
    setLive(null)
    setBusy(null)
  }

  const run = async (prompt: string, images: string[] = []) => {
    const r = ref.current
    if (!r || busy || !prompt.trim()) return
    const history = r.messages.filter((m) => (m.role === 'user' || m.role === 'assistant') && !m.pending && m.text.trim()).map((m) => ({ role: m.role, text: m.text }))
    const key = `run-${Date.now()}`
    const settingsNow = examSettingsOf(r)
    // Sıfırdan deneme: parçalara böl; var olan belgede değişiklik: tek iş (belgeyi bütün görür)
    const split = kind === 'exam' && !r.doc
    const base = { action: 'start', mode: kind, prompt, history, images, doc: r.id }
    const starts = split
      ? examParts(settingsNow).map((part) => ({ ...base, current: null, context: examPartContext(settingsNow, part, settingsNow.count) }))
      : [{ ...base, current: r.doc, context: kind === 'exam' ? examContext(settingsNow) : planContext({ grade: planGrade }) }]
    setBusy({ at: Date.now() })
    await save({
      ...r,
      messages: [...r.messages, { role: 'user', text: prompt, at: nowIso() }, { role: 'assistant', text: '', at: nowIso(), pending: key, jobs: starts.map(() => null), split, prompt }],
    })
    await execute({ key, prompt, split, starts, resume: [], settings: settingsNow })
  }

  /** Kopan ya da sayfa kapanırken süren üretimi kaldığı yerden izle */
  const resume = async (m: DocMessage, replace: 'pending' | 'error') => {
    const jobs = m.jobs ?? (m.pending && !m.pending.startsWith('run-') ? [m.pending] : m.job ? [m.job] : [])
    if (!jobs.length) return
    const key = replace === 'pending' && m.pending ? m.pending : `run-${Date.now()}`
    setBusy({ at: replace === 'pending' ? new Date(m.at).getTime() : Date.now() })
    if (replace === 'error')
      await patch((r) => ({ ...r, messages: [...r.messages.filter((x) => !(x.role === 'error' && x.at === m.at)), { role: 'assistant', text: '', at: nowIso(), pending: key, jobs, split: m.split, prompt: m.prompt }] }))
    await execute({ key, prompt: m.prompt ?? '', split: !!m.split, starts: [], resume: jobs, settings: examSettingsOf(ref.current) })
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
          // Sayfa yeniden açıldı: devam eden üretimi baştan oynatarak izlemeyi sürdür
          resume(last, 'pending')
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
    const el = chatList.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [row?.messages.length, busy])

  if (loadError) return <Empty title="Belge açılamadı" desc={loadError} action={<Link to={`/yonetim/${info.path}`} className="font-extrabold text-brand">{info.plural}</Link>} />
  if (!row)
    return (
      <div className="grid h-[60vh] place-items-center">
        <LoaderCircle className="animate-spin text-brand" size={32} />
      </div>
    )

  // Üretim sürerken belge canlı (yarım) hâliyle gösterilir; henüz yazı yoksa mevcut belge kalır
  const liveDoc: PlanDoc | ExamDoc | null = !live
    ? null
    : kind === 'plan'
      ? (() => {
          const d = partialDoc(live.parts[0]?.text ?? '')
          return d ? fillPlan(d) : null
        })()
      : (() => {
          const ds = live.parts.map((p) => partialDoc(p.text))
          if (!ds.some(Boolean)) return null
          return live.split
            ? mergeExam(ds, { grade: examSettings.grade, durationMin: examSettings.durationMin, instructions: examInstructions(examSettings) }, partSizes(examSettings.count, live.parts.length))
            : mergeExam(ds, { grade: examSettings.grade, durationMin: examSettings.durationMin })
        })()
  const doc = liveDoc ?? row.doc
  const plan = isPlan(doc) ? doc : null
  const exam = isExam(doc) ? doc : null
  const status = live ? liveStatus(live, kind, liveDoc) : null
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

  const printActions = live ? [] : plan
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
          key={row.title}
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

      <div className="grid gap-4 lg:grid-cols-[minmax(320px,400px)_1fr] lg:items-start">
        {/* Sol: ayarlar + sohbet; geniş ekranda sabit, belge sağda kayar */}
        <div className="space-y-4 lg:sticky lg:top-8 lg:flex lg:h-[calc(100dvh-4rem)] lg:flex-col lg:gap-4 lg:space-y-0">
          <Card pad className="lg:max-h-[45%] lg:shrink-0 lg:overflow-y-auto">
            {kind === 'exam' ? (
              <ExamSettingsCard value={examSettings} disabled={!!busy} onChange={(v) => patch((r) => ({ ...r, settings: v }))} />
            ) : (
              <label className="flex items-center gap-3 text-sm font-bold">
                <span className="text-ink-soft">Öğrencinin sınıfı</span>
                <Select value={String(planGrade)} onChange={(g) => patch((r) => ({ ...r, settings: { ...r.settings, grade: Number(g) as Grade } }))} options={grades.map((g) => ({ value: String(g), label: `${g}. sınıf` }))} />
              </label>
            )}
          </Card>

          <section className="flex flex-col rounded-2xl bg-white p-5 shadow-[var(--shadow-card)] ring-1 ring-line lg:min-h-0 lg:flex-1">
            <div ref={chatList} className="max-h-[50vh] space-y-3 overflow-auto lg:max-h-none lg:min-h-0 lg:flex-1">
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
                          <Button size="sm" variant="secondary" icon={<Download size={14} />} onClick={() => resume(m, 'error')}>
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
                <div className="rounded-2xl bg-brand-soft px-3 py-2 text-sm font-bold text-brand-ink">
                  <p className="flex items-center gap-2">
                    <LoaderCircle size={16} className="shrink-0 animate-spin" />
                    <span className="min-w-0 flex-1">{status?.label ?? 'Hazırlanıyor…'}</span>
                    <span className="tabular-nums">
                      {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}
                    </span>
                  </p>
                  {status?.thought && <p className="mt-1 truncate pl-6 text-xs font-semibold opacity-75">{status.thought}</p>}
                </div>
              )}
            </div>
            <div className="mt-3 shrink-0">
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
          </section>
        </div>

        {/* Sağ: belge */}
        <Card pad>
          {live && status && <LiveBar live={live} status={status} />}
          {!doc ? (
            <Empty icon={<Sparkles size={28} />} title="Henüz belge yok" desc={busy ? 'Hazırlanıyor; sayfadan ayrılsanız da üretim sürer.' : 'Soldan isteğinizi yazın.'} />
          ) : (
            <div className={cx('space-y-4', live && !liveDoc && 'opacity-50')}>
              <Tabs value={tab} onChange={setTab} tabs={live ? tabs.filter((t) => t.value !== 'results' && t.value !== 'publish') : tabs} />
              {plan && tab === 'main' && <PlanBody d={plan} />}
              {plan && tab === 'sheet' && <WorksheetBody d={plan} />}
              {plan && tab === 'key' && <WorksheetKey d={plan} />}
              {plan && tab === 'parent' && <ParentNote d={plan} />}
              {exam && tab === 'main' && <ExamPreview d={exam} writing={!!liveDoc} />}
              {exam && tab === 'results' && <ExamResults row={row} d={exam} />}
              {exam && tab === 'publish' && <ExamPublish row={row} onSaved={(x) => { const n = { ...row, ...x }; ref.current = n; setRow(n) }} />}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Canlı ilerleme
// ---------------------------------------------------------------------------

interface LiveStatus {
  label: string
  thought: string | null
  /** Paralel denemede: tamamlanan / toplam soru */
  done?: number
  total?: number
}

function liveStatus(live: Live, kind: DocKind, d: PlanDoc | ExamDoc | null): LiveStatus {
  const writing = live.parts.some((p) => p.phase === 'writing' || p.phase === 'done')
  const thinking = live.parts.filter((p) => p.phase === 'thinking' || p.phase === 'connecting')
  const thought = thinking.map((p) => thoughtTitle(p.thought)).find(Boolean) ?? null
  if (kind === 'exam' && isExam(d)) {
    const total = d.questions.length
    const done = d.questions.filter((q) => q.answer !== undefined).length
    return { label: writing ? `Sorular yazılıyor · ${done}/${total}` : 'Düşünüyor…', thought, done, total }
  }
  if (kind === 'plan' && isPlan(d) && writing) {
    const where = d.parentNote
      ? 'Veli notu yazılıyor'
      : d.worksheet.sections.length
        ? 'Çalışma kâğıdı yazılıyor'
        : d.sessions.length
          ? `${d.sessions.length}. oturum yazılıyor`
          : 'Plan yazılıyor'
    return { label: where, thought: null }
  }
  return { label: live.parts.some((p) => p.phase === 'connecting') && !thinking.some((p) => p.phase === 'thinking') ? 'Bağlanıyor…' : 'Düşünüyor…', thought }
}

function LiveBar({ live, status }: { live: Live; status: LiveStatus }) {
  const pct = status.total ? Math.round(((status.done ?? 0) / status.total) * 100) : null
  return (
    <div className="mb-4 space-y-2 rounded-2xl bg-brand-soft p-3 text-sm font-bold text-brand-ink">
      <p className="flex items-center gap-2">
        <LoaderCircle size={16} className="shrink-0 animate-spin" />
        <span className="min-w-0 flex-1">{status.label}</span>
      </p>
      {status.thought && <p className="truncate pl-6 text-xs font-semibold opacity-75">{status.thought}</p>}
      {pct !== null && (
        <div className="h-1.5 overflow-hidden rounded-full bg-white/70">
          <div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>
      )}
      {live.split && live.parts.length > 1 && (
        <div className="flex flex-wrap gap-1.5 pl-6">
          {live.parts.map((p, i) => (
            <span
              key={i}
              className={cx(
                'rounded-full px-2 py-0.5 text-[11px] font-extrabold ring-1',
                p.phase === 'done' ? 'bg-white text-ok ring-green-200' : p.phase === 'error' ? 'bg-white text-red-700 ring-red-200' : p.phase === 'writing' ? 'bg-white ring-brand/40' : 'bg-white/60 opacity-70 ring-transparent',
              )}
            >
              {i + 1}. bölüm · {p.phase === 'done' ? 'hazır' : p.phase === 'error' ? 'hata' : p.phase === 'writing' ? 'yazıyor' : 'düşünüyor'}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
