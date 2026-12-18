/**
 * AI belgeleri (public.ai_docs): öğrenciye özel ders planı + çalışma kâğıdı ("plan") ve LGS denemesi ("exam").
 * Üretim "studio" Edge Function'ının belge modlarıyla yapılır (supabase/functions/studio/docs.ts).
 */
import type { Grade } from '../../data/types'
import { themesByGrade } from '../../data/curriculum'
import { gameMeta } from '../../games/meta'
import { interactionMeta } from '../../interactions/meta'
import { toolMeta } from '../../manipulatives/meta'
import { guideIndex } from '../../data/guideIndex'
import { GUIDES_PATH } from '../../lib/seo'
import type { ExamDoc } from '../../components/exam/score'

export type DocKind = 'plan' | 'exam'

export interface PlanStep {
  phase: string
  minutes: number
  text: string
  resource: string | null
}
export interface PlanSession {
  no: number
  title: string
  minutes: number
  outcomes: string[]
  objectives: string[]
  steps: PlanStep[]
  homework: string
}
export interface WorksheetItem {
  text: string
  answer: string
  lines: number
  figure: string | null
}
export interface PlanDoc {
  title: string
  student: { name: string; grade: number; summary: string }
  goals: string[]
  plan: { weeks: number; sessionsPerWeek: number; minutesPerSession: number }
  sessions: PlanSession[]
  worksheet: { title: string; instructions: string; sections: { title: string; items: WorksheetItem[] }[] }
  assessment: string[]
  parentNote: string
}

export interface DocMessage {
  role: 'user' | 'assistant' | 'error'
  text: string
  at: string
  /** Devam eden üretimin anahtarı (eski kayıtlarda tek iş kimliği) */
  pending?: string
  /** Üretimin iş kimlikleri; paralel denemede parça sırasıyla (null: henüz başlamadı) */
  jobs?: (string | null)[]
  /** Paralel (parçalı) deneme üretimi: süre ve yönerge ayarlardan gelir */
  split?: boolean
  /** Hata mesajında: kurtarılabilir iş */
  job?: string
  prompt?: string
}

/** Denemenin üretim ayarları (bağlamın parçası) */
export interface ExamSettings {
  grade: Grade
  outcomes: string[]
  count: number
  durationMin: number
  mix: { kolay: number; orta: number; zor: number }
}

/** Ders planının bağlamı */
export interface PlanSettings {
  grade: Grade
}

export interface AiDoc {
  id: string
  kind: DocKind
  title: string
  messages: DocMessage[]
  doc: PlanDoc | ExamDoc | null
  /** Panelin üretim ayarları (bağlamı bunlardan kurar) */
  settings: Partial<ExamSettings & PlanSettings>
  slug: string | null
  published: boolean
  created_at: string
  updated_at: string
}

export const kindInfo: Record<DocKind, { label: string; plural: string; path: string; emoji: string; desc: string }> = {
  plan: {
    label: 'Ders planı',
    plural: 'Ders planları',
    path: 'ders-plani',
    emoji: '🗂️',
    desc: 'Öğrencinizi anlatın; ona özel ders planı, çalışma kâğıdı, cevap anahtarı ve veli notu hazırlansın. PDF olarak indirin.',
  },
  exam: {
    label: 'LGS denemesi',
    plural: 'LGS denemeleri',
    path: 'lgs',
    emoji: '📝',
    desc: 'Kazanım seçin; LGS formatında deneme, cevap anahtarı ve kazanım bazlı sonuç raporu hazırlansın. PDF ya da çevrim içi uygulayın.',
  },
}

export const nowIso = () => new Date().toISOString()

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)

/** Bir sınıfın kazanımları: "- KOD: kısa ad — resmî ifade" */
export function outcomeLines(grade: Grade, only?: string[]) {
  const out: string[] = []
  for (const th of themesByGrade(grade))
    for (const o of th.outcomes) if (!only || only.includes(o.code)) out.push(`- ${o.code}: ${o.short} — ${clip(o.title, 160)} (tema: ${th.title})`)
  return out
}

const gradeOfRange = (s: string) => {
  const m = /(\d)\D+(\d)/.exec(s)
  return m ? [Number(m[1]), Number(m[2])] : [Number(s) || 1, Number(s) || 8]
}

