/**
 * Canlı üretimde yarım belgeyi görünümlerin güvenle çizebileceği biçime getirme (saf; testlerde de kullanılır).
 */
import { parsePartialJson } from '../studio/partialJson'
import { cleanExam, type ExamDoc, type ExamQuestion } from '../../components/exam/score'
import type { PlanDoc } from './model'

type Loose = Record<string, unknown> | null | undefined
const s = (v: unknown) => (typeof v === 'string' ? v : '')
const n = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d)
const arr = (v: unknown) => (Array.isArray(v) ? v : [])
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {})
const strs = (v: unknown) => arr(v).filter((x): x is string => typeof x === 'string')

/** Akan metindeki belge (yarım JSON) */
export function partialDoc(text: string): Loose {
  const o = parsePartialJson(text) as Loose
  return o && typeof o === 'object' ? (obj(o.doc) as Loose) : null
}
export const partialReply = (text: string) => s(obj(parsePartialJson(text)).reply)

export function fillPlan(v: Loose): PlanDoc {
  const o = obj(v)
  const st = obj(o.student)
  const pl = obj(o.plan)
  const ws = obj(o.worksheet)
  return {
    title: s(o.title),
    student: { name: s(st.name), grade: n(st.grade), summary: s(st.summary) },
    goals: strs(o.goals),
    plan: { weeks: n(pl.weeks), sessionsPerWeek: n(pl.sessionsPerWeek), minutesPerSession: n(pl.minutesPerSession) },
    sessions: arr(o.sessions).map((x, i) => {
      const se = obj(x)
      return {
        no: n(se.no, i + 1),
        title: s(se.title),
        minutes: n(se.minutes),
        outcomes: strs(se.outcomes),
        objectives: strs(se.objectives),
        steps: arr(se.steps).map((y) => {
          const p = obj(y)
          return { phase: s(p.phase), minutes: n(p.minutes), text: s(p.text), resource: typeof p.resource === 'string' ? p.resource : null }
        }),
        homework: s(se.homework),
      }
    }),
    worksheet: {
      title: s(ws.title),
      instructions: s(ws.instructions),
      sections: arr(ws.sections).map((x) => {
        const sec = obj(x)
        return {
          title: s(sec.title),
          items: arr(sec.items).map((y) => {
            const it = obj(y)
            return { text: s(it.text), answer: s(it.answer), lines: n(it.lines, 2), figure: typeof it.figure === 'string' && it.figure.trim().endsWith('</svg>') ? it.figure : null }
          }),
        }
      }),
    },
    assessment: strs(o.assessment),
    parentNote: s(o.parentNote),
  }
}

const DIFF = ['kolay', 'orta', 'zor'] as const
const BLANK: ExamQuestion = { text: '', choices: [], answer: undefined, explain: '', outcome: '', difficulty: 'orta', figure: null }

/** examParts ile aynı bölüşüm: n soru k parçaya, fazlalar baştakilere */
export const partSizes = (n: number, k: number) => Array.from({ length: k }, (_, i) => Math.floor(n / k) + (i < n % k ? 1 : 0))

/** Düşünme özetinin başlığı ("**Başlık**\n\nmetin") ya da ilk cümlesi */
export function thoughtTitle(t: string) {
  const m = /\*\*(.+?)\*\*/.exec(t)
  const line = (m ? m[1] : t.split('\n').find((l) => l.trim()) ?? '').trim()
  return line.length > 90 ? `${line.slice(0, 89)}…` : line
}

export function fillQuestions(v: unknown): ExamQuestion[] {
  return arr(v).map((x) => {
    const q = obj(x)
    return {
      text: s(q.text),
      choices: strs(q.choices),
      answer: typeof q.answer === 'number' ? q.answer : undefined,
      explain: s(q.explain),
      outcome: s(q.outcome),
      difficulty: DIFF.includes(q.difficulty as (typeof DIFF)[number]) ? (q.difficulty as ExamQuestion['difficulty']) : 'orta',
      // Yarım SVG kırık görünür: yalnızca kapanmışsa göster
      figure: typeof q.figure === 'string' && q.figure.trim().endsWith('</svg>') ? q.figure : null,
    }
  })
}

/** Parça başlığındaki "– Bölüm 1 (Soru 1–4)" gibi ekleri siler */
export const cleanPartTitle = (t: string) =>
  t
    .replace(/\s*\(?\s*soru(?:lar)?\s*\d+\s*[-–—]\s*\d+\s*\)?/giu, '')
    .replace(/\s*[-–—:,(]?\s*(bölüm|kısım|parça)\s*\d+\s*\)?/giu, '')
    .replace(/\s*[-–—:,(]+\s*$/u, '')
    .trim()

/**
 * Parçaları tek denemede birleştirir (parça sırası = soru sırası). `instructions` verilirse
 * (paralel üretim) süre ve yönerge ayarlardan gelir; yoksa modelin yazdığı kullanılır.
 */
export function mergeExam(parts: Loose[], base: { grade: number; durationMin: number; instructions?: string }, sizes?: number[]): ExamDoc {
  const first = obj(parts.find((p) => p && s(p.title)) ?? parts[0])
  const forced = base.instructions !== undefined
  return cleanExam({
    title: forced ? cleanPartTitle(s(first.title)) || `${n(first.grade) || base.grade}. Sınıf LGS Matematik Denemesi` : s(first.title),
    grade: n(first.grade) || base.grade,
    durationMin: forced ? base.durationMin : n(first.durationMin) || base.durationMin,
    instructions: forced ? base.instructions! : s(first.instructions),
    questions: parts.flatMap((p, i) => {
      const qs = fillQuestions(obj(p).questions)
      // Canlı görünüm: her parçanın yeri sabit kalsın diye eksik sorular boş yer tutucuyla doldurulur
      const size = sizes?.[i]
      if (size === undefined) return qs
      return [...qs.slice(0, size), ...Array.from({ length: Math.max(0, size - qs.length) }, () => ({ ...BLANK }))]
    }),
  })
}
