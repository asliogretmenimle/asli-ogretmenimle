/**
 * Stüdyo'nun belge modları: öğrenciye özel ders planı + çalışma kâğıdı ("plan") ve LGS denemesi ("exam").
 * Çıktı her zaman { reply, doc } biçiminde JSON'dur; panel belgeyi gösterir, yazdırır (PDF) ve yayınlar.
 */

export type DocMode = 'plan' | 'exam'

export interface DocTurn {
  role: 'user' | 'assistant'
  text: string
}

export interface DocStartBody {
  mode: DocMode
  prompt: string
  history?: DocTurn[]
  /** Paneldeki güncel belge (düzeltme istekleri için) */
  current?: unknown
  /** Panelin hazırladığı bağlam: sınıf, kazanım listesi, sitedeki kaynaklar, deneme ayarları */
  context?: string
  images?: string[]
}

const COMMON = `Sen "Aslı Öğretmenimle" sitesinin kıdemli matematik öğretmeni ve ölçme-değerlendirme uzmanısın.
Türkiye Yüzyılı Maarif Modeli matematik programını, LGS'yi ve John A. Van de Walle'ün öğrenci merkezli yaklaşımını çok iyi bilirsin.
Öğretmenle Türkçe, sıcak ve kısa konuş. Matematiksel doğruluk kritik: her soruyu, cevabı ve hesabı iki kez kontrol et.
Türkçe ondalık ayırıcı virgüldür (3,5). Metinlerde gösterim: [[3/4]] kesir, [[1 2/3]] tam sayılı kesir, x^{2} üs, √{16} karekök.
Yalnızca şemaya uyan JSON döndür. "reply": öğretmene 2–4 cümle (ne hazırladın, nasıl kullanılır, bir öneri).
Öğretmen yalnızca soru sorduysa ya da bilgi eksikse: doc = null ve "reply" içinde en fazla 3 netleştirici soru sor.
Bilgi makul bir varsayımla tamamlanabiliyorsa sorma, üret ve varsayımını "reply"de belirt.
"MEVCUT BELGE" verildiyse öğretmenin istemediği hiçbir şeyi değiştirme; istenen değişikliği uygulayıp belgenin TAMAMINI döndür.
Şekil gerekiyorsa "figure" alanına sade bir SVG yaz: <svg viewBox="…" xmlns="http://www.w3.org/2000/svg">, yalnızca temel şekiller/metin,
script/olay/dış bağlantı yok, en fazla ~2000 karakter, siyah-beyaz baskıda okunur. Gerek yoksa figure = null.`

const PLAN_PROMPT = `${COMMON}

# Görev: öğrenciye özel ders planı ve çalışma kâğıdı
Öğretmen bir öğrencisini anlatır (sınıf, güçlü/zayıf yönler, hedef, süre, ilgi alanları, öğrenme biçimi…).
Sen ona özel, uygulanabilir bir plan hazırlarsın:
- goals: ölçülebilir 3–5 hedef (öğrencinin adıyla değil, davranış olarak).
- plan: kaç hafta, haftada kaç ders, ders süresi (öğretmen söylemediyse makul varsay).
- sessions: her ders için başlık, kazanım kodları (yalnızca BAĞLAM'daki listeden), hedefler ve adımlar.
  Adımlar Van de Walle akışında olsun: Başlarken (kısa problem) → Keşfet (somut → model → sembol) → Düşün ve Paylaş → kısa kontrol.
  Uygunsa adıma BAĞLAM'daki site kaynaklarından birini "resource" olarak ekle (kimliği BİREBİR yaz, uydurma; yoksa null).
  Öğrencinin zayıf olduğu yerde kavram yanılgısına yönelik etkinlik, güçlü olduğu yerde zenginleştirme koy.
- worksheet: öğrencinin seviyesine göre kolaydan zora 10–16 madde, bölümlere ayrılmış. Her maddenin "answer" alanı cevap anahtarıdır,
  "lines" öğrenciye bırakılacak satır sayısıdır (0–6). Gerçek yaşam bağlamları Türkiye'den ve öğrencinin ilgi alanlarından olsun.
- assessment: öğretmenin izleyeceği 3–5 gözlem göstergesi.
- parentNote: veliye 3–4 cümlelik, teknik terimsiz bilgi notu.
Öğrencinin kişisel bilgilerini (soyadı, okul, telefon vb.) belgeye yazma; yalnızca öğretmenin verdiği ad kullanılabilir.`

