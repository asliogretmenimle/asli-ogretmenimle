import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { ErrorBoundary } from './components/ErrorBoundary'
import Home from './pages/Home'
import GradePage from './pages/Grade'
import NotFound from './pages/NotFound'
import { useCmsVersion } from './cms/runtime'
import { useTrackPageViews } from './cms/analytics'

const load = {
  theme: () => import('./pages/ThemePage'),
  activity: () => import('./pages/ActivityPage'),
  manipulatives: () => import('./pages/Manipulatives'),
  approach: () => import('./pages/Approach'),
  interactions: () => import('./pages/Interactions'),
  report: () => import('./pages/Report'),
  games: () => import('./pages/Games'),
  onlineLesson: () => import('./pages/OnlineLesson'),
  guide: () => import('./pages/Guide'),
  tests: () => import('./pages/Tests'),
  times: () => import('./pages/TimesTable'),
}

const ThemePage = lazy(load.theme)
const ActivityPage = lazy(load.activity)
const ManipulativesIndex = lazy(() => load.manipulatives().then((m) => ({ default: m.ManipulativesIndex })))
const Approach = lazy(load.approach)
const ManipulativePage = lazy(() => load.manipulatives().then((m) => ({ default: m.ManipulativePage })))
const InteractionsIndex = lazy(() => load.interactions().then((m) => ({ default: m.InteractionsIndex })))
const InteractionPage = lazy(() => load.interactions().then((m) => ({ default: m.InteractionPage })))
const ReportView = lazy(() => load.report().then((m) => ({ default: m.ReportView })))
const GamesIndex = lazy(() => load.games().then((m) => ({ default: m.GamesIndex })))
const GamePage = lazy(() => load.games().then((m) => ({ default: m.GamePage })))
const OnlineLesson = lazy(load.onlineLesson)
const GuidesIndex = lazy(() => load.guide().then((m) => ({ default: m.GuidesIndex })))
const GuidePage = lazy(() => load.guide().then((m) => ({ default: m.GuidePage })))
const TestsIndex = lazy(() => load.tests().then((m) => ({ default: m.TestsIndex })))
const TestPage = lazy(() => load.tests().then((m) => ({ default: m.TestPage })))
const TimesTable = lazy(load.times)
// Büyük bir modül: diğer sayfalar gibi boşta önceden indirilmez
const Board = lazy(() => import('./polypad/Polypad'))
// Yönetim paneli: ayrı parça, site ziyaretçileri indirmez
const Admin = lazy(() => import('./admin/AdminApp'))
// Öğretmenin paylaştığı LGS denemesi (bağlantıyla açılır, önceden indirilmez)
const LgsExam = lazy(() => import('./pages/LgsExam'))

/** Sayfa açıldıktan sonra, tarayıcı boştayken diğer sayfaların kodunu indir: menü geçişleri beklemeden açılır */
function usePrefetchPages() {
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    if (conn?.saveData || /2g/.test(conn?.effectiveType ?? '')) return
    const run = () => Object.values(load).forEach((l) => l().catch(() => {}))
    // Safari'de requestIdleCallback yok
    const idle = typeof window.requestIdleCallback === 'function'
    const id = idle ? window.requestIdleCallback(run, { timeout: 4000 }) : window.setTimeout(run, 2500)
    return () => (idle ? window.cancelIdleCallback(id) : window.clearTimeout(id))
  }, [])
}

const Loading = () => (
  <div className="grid h-[50vh] place-items-center">
    <span className="size-10 animate-spin rounded-full border-4 border-line border-t-brand" aria-label="Yükleniyor" />
  </div>
)

export default function App() {
  usePrefetchPages()
  // Panel kayıtları gelince (oyun adı, yeni etkinlik …) sayfalar yeniden çizilsin
  useCmsVersion()
  // Ziyaret analizi (panel → Analiz)
  useTrackPageViews()
  return (
    <ErrorBoundary>
    <Suspense fallback={<Loading />}>
      <Routes>
        {/* Tam ekran uygulama: site menüsü ve alt bilgisi olmadan */}
        <Route path="tuval" element={<Board />} />
        <Route path="yonetim/*" element={<Admin />} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="sinif/:grade" element={<GradePage />} />
          <Route path="sinif/:grade/:slug" element={<ThemePage />} />
          <Route path="etkinlik/:id" element={<ActivityPage />} />
          <Route path="manipulatifler" element={<ManipulativesIndex />} />
          <Route path="manipulatif/:tool" element={<ManipulativePage />} />
          <Route path="oyunlar" element={<GamesIndex />} />
          <Route path="oyun/:id" element={<GamePage />} />
          <Route path="rehber" element={<GuidesIndex />} />
          <Route path="rehber/:slug" element={<GuidePage />} />
          <Route path="carpim-tablosu" element={<TimesTable />} />
          <Route path="test" element={<TestsIndex />} />
          <Route path="test/:grade" element={<TestPage />} />
          <Route path="test/:grade/:slug" element={<TestPage />} />
          <Route path="yaklasim" element={<Approach />} />
          <Route path="online-ozel-ders" element={<OnlineLesson />} />
          <Route path="etkilesimler" element={<InteractionsIndex />} />
          <Route path="etkilesim/:id" element={<InteractionPage />} />
          <Route path="rapor" element={<ReportView />} />
          <Route path="lgs-deneme/:slug" element={<LgsExam />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
    </ErrorBoundary>
  )
}
