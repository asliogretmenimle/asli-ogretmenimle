/**
 * AI token kullanımı ve tahmini maliyet. Her tamamlanan (ya da yarıda kalan) üretimin kullanımı
 * public.studio_usage tablosuna yazılır; Ayarlar sayfası aylık özeti gösterir, sunucu aylık bütçeyi denetler.
 */
import { sb } from '../supabase'

/** OpenAI kullanım nesnesi (Responses API) */
export interface OpenAIUsage {
  input_tokens?: number
  input_tokens_details?: { cached_tokens?: number } | null
  output_tokens?: number
  output_tokens_details?: { reasoning_tokens?: number } | null
}

/**
 * Milyon token başına dolar (girdi, önbellekten girdi, çıktı). OpenAI fiyat sayfasından (gpt-5.1 dönemi);
 * yeni modeller (gpt-5.2+) eklenirse ya da fiyat değişirse burayı güncelleyin.
 * Çıktıya düşünme (reasoning) tokenları da dahildir.
 */
const PRICES: [RegExp, [number, number, number]][] = [
  [/^gpt-5(\.\d+)?-nano/, [0.05, 0.005, 0.4]],
  [/^gpt-5(\.\d+)?-mini/, [0.25, 0.025, 2]],
  [/^gpt-5/, [1.25, 0.125, 10]],
  [/^gpt-4\.1-nano/, [0.1, 0.025, 0.4]],
  [/^gpt-4\.1-mini/, [0.4, 0.1, 1.6]],
  [/^gpt-4\.1/, [2, 0.5, 8]],
  [/^gpt-4o-mini/, [0.15, 0.075, 0.6]],
  [/^gpt-4o/, [2.5, 1.25, 10]],
]

export function costOf(model: string | null | undefined, u: OpenAIUsage | null | undefined) {
  if (!u) return 0
  const [pin, pcached, pout] = PRICES.find(([re]) => re.test(model ?? ''))?.[1] ?? PRICES[2][1]
  const input = u.input_tokens ?? 0
  const cached = Math.min(input, u.input_tokens_details?.cached_tokens ?? 0)
  return ((input - cached) * pin + cached * pcached + (u.output_tokens ?? 0) * pout) / 1e6
}

export async function recordUsage(r: {
  responseId: string
  usage: OpenAIUsage | null | undefined
  model?: string | null
  effort?: string | null
  mode: 'studio' | 'plan' | 'exam'
  sessionId?: string | null
  docId?: string | null
}) {
  if (!r.usage || !r.responseId) return
  try {
    await sb.from('studio_usage').upsert(
      {
        response_id: r.responseId,
        session_id: r.sessionId ?? null,
        doc_id: r.docId ?? null,
        mode: r.mode,
        model: r.model ?? null,
        effort: r.effort ?? null,
        input_tokens: r.usage.input_tokens ?? 0,
        cached_tokens: r.usage.input_tokens_details?.cached_tokens ?? 0,
        output_tokens: r.usage.output_tokens ?? 0,
        reasoning_tokens: r.usage.output_tokens_details?.reasoning_tokens ?? 0,
        cost_usd: Number(costOf(r.model, r.usage).toFixed(6)),
      },
      { onConflict: 'response_id', ignoreDuplicates: true },
    )
  } catch {
    /* kullanım kaydı üretimi hiçbir zaman bozmaz */
  }
}

export interface UsageSummary {
  runs: number
  input: number
  cached: number
  output: number
  reasoning: number
  cost: number
  byMode: Record<string, { runs: number; cost: number }>
}

/** Bu ayın (yerel saat) özeti */
export async function monthUsage(): Promise<UsageSummary> {
  const now = new Date()
  const from = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
  const { data, error } = await sb.from('studio_usage').select('mode,input_tokens,cached_tokens,output_tokens,reasoning_tokens,cost_usd').gte('created_at', from).limit(100000)
  if (error) throw error
  const s: UsageSummary = { runs: 0, input: 0, cached: 0, output: 0, reasoning: 0, cost: 0, byMode: {} }
  for (const r of data ?? []) {
    s.runs++
    s.input += r.input_tokens
    s.cached += r.cached_tokens
    s.output += r.output_tokens
    s.reasoning += r.reasoning_tokens
    s.cost += Number(r.cost_usd)
    const m = (s.byMode[r.mode] ??= { runs: 0, cost: 0 })
    m.runs++
    m.cost += Number(r.cost_usd)
  }
  return s
}
