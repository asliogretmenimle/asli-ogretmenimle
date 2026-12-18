/**
 * Belgeyi yazdırır / PDF olarak kaydettirir. İçerik body'nin altında bir portala çizilir; yazdırma
 * sırasında sayfanın geri kalanı gizlenir (bkz. index.css → .ao-print). Tarayıcının "PDF olarak kaydet"
 * seçeneği Türkçe karakterleri, sitenin yazı tipini ve vektör şekilleri kayıpsız korur.
 */
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

let setDoc: ((d: { node: ReactNode; title: string } | null) => void) | null = null

/** Uygulamada bir kez (yazdırılabilir belge kullanan sayfanın içinde) çizilir */
export function PrintHost() {
  const [doc, set] = useState<{ node: ReactNode; title: string } | null>(null)
  useEffect(() => {
    setDoc = set
    return () => {
      setDoc = null
    }
  }, [])
  useEffect(() => {
    if (!doc) return
    const prevTitle = document.title
    // Kaydedilen PDF'in önerilen dosya adı belge başlığından gelir
    document.title = doc.title
    document.body.classList.add('ao-printing')
    const done = () => {
      document.body.classList.remove('ao-printing')
      document.title = prevTitle
      set(null)
    }
    window.addEventListener('afterprint', done, { once: true })
    // Portal çizilsin, yazı tipi ve şekiller yerleşsin
    const t = window.setTimeout(() => {
      document.fonts?.ready.then(() => window.print(), () => window.print())
    }, 60)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('afterprint', done)
      document.body.classList.remove('ao-printing')
    }
  }, [doc])
  if (!doc) return null
  return createPortal(<div className="ao-print font-sans text-[11pt] leading-snug text-black">{doc.node}</div>, document.body)
}

export function printDocument(title: string, node: ReactNode) {
  if (!setDoc) throw new Error('PrintHost çizilmemiş')
  setDoc({ node, title: title.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'belge' })
}