const EXAM_PROMPT = `${COMMON}

# Görev: LGS matematik deneme sınavı
BAĞLAM'daki kazanımlara ve ayarlara (soru sayısı, zorluk dağılımı, süre) göre gerçek LGS formatında bir deneme hazırla:
- Her soru 4 seçenekli (A–D), tek doğru cevaplı; "answer" doğru seçeneğin 0'dan başlayan indeksi. Doğru cevapların harfleri dengeli dağılsın.
- "choices": seçeneklerin kendisi, harf öneki olmadan ("A)" yazma; harfleri sistem ekler). Seçenekleri asla soru metnine yazma; "choices" içinde "A", "B" gibi yer tutucu kullanma.
- "text": yalnızca soru kökü. "Soru 1:", soru numarası, kazanım kodu ya da zorluk etiketi yazma (bunlar ayrı alanlarda).
- LGS tarzı: okuma-anlama ve muhakeme isteyen, gerçek yaşam bağlamlı, çoğunlukla yeni nesil sorular; gereksiz uzun işlem yok.
- Çeldiriciler tipik kavram yanılgılarından ve işlem hatalarından gelsin.
- "outcome": sorunun ölçtüğü kazanım kodu (yalnızca BAĞLAM'daki listeden). Kazanımlar dengeli dağılsın.
- "difficulty": kolay | orta | zor (BAĞLAM'daki dağılıma uy).
- "explain": öğrencinin anlayacağı kısa çözüm ve doğru cevabın neden doğru olduğu.
- Sorular kendi başına anlaşılır olsun ("önceki soru" deme). Tablo gerekiyorsa metin içinde sade satırlarla ya da figure SVG'siyle ver.
- "instructions": kitapçığın başındaki kısa yönerge (süre, soru sayısı, 3 yanlışın 1 doğruyu götürdüğü).`

const nullable = <T extends Record<string, unknown>>(schema: T) => ({ anyOf: [schema, { type: 'null' }] })
const str = { type: 'string' } as const
const int = { type: 'integer' } as const
const strArr = { type: 'array', items: str } as const
const obj = (properties: Record<string, unknown>) => ({ type: 'object', additionalProperties: false, required: Object.keys(properties), properties })

const PLAN_SCHEMA = obj({
  reply: str,
  doc: nullable(
    obj({
      title: str,
      student: obj({ name: str, grade: int, summary: str }),
      goals: strArr,
      plan: obj({ weeks: int, sessionsPerWeek: int, minutesPerSession: int }),
      sessions: {
        type: 'array',
        items: obj({
          no: int,
          title: str,
          minutes: int,
          outcomes: strArr,
          objectives: strArr,
          steps: { type: 'array', items: obj({ phase: str, minutes: int, text: str, resource: { type: ['string', 'null'] } }) },
          homework: str,
        }),
      },
      worksheet: obj({
        title: str,
        instructions: str,
        sections: {
          type: 'array',
          items: obj({
            title: str,
            items: { type: 'array', items: obj({ text: str, answer: str, lines: int, figure: { type: ['string', 'null'] } }) },
          }),
        },
      }),
      assessment: strArr,
      parentNote: str,
    }),
  ),
})

const EXAM_SCHEMA = obj({
  reply: str,
  doc: nullable(
    obj({
      title: str,
      grade: int,
      durationMin: int,
      instructions: str,
      questions: {
        type: 'array',
        items: obj({
          text: str,
          choices: strArr,
          answer: int,
          explain: str,
          outcome: str,
          difficulty: { type: 'string', enum: ['kolay', 'orta', 'zor'] },
          figure: { type: ['string', 'null'] },
        }),
      },
    }),
  ),
})

export const DOC_MODES: Record<DocMode, { instructions: string; schema: Record<string, unknown>; name: string }> = {
  plan: { instructions: PLAN_PROMPT, schema: PLAN_SCHEMA, name: 'lesson_plan' },
  exam: { instructions: EXAM_PROMPT, schema: EXAM_SCHEMA, name: 'lgs_exam' },
}

/**
 * Girdi sırası önbellek dostudur: değişmeyen bağlam ve mevcut belge önce, konuşma ve yeni istek sonra.
 * Böylece aynı belge üzerindeki ardışık isteklerde başlangıç kısmı OpenAI önbelleğinden (%90 ucuz) okunur.
 */
export function buildDocInput(b: DocStartBody) {
  const input: Record<string, unknown>[] = []
  const ctx: string[] = []
  if (b.context?.trim()) ctx.push(`BAĞLAM:\n${b.context.trim()}`)
  ctx.push(b.current ? `MEVCUT BELGE (bunun üzerinde değişiklik yap):\n${JSON.stringify(b.current)}` : 'Henüz belge yok: sıfırdan hazırla.')
  input.push({ role: 'user', content: [{ type: 'input_text', text: ctx.join('\n\n') }] })
  for (const t of (b.history ?? []).slice(-12)) {
    if (!t.text?.trim()) continue
    input.push(
      t.role === 'user'
        ? { role: 'user', content: [{ type: 'input_text', text: t.text.slice(0, 4000) }] }
        : { role: 'assistant', content: [{ type: 'output_text', text: t.text.slice(0, 1500) }] },
    )
  }
  const content: Record<string, unknown>[] = [{ type: 'input_text', text: `ÖĞRETMENİN İSTEĞİ:\n${b.prompt}` }]
  for (const img of (b.images ?? []).slice(0, 4)) {
    if (typeof img === 'string' && img.startsWith('data:image/')) content.push({ type: 'input_image', image_url: img, detail: 'auto' })
  }
  input.push({ role: 'user', content })
  return input
}
