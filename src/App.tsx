import { Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { LiveProvider } from './lib/live'
import type { PageData } from './lib/types'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { YearRoute } from './pages/Year'

export function App({ data }: { data: PageData }) {
  return (
    <LiveProvider stats={data.stats} stars={data.stars}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path=":year" element={<Suspense fallback={<p className="loading">Loading…</p>}><YearRoute /></Suspense>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </LiveProvider>
  )
}
