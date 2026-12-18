/** LGS denemesi: üretim ayarları, kitapçık, sonuçlar (çevrim içi + elle optik girişi) ve yayın */
import { useEffect, useMemo, useState } from 'react'
import { Copy, ExternalLink, FileDown, Trash2 } from 'lucide-react'
import { themesByGrade, grades } from '../../data/curriculum'
import type { Grade } from '../../data/types'
import { ExamBookletPrint, ExamKeyPrint, ExamReport, LETTERS, QuestionBlock, scoreExam, type Answers, type ExamDoc } from '../../components/exam/exam'
import { printDocument } from '../../components/print'
import { sb } from '../supabase'
import { Badge, Button, Callout, Card, Field, Select, TextInput, Toggle, cx, slugify, isSlug, useConfirm, useToast } from '../ui'
import type { AiDoc, ExamSettings } from './model'

/** Üretim ayarları: sınıf, kazanımlar, soru sayısı, süre, zorluk */
export function ExamSettingsCard({ value, onChange, disabled }: { value: ExamSettings; onChange: (v: ExamSettings) => void; disabled?: boolean }) {
  const themes = themesByGrade(value.grade)
  const toggle = (code: string) => onChange({ ...value, outcomes: value.outcomes.includes(code) ? value.outcomes.filter((c) => c !== code) : [...value.outcomes, code] })
  const setMix = (k: keyof ExamSettings['mix'], n: number) => onChange({ ...value, mix: { ...value.mix, [k]: Math.max(0, Math.min(10, n)) } })
  return (
    <fieldset disabled={disabled} className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <Field label="Sınıf">
          <Select
            value={String(value.grade)}
            onChange={(g) => onChange({ ...value, grade: Number(g) as Grade, outcomes: [] })}
            options={grades.filter((g) => g >= 5).map((g) => ({ value: String(g), label: `${g}. sınıf` }))}
          />
        </Field>
        <Field label="Soru">
          <TextInput value={String(value.count)} onChange={(v) => onChange({ ...value, count: Math.max(5, Math.min(40, Number(v) || 20)) })} inputMode="numeric" />
        </Field>
        <Field label="Süre (dk)">
          <TextInput value={String(value.durationMin)} onChange={(v) => onChange({ ...value, durationMin: Math.max(10, Math.min(180, Number(v) || 40)) })} inputMode="numeric" />
        </Field>
      </div>
      <Field label="Zorluk ağırlığı (kolay / orta / zor)">
        <div className="flex gap-2">
          {(['kolay', 'orta', 'zor'] as const).map((k) => (
            <TextInput key={k} value={String(value.mix[k])} onChange={(v) => setMix(k, Number(v) || 0)} inputMode="numeric" className="w-16 text-center" aria-label={k} />
          ))}
        </div>
      </Field>
      <Field label={`Kazanımlar (${value.outcomes.length ? `${value.outcomes.length} seçili` : 'hepsi'})`} help="Seçmezseniz sınıfın tüm kazanımlarına dağıtılır.">
        <div className="max-h-64 space-y-2 overflow-auto rounded-xl bg-paper p-2 ring-1 ring-line">
          {themes.map((th) => (
            <div key={th.slug}>
              <p className="px-1 text-xs font-black text-ink-soft">{th.title}</p>
              {th.outcomes.map((o) => (
                <label key={o.code} className="flex cursor-pointer items-start gap-2 rounded-lg px-1 py-1 text-sm font-semibold hover:bg-white">
                  <input type="checkbox" className="mt-1" checked={value.outcomes.includes(o.code)} onChange={() => toggle(o.code)} />
                  <span>
                    <span className="font-black">{o.code}</span> {o.short}
                  </span>
                </label>
              ))}
            </div>
          ))}
        </div>
      </Field>
    </fieldset>
  )
}

