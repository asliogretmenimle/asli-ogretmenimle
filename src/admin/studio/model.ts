/** Stüdyo: oturum, sürüm ve meta tipleri + yardımcılar */
import type { Grade, QuizActivity, Stage } from '../../data/types'
import { themesByGrade } from '../../data/curriculum'
import type { CmsEntry } from '../../cms/types'

export type StudioKind = 'game' | 'interaction' | 'manipulative' | 'test'
export type Category = 'sayilar' | 'kesirler' | 'geometri' | 'cebir-veri' | 'muhakeme'

export interface StudioMeta {
  title: string
  slug: string
  description: string
  emoji: string
  color: string
  grades: number[]
  howTo: string[]
  launch: string
  reflect: string
  bigIdea: string
  category: Category
  outcomes: string[]
  skills: { grade: number; text: string }[]
}

export interface QuizQ {
  prompt: string
  choices: string[]
  answer: number
  explain: string
}
export interface StudioQuiz {
  instructions: string
  stage: Stage
  level: number
  questions: QuizQ[]
}

export interface StudioVersion {
  html?: string | null
  quiz?: StudioQuiz | null
  meta: StudioMeta
  at: string
  note?: string
  prompt?: string
}

export interface StudioMessage {
  role: 'user' | 'assistant' | 'error'
  text: string
  at: string
  /** Bu mesajla oluşan sürümün indeksi */
  version?: number
  /** Eklenen görsel sayısı (görseller saklanmaz) */
  images?: number
  /** Devam eden üretimin iş kimliği */
  pending?: string
  /** Hata mesajında: tekrar denenecek istek */
  prompt?: string
  /** Hata mesajında: OpenAI'deki iş kimliği. İş aslında tamamlanmışsa sonucu yeniden üretmeden kurtarmak için */
  job?: string
}

export interface StudioSession {
  id: string
  title: string
  kind: StudioKind
  grade: number | null
  messages: StudioMessage[]
  versions: StudioVersion[]
  current: number
  entry_id: string | null
  updated_at: string
}

export interface StudioResult {
  reply: string
  kind: StudioKind
  /** Değişmediyse null (çıktı tokenı tasarrufu) */
  meta: StudioMeta | null
  html: string | null
  edits: { find: string; replace: string }[] | null
  quiz: StudioQuiz | null
}

export const kindMeta: Record<StudioKind, { label: string; emoji: string; desc: string; tone: 'pink' | 'violet' | 'blue' | 'green' }> = {
  game: { label: 'Oyun', emoji: '🎮', desc: 'Turları, puanı ve bitişi olan matematik oyunu', tone: 'pink' },
  interaction: { label: 'Etkileşim', emoji: '✨', desc: 'Tek bir fikri keşfettiren kısa etkinlik', tone: 'violet' },
  manipulative: { label: 'Manipülatif', emoji: '🧩', desc: 'Akıllı tahtada serbest kullanılan dijital materyal', tone: 'blue' },
  test: { label: 'Test', emoji: '✅', desc: 'Açıklamalı, çoktan seçmeli sorular', tone: 'green' },
}

export const examplePrompts: Record<StudioKind, string[]> = {
  game: [
    'Kesirleri sayı doğrusuna yerleştiren bir hedef oyunu yap: kesir ne kadar doğru yere yakınsa o kadar puan.',
    'Çarpım tablosunu çalıştıran bir uzay oyunu: doğru cevapla roket yakıt toplasın, 8 tur sürsün.',
    '10’a tamamlama için balık tutma oyunu: oltaya toplamı 10 eden iki balığı takalım.',
  ],
  interaction: [
    'Dikdörtgenin kenarlarını sürükleyerek alan ve çevrenin nasıl değiştiğini keşfettiren bir etkileşim.',
    'Paydası farklı iki kesri, kesir şeritleriyle karşılaştırmayı keşfettiren bir etkinlik.',
    'Bir zarın 600 kez atılmasını simüle edip deneysel olasılığın teorik olasılığa yaklaştığını gösteren keşif.',
  ],
  manipulative: [
    'Akıllı tahta için sanal sayı boncuğu (rekenrek): 2 sıra, 20 boncuk, beşerli renkler.',
    'Sürüklenebilir ondalık blokları: bir bütün, onda bir ve yüzde bir parçalar; toplamı canlı göster.',
    'Kesir daireleri: 1’den 12’ye paydalar, parçaları sürükleyip üst üste koyarak karşılaştırma.',
  ],
  test: [
    '5. sınıf kesirlerle toplama ve çıkarma: 10 soruluk, kavram yanılgılarını yakalayan bir test.',
    'Tam sayılarla işlemler için LGS tarzı 8 soruluk test, her soruya kısa açıklama.',
    '3. sınıf saat okuma testi: yarım ve çeyrek saatler, 10 soru.',
  ],
}