/** Sitedeki ücretsiz kaynaklar (oyun, etkileşim, manipülatif, konu anlatımı): plan bunlara bağlantı verebilir */
export function siteResources(grade: Grade) {
  const lines: string[] = []
  for (const g of gameMeta) if (g.grades.includes(grade)) lines.push(`- oyun:${g.id} — ${g.name}: ${clip(g.description, 90)}`)
  for (const m of interactionMeta) if (m.ready && m.grades.includes(grade)) lines.push(`- etkilesim:${m.id} — ${m.name}: ${clip(m.description, 90)}`)
  for (const t of toolMeta) {
    const [a, b] = gradeOfRange(String(t.grades))
    if (grade >= a && grade <= b) lines.push(`- manipulatif:${t.id} — ${t.name}: ${clip(t.description, 90)}`)
  }
  for (const g of guideIndex) if (g.grades.includes(grade)) lines.push(`- rehber:${g.slug} — ${clip(g.title, 90)}`)
  return lines
}

/** "oyun:sayi-adalari" → { yol, ad } */
export function resolveResource(id: string | null | undefined): { to: string; label: string } | null {
  if (!id) return null
  const [type, ref] = id.split(':')
  if (!ref) return null
  if (type === 'oyun') {
    const m = gameMeta.find((x) => x.id === ref)
    return m ? { to: `/oyun/${ref}`, label: `${m.emoji} ${m.name}` } : null
  }
  if (type === 'etkilesim') {
    const m = interactionMeta.find((x) => x.id === ref)
    return m ? { to: `/etkilesim/${ref}`, label: `${m.emoji} ${m.name}` } : null
  }
  if (type === 'manipulatif') {
    const m = toolMeta.find((x) => x.id === ref)
    return m ? { to: `/manipulatif/${ref}`, label: `${m.emoji} ${m.name}` } : null
  }
  if (type === 'rehber') {
    const g = guideIndex.find((x) => x.slug === ref)
    return g ? { to: `${GUIDES_PATH}/${ref}`, label: `📖 ${g.title}` } : null
  }
  return null
}

export function planContext(s: PlanSettings) {
  return [
    `ÖĞRENCİNİN SINIFI: ${s.grade}. sınıf`,
    `SINIFIN KAZANIMLARI (yalnızca bu kodları kullan):\n${outcomeLines(s.grade).join('\n')}`,
    `SİTEDEKİ ÜCRETSİZ KAYNAKLAR (resource alanında kimliği BİREBİR yaz):\n${siteResources(s.grade).join('\n')}`,
  ].join('\n\n')
}

export function examContext(s: ExamSettings) {
  const total = s.mix.kolay + s.mix.orta + s.mix.zor || 1
  const pct = (n: number) => Math.round((n / total) * 100)
  return [
    `SINIF: ${s.grade}. sınıf`,
    `SORU SAYISI: ${s.count}`,
    `SÜRE: ${s.durationMin} dakika`,
    `ZORLUK DAĞILIMI: %${pct(s.mix.kolay)} kolay, %${pct(s.mix.orta)} orta, %${pct(s.mix.zor)} zor`,
    `KAZANIMLAR (soruları yalnızca bunlara dağıt):\n${outcomeLines(s.grade, s.outcomes.length ? s.outcomes : undefined).join('\n')}`,
  ].join('\n\n')
}

// ---------------------------------------------------------------------------
// Paralel deneme üretimi
// ---------------------------------------------------------------------------
// Bir modelin 20 soruyu tek seferde düşünüp yazması ~3 dakika sürer (düşünme süresi soru sayısıyla
// büyür). Düşünme düzeyini düşürmek cevap anahtarını bozar; bu yüzden deneme ~4 soruluk parçalara
// bölünür ve parçalar aynı anda, aynı düzeyde üretilir. Her parçaya farklı kazanımlar, zorluklar ve
// doğru cevap harfleri verilir: sorular tekrar etmez, harfler dengeli dağılır.

export type Difficulty = 'kolay' | 'orta' | 'zor'
export interface ExamPart {
  /** 1'den başlayan soru aralığı */
  from: number
  to: number
  outcomes: string[]
  difficulty: Difficulty[]
  answers: string[]
}