/** Kitapçık önizlemesi */
/** `writing`: belge canlı yazılıyor; boş sorular yer tutucu, cevabı gelmemiş soru "yazılıyor" görünür */
export function ExamPreview({ d, writing }: { d: ExamDoc; writing?: boolean }) {
  return (
    <div className="space-y-5">
      {d.instructions && <p className="rounded-xl bg-paper p-3 text-sm font-semibold whitespace-pre-line text-ink-soft">{d.instructions}</p>}
      {d.questions.map((q, i) =>
        writing && !q.text ? (
          <div key={i} className="flex gap-3 rounded-2xl border border-dashed border-line p-4">
            <span className="font-black text-ink-soft">{i + 1}.</span>
            <div className="flex-1 space-y-2">
              <div className="h-3 w-3/4 animate-pulse rounded bg-paper" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-paper" />
            </div>
          </div>
        ) : (
          <div key={i} className={writing && q.answer === undefined ? 'rounded-2xl p-4 ring-2 ring-brand/40' : 'rounded-2xl p-4 ring-1 ring-line'}>
            {q.outcome && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                <Badge tone="blue">{q.outcome}</Badge>
                <Badge tone={q.difficulty === 'zor' ? 'red' : q.difficulty === 'orta' ? 'amber' : 'green'}>{q.difficulty}</Badge>
              </div>
            )}
            <QuestionBlock q={q} i={i} reveal={q.answer === undefined ? undefined : { answer: q.answer, explain: q.explain }} />
          </div>
        ),
      )}
    </div>
  )
}

export function examPrintActions(d: ExamDoc) {
  return [
    { label: 'Kitapçık', run: () => printDocument(`${d.title} - Kitapçık`, <ExamBookletPrint doc={d} />) },
    { label: 'Cevap anahtarı', run: () => printDocument(`${d.title} - Cevap anahtarı`, <ExamKeyPrint doc={d} />) },
  ]
}

interface Attempt {
  id: number
  student_name: string | null
  answers: Answers
  correct: number
  wrong: number
  blank: number
  net: number
  created_at: string
}