export const suggestionChips = ['Daha renkli ve canlı yap', 'Zorluğu biraz artır', 'Mobilde düğmeleri büyüt', 'Sesli geri bildirim ekle', 'Yanlışta kademeli ipucu ver', 'Başlarken kısmını kısalt']

export function emptyMeta(grade?: number | null, outcome?: string | null): StudioMeta {
  return {
    title: '',
    slug: '',
    description: '',
    emoji: '🎲',
    color: '#d6457a',
    grades: grade ? [grade] : [],
    howTo: [],
    launch: '',
    reflect: '',
    bigIdea: '',
    category: 'sayilar',
    outcomes: outcome ? [outcome] : [],
    skills: [],
  }
}

const s = (v: unknown, d = '') => (typeof v === 'string' ? v : d)
const sa = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])

/** Yayındaki bir kaydı Stüdyo'nun meta biçimine çevirir */
export function metaFromEntry(e: CmsEntry): StudioMeta {
  const d = e.data ?? {}
  const isTest = e.kind === 'activity'
  const slug = isTest ? e.ref.replace(/^g\d-/, '') : e.ref
  const grades = Array.isArray(d.grades)
    ? d.grades.map(Number)
    : typeof d.grades === 'string'
      ? rangeToGrades(d.grades)
      : e.grade
        ? [e.grade]
        : []
  const skillsObj = d.skills && typeof d.skills === 'object' && !Array.isArray(d.skills) ? (d.skills as Record<string, string>) : {}
  return {
    title: s(d.name, s(d.title)),
    slug,
    description: s(d.description),
    emoji: s(d.emoji, isTest ? '✅' : '🎲'),
    color: s(d.color, '#d6457a'),
    grades,
    howTo: sa(d.howTo),
    launch: isTest ? s(d.launch?.text) : s(d.launch),
    reflect: s(d.reflect),
    bigIdea: s(d.bigIdea),
    category: (s(d.category, 'sayilar') as Category) || 'sayilar',
    outcomes: sa(d.outcomes),
    skills: Object.entries(skillsObj).map(([g, text]) => ({ grade: Number(g), text: String(text) })),
  }
}

export function quizFromEntry(e: CmsEntry): StudioQuiz {
  const d = e.data ?? {}
  const text = (c: unknown) => (typeof c === 'string' ? c : s((c as { text?: string } | null)?.text))
  return {
    instructions: s(d.instructions, 'Doğru cevabı seç.'),
    stage: (s(d.stage, 'sembol') as Stage) || 'sembol',
    level: typeof d.level === 'number' ? d.level : 2,
    questions: (Array.isArray(d.questions) ? d.questions : []).map((q: Record<string, unknown>) => ({
      prompt: text(q.prompt),
      choices: (Array.isArray(q.choices) ? q.choices : []).map(text),
      answer: Number(q.answer) || 0,
      explain: s(q.explain),
    })),
  }
}

function rangeToGrades(r: string): number[] {
  const [a, b = a] = r.split(/[–-]/).map(Number)
  if (!a) return []
  return Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i)
}

/** Kod parçalarını değiştirir; bulunamayanları döndürür */
export interface StudioEdit {
  find: string
  replace: string
}

const escapeRe = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Model "find" metnini çoğu zaman doğru yazar ama girinti / satır sonu / boşluk farkı olabilir.
 * Birebir bulunamazsa boşluklara duyarsız eşleşme dener (metnin kendisi aynı olmalı).
 */
