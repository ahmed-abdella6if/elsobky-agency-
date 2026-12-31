import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { StoreProvider } from './lib/store'
import Home from './pages/Home'
import Terms from './pages/Terms'

const Admin = lazy(() => import('./pages/admin/Admin'))

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <Suspense fallback={<p className="p-10 text-center">...</p>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/admin/*" element={<Admin />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </StoreProvider>
    </BrowserRouter>
  )
}
