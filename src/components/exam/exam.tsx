/**
 * LGS denemesi: ortak tipler, puanlama ve gösterim (panel + öğrencinin çözdüğü herkese açık sayfa).
 * LGS kuralı: 3 yanlış 1 doğruyu götürür (net = D − Y/3).
 */
import type { ReactNode } from 'react'
import { MathText } from '../MathText'

export * from './score'
import { LETTERS, level, type ExamDoc, type ExamQuestion, type ExamScore } from './score'

/** Modelin ürettiği SVG yalnızca <img> içinde gösterilir: betik çalışamaz, dış kaynak yüklenemez */
export function Figure({ svg, className = '' }: { svg: string | null | undefined; className?: string }) {
  const s = svg?.trim()
  if (!s || !/^<svg[\s>]/i.test(s)) return null
  return <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`} alt="Soru şekli" className={`mx-auto my-2 block max-h-64 max-w-full ${className}`} />
}

/** Kitapçıktaki soru (yazdırma ve ekran) */
export function QuestionBlock({
  q,
  i,
  selected,
  onSelect,
  reveal,
  compact,
}: {
  q: ExamQuestion
  i: number
  selected?: number | null
  onSelect?: (choice: number | null) => void
  /** Teslimden sonra: doğru cevap ve çözüm */
  reveal?: { answer: number; explain?: string | null }
  compact?: boolean
}) {
  return (
    <div className="avoid-break">
      <p className={compact ? 'text-[10.5pt] font-semibold' : 'font-bold text-ink'}>
        <span className="mr-1.5 font-black">{i + 1}.</span>
        <MathText text={q.text} className="whitespace-pre-line" />
      </p>
      <Figure svg={q.figure} />
      <ol className={compact ? 'mt-1 grid grid-cols-2 gap-x-4 gap-y-0.5' : 'mt-2 grid gap-2 sm:grid-cols-2'}>
        {q.choices.map((c, k) => {
          const isSel = selected === k
          const isRight = reveal && reveal.answer === k
          const isWrong = reveal && isSel && reveal.answer !== k
          const body: ReactNode = (
            <>
              <span className={compact ? 'mr-1 font-black' : 'grid size-7 shrink-0 place-items-center rounded-full bg-paper text-sm font-black ring-1 ring-line'}>{compact ? `${LETTERS[k]})` : LETTERS[k]}</span>
              <MathText text={c} />
            </>
          )
          return (
            <li key={k}>
              {onSelect ? (
                <button
                  type="button"
                  onClick={() => onSelect(isSel ? null : k)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-semibold ring-1 transition ${
                    isSel ? 'bg-brand-soft ring-2 ring-brand' : 'bg-white ring-line hover:bg-paper'
                  }`}
                  aria-pressed={isSel}
                >
                  {body}
                </button>
              ) : (
                <div
                  className={
                    compact
                      ? 'flex items-baseline'
                      : `flex items-center gap-2.5 rounded-xl px-3 py-2 font-semibold ring-1 ${isRight ? 'bg-ok-soft ring-ok' : isWrong ? 'bg-bad-soft ring-bad' : 'bg-white ring-line'}`
                  }
                >
                  {body}
                </div>
              )}
            </li>
          )
        })}
      </ol>
      {reveal?.explain && (
        <p className="mt-2 rounded-xl bg-cream px-3 py-2 text-sm font-semibold whitespace-pre-line text-ink">
          <span className="font-black">Çözüm: </span>
          <MathText text={reveal.explain} />
        </p>
      )}
    </div>
  )
}

const toneCls = { ok: 'bg-ok-soft text-green-900', mid: 'bg-amber-100 text-amber-900', bad: 'bg-bad-soft text-red-900' }

