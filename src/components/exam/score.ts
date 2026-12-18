/** LGS denemesi: tipler ve puanlama (React'siz; testlerde de kullanılır) */
import { outcomeByCode } from '../../data/curriculum'

export interface ExamQuestion {
  text: string
  choices: string[]
  /** Herkese açık sayfada sunucu bu alanı göndermez */
  answer?: number
  explain?: string
  outcome: string
  difficulty: 'kolay' | 'orta' | 'zor'
  figure: string | null
}

export interface ExamDoc {
  title: string
  grade: number
  durationMin: number
  instructions: string
  questions: ExamQuestion[]
}

/** Öğrencinin cevapları: seçenek indeksi ya da boş */
export type Answers = (number | null)[]

export const LETTERS = ['A', 'B', 'C', 'D', 'E']

export interface OutcomeRow {
  code: string
  title: string
  total: number
  correct: number
  wrong: number
  blank: number
}

export interface ExamScore {
  correct: number
  wrong: number
  blank: number
  net: number
  /** Başarı yüzdesi (net / soru sayısı) */
  percent: number
  byOutcome: OutcomeRow[]
}

export const outcomeTitle = (code: string) => {
  const o = outcomeByCode.get(code)
  return o ? o.short || o.title : code
}

/** key: her sorunun doğru seçeneği */
export function scoreExam(questions: Pick<ExamQuestion, 'outcome'>[], key: number[], answers: Answers): ExamScore {
  let correct = 0
  let wrong = 0
  let blank = 0
  const rows = new Map<string, OutcomeRow>()
  questions.forEach((q, i) => {
    const code = q.outcome || '—'
    const row = rows.get(code) ?? { code, title: outcomeTitle(code), total: 0, correct: 0, wrong: 0, blank: 0 }
    rows.set(code, row)
    row.total++
    const a = answers[i]
    if (a === null || a === undefined) {
      blank++
      row.blank++
    } else if (a === key[i]) {
      correct++
      row.correct++
    } else {
      wrong++
      row.wrong++
    }
  })
  const net = Math.round((correct - wrong / 3) * 100) / 100
  return {
    correct,
    wrong,
    blank,
    net,
    percent: questions.length ? Math.max(0, Math.round((net / questions.length) * 100)) : 0,
    byOutcome: [...rows.values()].sort((a, b) => a.code.localeCompare(b.code, 'tr', { numeric: true })),
  }
}

/** Kazanım başarı düzeyi */
export const level = (r: Pick<OutcomeRow, 'total' | 'correct'>) => {
  const p = r.total ? r.correct / r.total : 0
  return p >= 0.8 ? { label: 'Kazanılmış', tone: 'ok' as const } : p >= 0.5 ? { label: 'Geliştirilmeli', tone: 'mid' as const } : { label: 'Öncelikli tekrar', tone: 'bad' as const }
}


/** Model bazen "A) ..." öneki ya da "Soru 3: (MAT.8.1.1 – ...)" başlığı ekler: arayüz bunları zaten gösterir */
export function cleanExam<T extends { questions: ExamQuestion[] }>(doc: T): T {
  return {
    ...doc,
    questions: doc.questions.map((q) => ({
      ...q,
      text: q.text.replace(/^\s*Soru\s*\d+\s*[:.)-]\s*(\([^)\n]*\)\s*)?/i, '').trim(),
      choices: q.choices.map((c) => c.replace(/^\s*[A-Ea-e]\s*[).:-]\s+/, '').trim()),
    })),
  }
}
