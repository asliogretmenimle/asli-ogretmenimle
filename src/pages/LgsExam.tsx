/**
 * /lgs-deneme/:slug — öğretmenin panelde hazırlayıp paylaştığı LGS denemesi.
 * Doğru cevaplar tarayıcıya ancak teslimden sonra gelir (puanlama sunucuda: grade_public_exam).
 * Sayfa arama motorlarına kapalıdır (noindex).
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Clock, FileDown, Send } from 'lucide-react'
import { usePageTitle } from '../components/Layout'
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../cms/config'
import { ExamReport, LETTERS, QuestionBlock, scoreExam, type Answers, type ExamDoc } from '../components/exam/exam'
import { PrintHost, printDocument } from '../components/print'

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  })
  const body = await r.json().catch(() => null)
  if (!r.ok) throw new Error((body as { message?: string } | null)?.message ?? `Sunucu hatası (${r.status})`)
  return body as T
}

type Graded = { key: { answer: number; explain: string | null }[]; correct: number; wrong: number; blank: number; net: number }

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export default function LgsExam() {
  const { slug = '' } = useParams()
  const [doc, setDoc] = useState<ExamDoc | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [started, setStarted] = useState<number | null>(null)
  const [answers, setAnswers] = useState<Answers>([])
  const [graded, setGraded] = useState<Graded | null>(null)
  const [sending, setSending] = useState(false)
  const [now, setNow] = useState(Date.now())
  const top = useRef<HTMLDivElement>(null)
  usePageTitle(doc ? `${doc.title} · LGS denemesi` : 'LGS denemesi')

  useEffect(() => {
    rpc<{ title: string; doc: ExamDoc } | null>('public_exam', { p_slug: slug }).then(
      (r) => {
        if (!r) return setErr('Bu deneme bulunamadı ya da yayından kaldırıldı.')
        setDoc({ ...r.doc, title: r.doc.title || r.title })
        setAnswers(r.doc.questions.map(() => null))
      },
      (e) => setErr((e as Error).message),
    )
  }, [slug])

  useEffect(() => {
    if (!started || graded) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [started, graded])

  const left = doc && started ? Math.max(0, doc.durationMin * 60 - Math.floor((now - started) / 1000)) : 0
  const answered = answers.filter((a) => a !== null).length

  const submit = async () => {
    if (!doc || sending) return
    setSending(true)
    try {
      const r = await rpc<Graded>('grade_public_exam', { p_slug: slug, p_answers: answers, p_name: name.trim() || null })
      setGraded(r)
      top.current?.scrollIntoView({ behavior: 'smooth' })
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setSending(false)
    }
  }

  // Süre dolunca otomatik teslim
  useEffect(() => {
    if (started && doc && left === 0 && !graded && !sending) submit()
  }, [left]) // eslint-disable-line react-hooks/exhaustive-deps

  const score = useMemo(() => (doc && graded ? scoreExam(doc.questions, graded.key.map((k) => k.answer), answers) : null), [doc, graded, answers])

  if (err)
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-black">LGS denemesi</h1>
        <p className="mt-3 font-semibold text-ink-soft">{err}</p>
      </div>
    )
  if (!doc) return <div className="mx-auto my-16 h-40 max-w-3xl animate-pulse rounded-3xl bg-paper" />

  return (
    <div ref={top} className="mx-auto max-w-3xl px-4 pt-8 pb-16">
      <PrintHost />
      <p className="chip bg-cream px-3 py-1 text-sm text-amber-800">LGS denemesi · {doc.grade}. sınıf</p>
      <h1 className="mt-3 text-3xl leading-tight font-black">{doc.title}</h1>

      {!started && !graded && (
        <div className="card mt-6 space-y-4 p-5">
          <p className="font-semibold text-ink-soft whitespace-pre-line">{doc.instructions}</p>
          <p className="font-bold">
            {doc.questions.length} soru · {doc.durationMin} dakika · 3 yanlış 1 doğruyu götürür
          </p>
          <label className="block">
            <span className="text-sm font-bold text-ink-soft">Adın (isteğe bağlı, öğretmenin sonucu görsün diye)</span>
            <input value={name} onChange={(e) => setName(e.target.value.slice(0, 80))} className="mt-1 h-12 w-full rounded-xl bg-white px-3 font-semibold ring-1 ring-line outline-none focus:ring-2 focus:ring-brand" placeholder="Ad Soyad" />
          </label>
          <button type="button" onClick={() => setStarted(Date.now())} className="h-12 w-full rounded-xl bg-brand font-black text-white hover:bg-brand-dark">
            Denemeye başla
          </button>
        </div>
      )}

      {started && !graded && (
        <>
          <div className="sticky top-2 z-10 mt-4 flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-2.5 font-black shadow ring-1 ring-line backdrop-blur">
            <Clock size={18} className="text-brand" />
            <span className={left < 300 ? 'text-bad' : ''}>{fmt(left)}</span>
            <span className="ml-auto text-sm text-ink-soft">
              {answered}/{doc.questions.length} cevaplandı
            </span>
          </div>
          <ol className="mt-6 space-y-6">
            {doc.questions.map((q, i) => (
              <li key={i} className="card p-4 sm:p-5">
                <QuestionBlock q={q} i={i} selected={answers[i]} onSelect={(c) => setAnswers((a) => a.map((x, j) => (j === i ? c : x)))} />
              </li>
            ))}
          </ol>
          <button type="button" disabled={sending} onClick={submit} className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand font-black text-white hover:bg-brand-dark disabled:opacity-60">
            <Send size={18} /> {sending ? 'Gönderiliyor…' : `Denemeyi bitir (${doc.questions.length - answered} boş)`}
          </button>
        </>
      )}

      {graded && score && (
        <div className="mt-6 space-y-6">
          <div className="card p-5">
            <ExamReport doc={doc} score={score} name={name.trim() || null} />
            <button
              type="button"
              onClick={() =>
                printDocument(`${doc.title} - Sonuç${name ? ` - ${name}` : ''}`, <ExamReport doc={doc} score={score} name={name.trim() || null} />)
              }
              className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-white px-4 font-black ring-1 ring-line hover:bg-paper"
            >
              <FileDown size={18} /> Raporu PDF olarak kaydet
            </button>
          </div>
          <h2 className="text-xl font-black">Soruların çözümleri</h2>
          <ol className="space-y-6">
            {doc.questions.map((q, i) => (
              <li key={i} className="card p-4 sm:p-5">
                <p className="mb-2 text-sm font-black text-ink-soft">
                  Senin cevabın: {answers[i] === null ? 'boş' : LETTERS[answers[i]!]} · Doğru cevap: {LETTERS[graded.key[i].answer]}
                </p>
                <QuestionBlock q={q} i={i} selected={answers[i]} reveal={{ answer: graded.key[i].answer, explain: graded.key[i].explain }} />
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