/** Sonuçlar: çevrim içi çözenler + kâğıt üzerinde çözenler için elle optik girişi */
export function ExamResults({ row, d }: { row: AiDoc; d: ExamDoc }) {
  const toast = useToast()
  const confirm = useConfirm()
  const [list, setList] = useState<Attempt[] | null>(null)
  const [open, setOpen] = useState<{ name: string; answers: Answers } | null>(null)
  const [manual, setManual] = useState<{ name: string; answers: Answers }>({ name: '', answers: d.questions.map(() => null) })
  const key = useMemo(() => d.questions.map((q) => q.answer ?? 0), [d])

  const load = () =>
    sb
      .from('exam_attempts')
      .select('*')
      .eq('doc_id', row.id)
      .order('created_at', { ascending: false })
      .limit(500)
      .then(({ data, error }) => (error ? toast(error.message, 'error') : setList((data ?? []) as Attempt[])))
  useEffect(() => {
    load()
  }, [row.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const remove = async (a: Attempt) => {
    if (!(await confirm({ title: 'Sonuç silinsin mi?', desc: a.student_name ?? 'İsimsiz', danger: true, confirm: 'Sil' }))) return
    const { error } = await sb.from('exam_attempts').delete().eq('id', a.id)
    if (error) return toast(error.message, 'error')
    load()
  }

  const shown = open ? scoreExam(d.questions, key, open.answers) : null
  const avg = list?.length ? list.reduce((t, a) => t + Number(a.net), 0) / list.length : 0

  return (
    <div className="space-y-5">
      {open && shown && (
        <Card
          title="Sonuç raporu"
          action={
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" icon={<FileDown size={15} />} onClick={() => printDocument(`${d.title} - ${open.name || 'Sonuç'}`, <ExamReport doc={d} score={shown} name={open.name} />)}>
                PDF
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setOpen(null)}>
                Kapat
              </Button>
            </div>
          }
        >
          <ExamReport doc={d} score={shown} name={open.name} />
        </Card>
      )}

      <Card title="Çevrim içi sonuçlar" desc={list?.length ? `${list.length} öğrenci · ortalama net ${avg.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}` : 'Yayın bağlantısıyla çözen öğrenciler burada görünür.'}>
        {!list ? (
          <div className="h-16 animate-pulse rounded-xl bg-paper" />
        ) : !list.length ? (
          <p className="text-sm font-semibold text-ink-soft">Henüz sonuç yok.</p>
        ) : (
          <ul className="divide-y divide-line">
            {list.map((a) => (
              <li key={a.id} className="flex items-center gap-3 py-2">
                <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setOpen({ name: a.student_name ?? 'İsimsiz', answers: a.answers })}>
                  <span className="block truncate font-black">{a.student_name ?? 'İsimsiz'}</span>
                  <span className="text-xs font-bold text-ink-soft">
                    {new Date(a.created_at).toLocaleString('tr-TR')} · {a.correct}D {a.wrong}Y {a.blank}B
                  </span>
                </button>
                <Badge tone="violet">{Number(a.net).toLocaleString('tr-TR')} net</Badge>
                <button type="button" aria-label="Sil" className="rounded-lg p-1.5 text-ink-soft hover:bg-paper hover:text-bad" onClick={() => remove(a)}>
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Kâğıt üzerinde çözüldüyse: optik girişi" desc="Öğrencinin işaretlediği şıkları girin, kazanım bazlı raporu alın.">
        <div className="space-y-3">
          <TextInput value={manual.name} onChange={(name) => setManual({ ...manual, name })} placeholder="Öğrencinin adı" className="max-w-xs" />
          <div className="grid gap-1.5 sm:grid-cols-2">
            {d.questions.map((_, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <span className="w-7 text-right text-sm font-black">{i + 1}.</span>
                {d.questions[i].choices.map((__, k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setManual({ ...manual, answers: manual.answers.map((x, j) => (j === i ? (x === k ? null : k) : x)) })}
                    className={cx('size-8 rounded-full text-sm font-black ring-1', manual.answers[i] === k ? 'bg-ink text-white ring-ink' : 'bg-white ring-line hover:bg-paper')}
                  >
                    {LETTERS[k]}
                  </button>
                ))}
              </div>
            ))}
          </div>
          <Button variant="primary" onClick={() => setOpen({ name: manual.name || 'Öğrenci', answers: manual.answers })}>
            Raporu oluştur
          </Button>
        </div>
      </Card>
    </div>
  )
}

/** Çevrim içi yayın: bağlantı + aç/kapat */
export function ExamPublish({ row, onSaved }: { row: AiDoc; onSaved: (r: Partial<AiDoc>) => void }) {
  const toast = useToast()
  const [slug, setSlug] = useState(row.slug ?? slugify(row.title).slice(0, 60))
  const [busy, setBusy] = useState(false)
  const url = `${location.origin}/lgs-deneme/${row.slug ?? slug}`

  const save = async (published: boolean) => {
    if (!isSlug(slug)) return toast('Bağlantı adı yalnızca küçük harf, rakam ve tire içermeli', 'error')
    setBusy(true)
    const { error } = await sb.from('ai_docs').update({ slug, published }).eq('id', row.id)
    setBusy(false)
    if (error) return toast(/duplicate|unique/i.test(error.message) ? 'Bu bağlantı adı başka bir denemede kullanılıyor' : error.message, 'error')
    onSaved({ slug, published })
    toast(published ? 'Deneme yayında' : 'Deneme yayından kaldırıldı')
  }

  return (
    <Card title="Çevrim içi uygula" desc="Öğrenciler bağlantıdan süreli çözer; doğru cevaplar ancak teslimden sonra görünür, sonuçlar size gelir.">
      <div className="space-y-3">
        <Field label="Bağlantı adı">
          <div className="flex items-center gap-1 text-sm font-bold text-ink-soft">
            <span className="shrink-0">/lgs-deneme/</span>
            <TextInput value={slug} onChange={(v) => setSlug(slugify(v))} disabled={row.published} />
          </div>
        </Field>
        <Toggle checked={row.published} onChange={(v) => save(v)} label={row.published ? 'Yayında' : 'Yayında değil'} help={busy ? 'Kaydediliyor…' : undefined} />
        {row.published && (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" icon={<Copy size={15} />} onClick={() => navigator.clipboard.writeText(url).then(() => toast('Bağlantı kopyalandı'))}>
              Bağlantıyı kopyala
            </Button>
            <a href={url} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-black text-brand hover:bg-brand-soft">
              <ExternalLink size={15} /> Aç
            </a>
          </div>
        )}
        {!row.published && <Callout tone="blue">Yayına almadan önce soruları ve cevap anahtarını kontrol edin.</Callout>}
      </div>
    </Card>
  )
}
