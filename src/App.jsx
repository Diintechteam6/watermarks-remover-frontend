import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import AOS from 'aos'
import 'aos/dist/aos.css'
import Home from './pages/Home.jsx'
import Studio from './pages/Studio.jsx'
import NotFound from './pages/NotFound.jsx'

function ScrollManager() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(null, '', pathname)
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    AOS.refresh()
  }, [pathname])
  return null
}

export default function App() {
  useEffect(() => {
    AOS.init({
      duration: 650,
      easing: 'ease-out-cubic',
      once: true,
      offset: 40,
    })
  }, [])

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <ScrollManager />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/studio" element={<Studio />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  )
}
