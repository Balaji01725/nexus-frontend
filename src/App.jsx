import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navbar    from '@/components/layout/Navbar'
import HomePage  from '@/pages/HomePage'
import ShopPage  from '@/pages/ShopPage'
import CartPage  from '@/pages/CartPage'
import LoginPage from '@/pages/LoginPage'
import SignupPage from '@/pages/SignupPage'
import AdminPage from '@/pages/AdminPage'

function NoiseLayer() { return <div className="noise-layer" aria-hidden /> }

export default function App() {
  return (
    <BrowserRouter>
      <NoiseLayer />
      <Navbar />
      <Routes>
        <Route path="/"       element={<HomePage />} />
        <Route path="/shop"   element={<ShopPage />} />
        <Route path="/cart"   element={<CartPage />} />
        <Route path="/login"  element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/admin"  element={<AdminPage />} />
        <Route path="/admin/*" element={<AdminPage />} />
        <Route path="*"       element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#131318',
            color: '#F0EEF8',
            border: '1px solid #222230',
            fontFamily: '"DM Sans", sans-serif',
            fontSize: '13px',
          },
        }}
      />
    </BrowserRouter>
  )
}
