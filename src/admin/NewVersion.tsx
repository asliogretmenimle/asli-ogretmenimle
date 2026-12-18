/**
 * Panel tek sayfalık uygulamadır: açık sekme, siteye yeni sürüm yüklense bile eski kodla çalışmaya
 * devam eder. Bu bileşen yayındaki sürümü ara sıra (ve sekmeye dönüldüğünde) kontrol eder; değiştiyse
 * yenileme önerir. Eski sekmede artık sunucuda olmayan bir kod parçası yüklenemezse sayfayı yeniler.
 */
import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'

const CHECK_MS = 5 * 60_000
const entryOf = (html: string) => /\/assets\/index-[\w-]+\.js/.exec(html)?.[0] ?? null
const current = () => {
  const src = document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/index-"]')?.src
  return src ? new URL(src).pathname : null
}

export function NewVersionBanner() {
  const [stale, setStale] = useState(false)

  useEffect(() => {
    const mine = current()
    // Geliştirme sunucusunda (paketlenmemiş kod) karşılaştırılacak sürüm yok
    if (!mine) return
    let last = 0
    const check = async () => {
      if (Date.now() - last < 30_000) return
      last = Date.now()
      try {
        const r = await fetch(`/yonetim?v=${Date.now()}`, { cache: 'no-store' })
        const live = r.ok ? entryOf(await r.text()) : null
        if (live && live !== mine) setStale(true)
      } catch {
        /* çevrim dışı: sonra yine dener */
      }
    }
    const onVisible = () => document.visibilityState === 'visible' && check()
    // Vite: önceden yüklenecek parça bulunamadı (sürüm değişti) → yenile
    const onPreloadError = (e: Event) => {
      e.preventDefault()
      location.reload()
    }
    const t = setInterval(check, CHECK_MS)
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('vite:preloadError', onPreloadError)
    return () => {
      clearInterval(t)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('vite:preloadError', onPreloadError)
    }
  }, [])

  if (!stale) return null
  return (
    <div className="fixed right-4 bottom-4 z-[60] flex max-w-sm items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-sm font-bold text-white shadow-2xl animate-fade-up">
      <span className="flex-1">Panelin yeni sürümü yayında. Yeni özellikleri kullanmak için sayfayı yenileyin.</span>
      <button type="button" onClick={() => location.reload()} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-white px-3 text-ink hover:bg-paper">
        <RefreshCw size={15} /> Yenile
      </button>
    </div>
  )
}