/** Sonuç raporu: özet + kazanım tablosu (ekran ve yazdırma) */
export function ExamReport({ doc, score, name }: { doc: Pick<ExamDoc, 'title' | 'questions'>; score: ExamScore; name?: string | null }) {
  const weak = score.byOutcome.filter((r) => level(r).tone !== 'ok')
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-black">{doc.title} · Sonuç raporu</h2>
        {name && <p className="font-bold text-ink-soft">{name}</p>}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {[
          ['Doğru', score.correct],
          ['Yanlış', score.wrong],
          ['Boş', score.blank],
          ['Net', score.net.toLocaleString('tr-TR')],
          ['Başarı', `%${score.percent}`],
        ].map(([k, v]) => (
          <div key={k} className="avoid-break rounded-xl bg-paper p-3 text-center ring-1 ring-line">
            <p className="text-xs font-bold text-ink-soft">{k}</p>
            <p className="text-xl font-black">{v}</p>
          </div>
        ))}
      </div>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b-2 border-ink text-left">
            <th className="py-1.5 pr-2">Kazanım</th>
            <th className="px-1 text-center">Soru</th>
            <th className="px-1 text-center">D</th>
            <th className="px-1 text-center">Y</th>
            <th className="px-1 text-center">B</th>
            <th className="pl-2">Durum</th>
          </tr>
        </thead>
        <tbody>
          {score.byOutcome.map((r) => {
            const l = level(r)
            return (
              <tr key={r.code} className="avoid-break border-b border-line">
                <td className="py-1.5 pr-2">
                  <span className="font-black">{r.code}</span> <span className="font-semibold text-ink-soft">{r.title}</span>
                </td>
                <td className="px-1 text-center font-bold">{r.total}</td>
                <td className="px-1 text-center font-bold">{r.correct}</td>
                <td className="px-1 text-center font-bold">{r.wrong}</td>
                <td className="px-1 text-center font-bold">{r.blank}</td>
                <td className="pl-2">
                  <span className={`rounded-lg px-2 py-0.5 text-xs font-black ${toneCls[l.tone]}`}>{l.label}</span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {weak.length > 0 && (
        <p className="avoid-break rounded-xl bg-cream p-3 text-sm font-semibold">
          <span className="font-black">Öncelikli çalışılacak konular: </span>
          {weak.map((r) => r.title).join(' · ')}
        </p>
      )}
    </div>
  )
}

/** Yazdırılabilir kitapçık (iki sütun) */
export function ExamBookletPrint({ doc }: { doc: ExamDoc }) {
  return (
    <div>
      <div className="mb-3 border-b-2 border-black pb-2">
        <h1 className="text-[16pt] font-black">{doc.title}</h1>
        <p className="text-[10pt] font-semibold">
          {doc.grade}. sınıf · {doc.questions.length} soru · {doc.durationMin} dakika
        </p>
        <p className="mt-1 text-[9.5pt]">{doc.instructions}</p>
        <p className="mt-2 text-[10pt] font-semibold">Ad Soyad: ……………………………………… Sınıf/No: …………</p>
      </div>
      <div className="columns-2 gap-6 [column-rule:1px_solid_#ccc]">
        {doc.questions.map((q, i) => (
          <div key={i} className="mb-4">
            <QuestionBlock q={q} i={i} compact />
          </div>
        ))}
      </div>
    </div>
  )
}

/** Yazdırılabilir cevap anahtarı + çözümler */
export function ExamKeyPrint({ doc }: { doc: ExamDoc }) {
  return (
    <div>
      <h1 className="text-[15pt] font-black">{doc.title} · Cevap anahtarı</h1>
      <div className="mt-2 grid grid-cols-10 gap-1 text-center text-[10pt] font-black">
        {doc.questions.map((q, i) => (
          <div key={i} className="rounded border border-black py-1">
            {i + 1}-{LETTERS[q.answer ?? 0]}
          </div>
        ))}
      </div>
      <h2 className="mt-4 text-[12pt] font-black">Çözümler</h2>
      <ol className="mt-1 space-y-1.5 text-[10pt]">
        {doc.questions.map((q, i) => (
          <li key={i} className="avoid-break">
            <span className="font-black">
              {i + 1}. ({LETTERS[q.answer ?? 0]}) · {q.outcome} · {q.difficulty}:
            </span>{' '}
            <MathText text={q.explain ?? ''} className="whitespace-pre-line" />
          </li>
        ))}
      </ol>
    </div>
  )
}
