/**
 * AI belgelerinin canlı üretimi: Edge Function'ın SSE akışını okur, model yazdıkça yarım JSON'u
 * çözerek belgeyi anlık gösterir. Bağlantı koparsa kaldığı yerden sürer; akış sürdürülemezse
 * sonucu sorgular (poll). Sayfa yeniden açılınca akış baştan (after=0) oynatılır: yazılan her şey
 * yeniden görünür.
 */
import { studioCall } from '../api'
import { responseText, StreamStalled, streamCall, type StreamEvent } from '../studio/stream'
import type { OpenAIUsage } from '../studio/usage'

export * from './liveDoc'

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const POLL_MS = 2500

export type JobPhase = 'connecting' | 'thinking' | 'writing' | 'done' | 'error'

export interface JobOutcome {
  /** lost: bağlantı tamamen koptu; iş OpenAI'de sürüyor olabilir ("Sonucu kurtar") */
  status: 'completed' | 'failed' | 'lost'
  result?: { reply?: string; doc?: unknown }
  error?: string
  usage?: OpenAIUsage | null
  model?: string | null
  effort?: string | null
}

export interface JobHooks {
  alive: () => boolean
  onId?: (id: string) => void
  /** Şimdiye kadar yazılan çıktı (tamamı) */
  onText?: (text: string) => void
  /** Son düşünme özeti */
  onThought?: (text: string) => void
}

type Poll = { status: string; result?: { reply?: string; doc?: unknown }; error?: string; usage?: OpenAIUsage | null; model?: string | null; effort?: string | null }

async function pollUntilDone(id: string, h: JobHooks): Promise<JobOutcome> {
  let fails = 0
  while (h.alive()) {
    try {
      const p = await studioCall<Poll>({ action: 'poll', id })
      fails = 0
      if (p.status === 'completed' || p.status === 'failed') return { ...p, status: p.status }
    } catch (e) {
      if (++fails >= 5) return { status: 'lost', error: `Bağlantı sorunu: ${(e as Error).message}` }
    }
    await sleep(POLL_MS)
  }
  return { status: 'lost' }
}

/**
 * Bir işi canlı izler. `start` verilirse işi başlatır; yoksa `resumeId` işini baştan oynatır.
 * İş bitene kadar (ya da bağlantı tamamen kopana kadar) döner.
 */
export async function streamJob(start: Record<string, unknown> | null, resumeId: string | null, h: JobHooks): Promise<JobOutcome> {
  let jobId = resumeId ?? ''
  let seq = 0
  let text = ''
  let thought = ''
  let completed: StreamEvent['response'] | null = null
  let failed: string | null = null
  let finalResp: StreamEvent['response'] | null = null
  let streamBroken = false
  let rotated = false
  let received = 0

  const onEvent = (e: StreamEvent) => {
    if (e.type === 'studio.rotate') {
      rotated = true
      return
    }
    received++
    if (typeof e.sequence_number === 'number') seq = Math.max(seq, e.sequence_number)
    switch (e.type) {
      case 'response.created':
      case 'response.queued':
      case 'response.in_progress':
        if (e.response?.id && !jobId) {
          jobId = e.response.id
          h.onId?.(jobId)
        }
        break
      case 'response.reasoning_summary_part.added':
        thought = ''
        break
      case 'response.reasoning_summary_text.delta':
        thought += e.delta ?? ''
        h.onThought?.(thought)
        break
      case 'response.output_text.delta':
        text += e.delta ?? ''
        h.onText?.(text)
        break
      case 'response.completed':
        completed = e.response ?? {}
        finalResp = completed
        break
      case 'response.incomplete':
        finalResp = e.response ?? null
        failed = e.response?.incomplete_details?.reason === 'max_output_tokens' ? 'Çıktı çok uzun olduğu için yarıda kesildi.' : 'Üretim tamamlanamadı.'
        break
      case 'response.failed':
        finalResp = e.response ?? null
        failed = e.response?.error?.message ?? 'Üretim başarısız oldu.'
        break
      case 'error':
        // Tamamlanmış bir işi sürdürmeye çalışınca da hata gelir: iş kimliği varsa sonucu sorgula
        if (jobId) streamBroken = true
        else failed = e.error?.message ?? e.message ?? 'Üretim sırasında hata oluştu.'
        break
    }
  }

  let bad = 0
  let first = true
  while (h.alive() && !completed && !failed) {
    const before = received
    const t0 = Date.now()
    rotated = false
    streamBroken = false
    try {
      const body = first && start ? { ...start, stream: true } : { action: 'stream', id: jobId, after: seq }
      first = false
      const r = await streamCall(body, onEvent)
      if (r.json) {
        // Sunucu akış vermedi: kimlikle sorgulamaya geç
        if (typeof r.json.id === 'string' && !jobId) {
          jobId = r.json.id
          h.onId?.(jobId)
        }
        return jobId ? pollUntilDone(jobId, h) : { status: 'failed', error: 'Üretim başlatılamadı.' }
      }
    } catch (e) {
      if (!jobId) return { status: 'failed', error: e instanceof StreamStalled ? 'Sunucu yanıt vermedi. Tekrar deneyin.' : (e as Error).message }
    }
    if (completed || failed || !h.alive()) break

    if (streamBroken) {
      const p = await studioCall<Poll>({ action: 'poll', id: jobId }).catch(() => null)
      if (p && (p.status === 'completed' || p.status === 'failed')) return { ...p, status: p.status }
    }
    const healthy = received > before || (rotated && Date.now() - t0 > 20_000)
    if (healthy) bad = 0
    else if (++bad >= 6) return pollUntilDone(jobId, h)
    else await sleep(Math.min(500 * 2 ** bad, 8000))
  }

  const fr = finalResp as StreamEvent['response'] | null
  const info = { usage: fr?.usage ?? null, model: fr?.model ?? null, effort: fr?.reasoning?.effort ?? null }
  if (failed) return { status: 'failed', error: failed, ...info }
  if (completed) {
    const out = responseText(completed) || text
    try {
      const parsed = JSON.parse(out) as { reply?: string; doc?: unknown }
      return { status: 'completed', result: parsed, ...info }
    } catch {
      // Ayrıştırılamadıysa sunucunun sonucunu iste (o da başarısızsa hata döner)
      return jobId ? pollUntilDone(jobId, h) : { status: 'failed', error: 'Çıktı okunamadı.' }
    }
  }
  return { status: 'lost' }
}