export function findLoose(hay: string, needle: string): { index: number; length: number } | null {
  const exact = hay.indexOf(needle)
  if (exact >= 0) return { index: exact, length: needle.length }
  const t = needle.trim()
  if (t.length < 6) return null
  const m = new RegExp(t.split(/\s+/).map(escapeRe).join('\\s+')).exec(hay)
  return m ? { index: m.index, length: m[0].length } : null
}

/** Düzenlemeleri sırayla uygular; bulunamayanları döndürür */
export function applyEdits(html: string, edits: StudioEdit[]) {
  let out = html
  const failed: StudioEdit[] = []
  for (const e of edits) {
    if (!e.find) continue
    const at = findLoose(out, e.find)
    if (!at) {
      failed.push(e)
      continue
    }
    out = out.slice(0, at.index) + e.replace + out.slice(at.index + at.length)
  }
  return { html: out, failed }
}

/** studio_save çağrıları: yalnızca değişen alanlar ve değişen sürümler (bkz. supabase/migrations/…_v3.sql) */
export interface SaveStep {
  p_id: string
  p_fields: Record<string, unknown>
  p_version_index: number | null
  p_version: StudioVersion | null
}

const SAVE_FIELDS = ['title', 'kind', 'grade', 'messages', 'current', 'entry_id'] as const

/**
 * Son kaydedilen hâl ile yeni hâli karşılaştırır. Nesneler değişmez (immutable) güncellendiği için
 * referans karşılaştırması yeterlidir. Sürüm silinmişse (dizi kısaldıysa) null: tam kayıt gerekir.
 */
export function planSave(prev: StudioSession | null, next: StudioSession): SaveStep[] | null {
  if (!prev || next.versions.length < prev.versions.length) return null
  const fields: Record<string, unknown> = {}
  for (const k of SAVE_FIELDS) if (prev[k] !== next[k]) fields[k] = next[k]
  const changed: number[] = []
  next.versions.forEach((v, i) => v !== prev.versions[i] && changed.push(i))
  const steps: SaveStep[] = []
  if (Object.keys(fields).length || !changed.length) {
    const i = changed.shift()
    steps.push({ p_id: next.id, p_fields: fields, p_version_index: i ?? null, p_version: i === undefined ? null : next.versions[i] })
  }
  for (const i of changed) steps.push({ p_id: next.id, p_fields: {}, p_version_index: i, p_version: next.versions[i] })
  return steps.length === 1 && !Object.keys(steps[0].p_fields).length && steps[0].p_version === null ? [] : steps
}

/** Önizleme ve yayın için QuizActivity */
export function buildQuizActivity(quiz: StudioQuiz, meta: StudioMeta, id: string, outcome?: string): QuizActivity {
  return {
    id,
    type: 'quiz',
    outcomes: [outcome || meta.outcomes[0] || ''],
    title: meta.title || 'Test',
    instructions: quiz.instructions || 'Doğru cevabı seç.',
    level: (Math.max(1, Math.min(3, quiz.level || 2)) as 1 | 2 | 3),
    stage: quiz.stage || 'sembol',
    launch: { text: meta.launch || '' },
    reflect: meta.reflect || '',
    questions: quiz.questions.map((q) => ({ prompt: q.prompt, choices: q.choices, answer: q.answer, explain: q.explain || undefined })),
  }
}

/** Bir sınıfın öğrenme çıktıları (seçim listeleri için) */
export function outcomeOptions(grade: number | null | undefined) {
  if (!grade || grade < 1 || grade > 8) return []
  return themesByGrade(grade as Grade).flatMap((t) => t.outcomes.map((o) => ({ value: o.code, label: `${o.code} · ${o.short}`, theme: t.title })))
}

/** Görseli küçültüp JPEG veri adresine çevirir (en uzun kenar 1600 px) */
export function resizeImage(file: File, max = 1600, quality = 0.85): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * k)
      c.height = Math.round(img.height * k)
      const ctx = c.getContext('2d')
      if (!ctx) return reject(new Error('Görsel işlenemedi'))
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, c.width, c.height)
      ctx.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Görsel okunamadı'))
    }
    img.src = url
  })
}

export const nowIso = () => new Date().toISOString()
