import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './App'
import snapshot from './data/stats.json'
import type { PageData } from './lib/types'
import { seedYear } from './lib/years'
import './styles/site.css'

const root = document.getElementById('root')!
const raw = document.getElementById('page-data')?.textContent ?? ''
const app = (data: PageData) => (
  <StrictMode>
    <BrowserRouter>
      <App data={data} />
    </BrowserRouter>
  </StrictMode>
)

if (raw.startsWith('{')) {
  // A prerendered page (npm run build): pick up where the HTML left off
  const data: PageData = JSON.parse(raw)
  if (data.year) seedYear(data.year)
  hydrateRoot(root, app(data))
} else {
  // `npm run dev`: nothing prerendered, render from the committed snapshot
  createRoot(root).render(app({ stats: snapshot, stars: 18 }))
}
