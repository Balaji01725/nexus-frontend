import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, Zap } from 'lucide-react'
import { useStore } from '@/store'
import { login } from '@/data/api'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [pass,  setPass]  = useState('')
  const [show,  setShow]  = useState(false)
  const [busy,  setBusy]  = useState(false)
  const { setAuth } = useStore()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    if (!email || !pass) { toast.error('Fill all fields'); return }
    setBusy(true)
    try {
      const { data } = await login(email, pass)
      setAuth(data.user, data.token)
      toast.success(`Welcome back, ${data.user.name}!`, { style:{background:'#131318',color:'#F0EEF8',border:'1px solid #222230'} })
      navigate(data.user.role === 'ADMIN' ? '/admin' : '/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password', { style:{background:'#131318',color:'#F0EEF8',border:'1px solid #F43F5E44'} })
    } finally { setBusy(false) }
  }

  return (
    <div className="min-h-screen bg-ink flex items-center justify-center px-5 relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-60" />
      <div className="absolute inset-0" style={{background:'radial-gradient(ellipse 55% 65% at 50% 50%,rgba(123,110,246,0.07) 0%,transparent 70%)'}} />

      <motion.div initial={{opacity:0,y:28,scale:0.96}} animate={{opacity:1,y:0,scale:1}}
        transition={{duration:0.65,ease:[0.16,1,0.3,1]}}
        className="relative z-10 w-full max-w-[400px]">

        <div className="text-center mb-9">
          <Link to="/" className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-accent/10 border border-accent/22 mb-5 animate-pulse2">
            <span className="font-display font-bold text-accent text-lg">N</span>
          </Link>
          <h1 className="font-display font-bold text-xl text-paper tracking-widest">SIGN IN</h1>
          <p className="font-mono text-[10px] text-paper/28 mt-1.5 tracking-wider">ACCESS YOUR NEXUS ACCOUNT</p>
        </div>

        <div className="glass-dark rounded-3xl p-7">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block font-mono text-[9px] text-paper/35 tracking-wider mb-2">EMAIL</label>
              <div className="relative">
                <Mail size={13} className="absolute left-4 top-1/2 -translate-y-1/2 text-paper/22" />
                <input type="email" value={email} onChange={e=>setEmail(e.target.value)}
                  placeholder="you@email.com" className="inp pl-10" autoComplete="email" />
              </div>
            </div>
            <div>
              <label className="block font-mono text-[9px] text-paper/35 tracking-wider mb-2">PASSWORD</label>
              <div className="relative">
                <Lock size={13} className="absolute left-4 top-1/2 -translate-y-1/2 text-paper/22" />
                <input type={show?'text':'password'} value={pass} onChange={e=>setPass(e.target.value)}
                  placeholder="••••••••" className="inp pl-10 pr-10" autoComplete="current-password" />
                <button type="button" onClick={()=>setShow(v=>!v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-paper/22 hover:text-paper transition-colors">
                  {show ? <EyeOff size={13}/> : <Eye size={13}/>}
                </button>
              </div>
            </div>
            <motion.button type="submit" disabled={busy} whileTap={{scale:0.97}}
              className="btn-p w-full flex items-center justify-center gap-2 mt-1">
              {busy ? <div className="w-4 h-4 border-2 border-white/25 border-t-white rounded-full animate-spin"/> : <><Zap size={13}/> SIGN IN</>}
            </motion.button>
          </form>

          <p className="text-center font-mono text-[10px] text-paper/28 mt-5">
            NO ACCOUNT?{' '}
            <Link to="/signup" className="text-accent hover:text-violet transition-colors tracking-wider">CREATE ONE</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
