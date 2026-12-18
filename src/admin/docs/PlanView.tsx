/** Ders planı belgesinin ekran ve baskı görünümleri */
import type { ReactNode } from 'react'
import { MathText } from '../../components/MathText'
import { Figure, outcomeTitle } from '../../components/exam/exam'
import { resolveResource, type PlanDoc } from './model'

const H = ({ children }: { children: ReactNode }) => <h2 className="mt-5 mb-2 border-b-2 border-ink pb-1 text-[13pt] font-black">{children}</h2>

/** Plan (öğretmen için) */
export function PlanBody({ d, print }: { d: PlanDoc; print?: boolean }) {
  return (
    <div className={print ? 'text-[10.5pt]' : 'text-[15px]'}>
      <h1 className="text-[17pt] font-black">{d.title}</h1>
      <p className="font-bold text-ink-soft">
        {d.student.name ? `${d.student.name} · ` : ''}
        {d.student.grade}. sınıf · {d.plan.weeks} hafta × {d.plan.sessionsPerWeek} ders × {d.plan.minutesPerSession} dk
      </p>
      {d.student.summary && <p className="mt-2 font-semibold">{d.student.summary}</p>}

      <H>Hedefler</H>
      <ul className="list-disc space-y-0.5 pl-5 font-semibold">
        {d.goals.map((g, i) => (
          <li key={i}>
            <MathText text={g} />
          </li>
        ))}
      </ul>

      <H>Dersler</H>
      <div className="space-y-4">
        {d.sessions.map((s) => (
          <section key={s.no} className="avoid-break rounded-xl p-3 ring-1 ring-line">
            <h3 className="font-black">
              {s.no}. ders · {s.title} <span className="font-bold text-ink-soft">({s.minutes} dk)</span>
            </h3>
            {s.outcomes.length > 0 && (
              <p className="mt-0.5 text-[0.9em] font-semibold text-ink-soft">
                {s.outcomes.map((c) => `${c} ${outcomeTitle(c)}`).join(' · ')}
              </p>
            )}
            {s.objectives.length > 0 && (
              <ul className="mt-1.5 list-disc pl-5 font-semibold">
                {s.objectives.map((o, i) => (
                  <li key={i}>
                    <MathText text={o} />
                  </li>
                ))}
              </ul>
            )}
            <ol className="mt-2 space-y-1.5">
              {s.steps.map((st, i) => {
                const r = resolveResource(st.resource)
                return (
                  <li key={i} className="flex gap-2">
                    <span className="w-28 shrink-0 font-black">
                      {st.phase} <span className="font-bold text-ink-soft">{st.minutes}′</span>
                    </span>
                    <span className="min-w-0 font-semibold">
                      <MathText text={st.text} />
                      {r &&
                        (print ? (
                          <span className="block text-[0.9em] font-bold">↗ {r.label} — asliogretmenimle.com{r.to}</span>
                        ) : (
                          <a href={r.to} target="_blank" rel="noreferrer" className="mt-0.5 block text-[0.9em] font-black text-brand hover:underline">
                            ↗ {r.label}
                          </a>
                        ))}
                    </span>
                  </li>
                )
              })}
            </ol>
            {s.homework && (
              <p className="mt-2 rounded-lg bg-cream px-2.5 py-1.5 font-semibold">
                <span className="font-black">Ödev: </span>
                <MathText text={s.homework} />
              </p>
            )}
          </section>
        ))}
      </div>

      {d.assessment.length > 0 && (
        <>
          <H>İzlenecek göstergeler</H>
          <ul className="list-disc space-y-0.5 pl-5 font-semibold">
            {d.assessment.map((a, i) => (
              <li key={i}>
                <MathText text={a} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

/** Çalışma kâğıdı (öğrenci için; cevaplar yok) */
export function WorksheetBody({ d, print }: { d: PlanDoc; print?: boolean }) {
  const w = d.worksheet
  let n = 0
  return (
    <div className={print ? 'text-[11pt]' : 'text-[15px]'}>
      <div className="mb-3 border-b-2 border-ink pb-2">
        <h1 className="text-[16pt] font-black">{w.title}</h1>
        <p className="mt-1 font-semibold">{w.instructions}</p>
        <p className="mt-2 font-semibold">Ad Soyad: ……………………………………… Tarih: …………</p>
      </div>
      {w.sections.map((s, si) => (
        <section key={si} className="mt-4">
          <h2 className="mb-2 font-black">{s.title}</h2>
          <ol className="space-y-3">
            {s.items.map((it, ii) => {
              n++
              return (
                <li key={ii} className="avoid-break">
                  <p className="font-semibold">
                    <span className="mr-1.5 font-black">{n}.</span>
                    <MathText text={it.text} className="whitespace-pre-line" />
                  </p>
                  <Figure svg={it.figure} />
                  {Array.from({ length: Math.max(0, Math.min(6, it.lines)) }, (_, k) => (
                    <div key={k} className="h-7 border-b border-dotted border-neutral-400" />
                  ))}
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </div>
  )
}

/** Cevap anahtarı */
export function WorksheetKey({ d }: { d: PlanDoc }) {
  let n = 0
  return (
    <div className="text-[10.5pt]">
      <h1 className="text-[15pt] font-black">{d.worksheet.title} · Cevap anahtarı</h1>
      <ol className="mt-2 space-y-1">
        {d.worksheet.sections.flatMap((s) =>
          s.items.map((it) => {
            n++
            return (
              <li key={n} className="avoid-break">
                <span className="font-black">{n}.</span> <MathText text={it.answer} />
              </li>
            )
          }),
        )}
      </ol>
    </div>
  )
}

/** Veli notu */
export function ParentNote({ d }: { d: PlanDoc }) {
  return (
    <div className="text-[11pt]">
      <h1 className="text-[15pt] font-black">Veli bilgilendirme notu</h1>
      <p className="mt-1 font-bold text-ink-soft">{d.title}</p>
      <p className="mt-3 font-semibold whitespace-pre-line">{d.parentNote}</p>
      <h2 className="mt-4 font-black">Hedeflerimiz</h2>
      <ul className="mt-1 list-disc pl-5 font-semibold">
        {d.goals.map((g, i) => (
          <li key={i}>
            <MathText text={g} />
          </li>
        ))}
      </ul>
    </div>
  )
}