/** Toplamı n olan en büyük kalan yuvarlaması */
function apportion(weights: number[], n: number) {
  const sum = weights.reduce((a, b) => a + b, 0) || 1
  const raw = weights.map((w) => (w / sum) * n)
  const out = raw.map(Math.floor)
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0])
  for (let k = 0; out.reduce((a, b) => a + b, 0) < n; k++) out[order[k % order.length][1]]++
  return out
}

export function examParts(s: ExamSettings, rand: () => number = Math.random): ExamPart[] {
  const n = Math.max(1, s.count)
  const k = n <= 5 ? 1 : Math.min(8, Math.ceil(n / 4))
  const sizes = apportion(Array(k).fill(1), n)
  // Zorluklar: kolaydan zora sıralı liste parçalara sırayla dağıtılır (her parçada karışık)
  const [ko, or, zo] = apportion([s.mix.kolay, s.mix.orta, s.mix.zor], n)
  const diffs: Difficulty[] = [...Array(ko).fill('kolay'), ...Array(or).fill('orta'), ...Array(zo).fill('zor')]
  const byPart: Difficulty[][] = sizes.map(() => [])
  let p = 0
  for (const d of diffs) {
    while (byPart[p].length >= sizes[p]) p = (p + 1) % k
    byPart[p].push(d)
    p = (p + 1) % k
  }
  // Cevap harfleri: dengeli liste, karıştırılmış
  const letters = Array.from({ length: n }, (_, i) => 'ABCD'[i % 4])
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[letters[i], letters[j]] = [letters[j], letters[i]]
  }
  // Kazanımlar: müfredat sırasıyla ardışık dilimler (az kazanım varsa parçalar paylaşır)
  const all = themesByGrade(s.grade).flatMap((th) => th.outcomes.map((o) => o.code))
  const codes = s.outcomes.length ? all.filter((c) => s.outcomes.includes(c)) : all
  const cuts = apportion(sizes, codes.length)
  let from = 1
  let oi = 0
  return sizes.map((size, i) => {
    const own = codes.slice(oi, oi + cuts[i])
    oi += cuts[i]
    const part: ExamPart = {
      from,
      to: from + size - 1,
      outcomes: own.length ? own : [codes[i % Math.max(1, codes.length)]].filter(Boolean),
      difficulty: byPart[i].sort((a, b) => ['kolay', 'orta', 'zor'].indexOf(a) - ['kolay', 'orta', 'zor'].indexOf(b)),
      answers: letters.slice(from - 1, from - 1 + size),
    }
    from += size
    return part
  })
}

/** Bir parçanın bağlamı: yalnızca kendi soruları, kazanımları, zorlukları ve cevap harfleri */
export function examPartContext(s: ExamSettings, part: ExamPart, total: number) {
  const size = part.to - part.from + 1
  return [
    `SINIF: ${s.grade}. sınıf`,
    `SORU SAYISI: ${size}`,
    total > size
      ? `BU İSTEK: ${total} soruluk denemenin ${part.from}–${part.to}. soruları. Diğer sorular başka kazanımlardan ayrıca yazılıyor; yalnızca bu ${size} soruyu yaz.`
      : '',
    `ZORLUKLAR (sırayla): ${part.difficulty.join(', ')}`,
    `DOĞRU CEVAP HARFLERİ (sırayla; her sorunun doğru seçeneği bu harfte olsun): ${part.answers.join(', ')}`,
    `KAZANIMLAR (soruları yalnızca bunlara dağıt):\n${outcomeLines(s.grade, part.outcomes).join('\n')}`,
  ]
    .filter(Boolean)
    .join('\n\n')
}

export const examInstructions = (s: Pick<ExamSettings, 'count' | 'durationMin'>) =>
  `Bu deneme ${s.count} sorudan oluşmaktadır ve süre ${s.durationMin} dakikadır. Her sorunun yalnızca bir doğru cevabı vardır. Üç yanlış cevap bir doğru cevabı götürür. Cevaplarınızı cevap alanına işaretleyiniz.`

export const defaultExamSettings = (): ExamSettings => ({ grade: 8, outcomes: [], count: 20, durationMin: 40, mix: { kolay: 3, orta: 5, zor: 2 } })

export const isPlan = (d: unknown): d is PlanDoc => !!d && typeof d === 'object' && 'sessions' in d
export const isExam = (d: unknown): d is ExamDoc => !!d && typeof d === 'object' && 'questions' in d
