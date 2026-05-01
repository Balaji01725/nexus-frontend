import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingCart, Menu, X, LogOut, Shield, User } from 'lucide-react'
import { useStore } from '@/store'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { cartCount, user, logout, isAdmin, isLoggedIn } = useStore()
  const count = cartCount()

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', h)
    return () => window.removeEventListener('scroll', h)
  }, [])

  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  const handleLogout = () => { logout(); navigate('/') }

  const links = [
    { label: 'HOME',  path: '/' },
    { label: 'STORE', path: '/shop' },
  ]

  return (
    <motion.nav
      initial={{ y: -80 }} animate={{ y: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-600 ${scrolled ? 'bg-ink/85 backdrop-blur-2xl border-b border-white/[0.05]' : 'bg-transparent'}`}
    >
      <div className="page-wrap h-[68px] flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="font-display font-bold text-lg text-paper tracking-[0.2em] hover:text-accent transition-colors">
          NX<span className="text-accent">•</span>S
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-10">
          {links.map(l => (
            <Link key={l.path} to={l.path}
              className={`font-mono text-[11px] tracking-[0.22em] transition-colors duration-200 relative group
                ${location.pathname === l.path ? 'text-accent' : 'text-paper/35 hover:text-paper'}`}>
              {l.label}
              {location.pathname === l.path && (
                <motion.span layoutId="nav-active" className="absolute -bottom-1 left-0 right-0 h-px bg-accent" />
              )}
            </Link>
          ))}
          {isAdmin() && (
            <Link to="/admin"
              className={`font-mono text-[11px] tracking-[0.22em] flex items-center gap-1.5 transition-colors
                ${location.pathname.startsWith('/admin') ? 'text-amber' : 'text-amber/50 hover:text-amber'}`}>
              <Shield size={11} /> ADMIN
            </Link>
          )}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-4">
          {/* Cart button → /cart page */}
          <Link to="/cart" className="relative group">
            <div className={`p-2 rounded-xl transition-all duration-300 ${location.pathname === '/cart' ? 'bg-accent/15 text-accent' : 'text-paper/35 hover:text-paper hover:bg-white/5'}`}>
              <ShoppingCart size={18} />
            </div>
            <AnimatePresence>
              {count > 0 && (
                <motion.span key={count} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-accent rounded-full flex items-center justify-center font-mono text-[10px] text-white font-bold shadow-[0_0_12px_rgba(123,110,246,0.7)]">
                  {count > 9 ? '9+' : count}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          {/* Auth */}
          {isLoggedIn() ? (
            <div className="hidden md:flex items-center gap-3">
              <Link to="/profile" className="flex items-center gap-2 text-paper/40 hover:text-paper transition-colors">
                <div className="w-7 h-7 rounded-full bg-accent/15 border border-accent/25 flex items-center justify-center">
                  <span className="font-mono text-[10px] text-accent font-bold">
                    {user?.name?.[0]?.toUpperCase()}
                  </span>
                </div>
                <span className="font-mono text-[10px] tracking-wider text-paper/40">{user?.name?.split(' ')[0]}</span>
              </Link>
              <button onClick={handleLogout} className="text-paper/25 hover:text-rose transition-colors p-1">
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Link to="/login"    className="font-mono text-[11px] tracking-wider text-paper/35 hover:text-paper transition-colors">LOGIN</Link>
              <span className="text-rim">|</span>
              <Link to="/signup"   className="font-mono text-[11px] tracking-wider text-accent hover:text-violet transition-colors">SIGNUP</Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button onClick={() => setMobileOpen(v => !v)} className="md:hidden text-paper/40 hover:text-paper p-1">
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-ink/98 backdrop-blur-3xl border-t border-rim/40 px-5 py-6 space-y-1">
            {links.map(l => (
              <Link key={l.path} to={l.path}
                className="flex items-center h-11 font-mono text-sm tracking-[0.2em] text-paper/60 hover:text-paper border-b border-rim/30 last:border-0">
                {l.label}
              </Link>
            ))}
            {isAdmin() && (
              <Link to="/admin" className="flex items-center h-11 font-mono text-sm tracking-[0.2em] text-amber/60 hover:text-amber border-b border-rim/30">
                ADMIN PANEL
              </Link>
            )}
            {isLoggedIn() ? (
              <button onClick={handleLogout} className="flex items-center gap-2 h-11 font-mono text-sm tracking-[0.2em] text-rose/60 hover:text-rose w-full">
                <LogOut size={14} /> LOGOUT
              </button>
            ) : (
              <div className="flex gap-4 pt-2">
                <Link to="/login"  className="font-mono text-sm tracking-wider text-paper/40 hover:text-paper">LOGIN</Link>
                <Link to="/signup" className="font-mono text-sm tracking-wider text-accent hover:text-violet">SIGNUP</Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}
