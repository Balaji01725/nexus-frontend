import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { User, Mail, Lock, Eye, EyeOff, Zap } from 'lucide-react'
import { useStore } from '@/store'
import { register } from '@/data/api'
import toast from 'react-hot-toast'

export default function SignupPage() {
  const [name,  setName]  = useState('')
  const [email, setEmail] = useState('')
  const [pass,  setPass]  = useState('')
  const [conf,  setConf]  = useState('')
  const [show,  setShow]  = useState(false)
  const [busy,  setBusy]  = useState(false)
  const { setAuth } = useStore()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    if (!name || !email || !pass) { toast.error('Fill all fields'); return }
    if (pass.length < 6) { toast.error('Password must be at least 6 characters'); return }
    if (pass !== conf) { toast.error('Passwords do not match'); return }
    setBusy(true)
    try {
      const { data } = await register(name, email, pass)
      setAuth(data.user, data.token)
      toast.success(`Welcome to NEXUS, ${data.user.name}!`, { style:{background:'#131318',color:'#F0EEF8',border:'1px solid #10b98155'} })
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.email || 'Registration failed', {
        style:{background:'#131318',color:'#F0EEF8',border:'1px solid #F43F5E44'}
      })
    } finally { setBusy(false) }
  }

  const fields = [
    { label:'FULL NAME',  val:name,  set:setName,  type:'text',     icon:User,  ph:'Your Name',       ac:'name' },
    { label:'EMAIL',      val:email, set:setEmail, type:'email',    icon:Mail,  ph:'you@email.com',   ac:'email' },
    { label:'PASSWORD',   val:pass,  set:setPass,  type:show?'text':'password', icon:Lock, ph:'Min 6 characters', ac:'new-password', showToggle:true },
    { label:'CONFIRM',    val:conf,  set:setConf,  type:show?'text':'password', icon:Lock, ph:'Repeat password',  ac:'new-password' },
  ]

  return (
    <div className="min-h-screen bg-ink flex items-center justify-center px-5 relative overflow-hidden py-20">
      <div className="absolute inset-0 grid-bg opacity-60" />
      <div className="absolute inset-0" style={{background:'radial-gradient(ellipse 55% 65% at 50% 50%,rgba(123,110,246,0.07) 0%,transparent 70%)'}} />

      <motion.div initial={{opacity:0,y:28,scale:0.96}} animate={{opacity:1,y:0,scale:1}}
        transition={{duration:0.65,ease:[0.16,1,0.3,1]}}
        className="relative z-10 w-full max-w-[420px]">

        <div className="text-center mb-9">
          <Link to="/" className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-accent/10 border border-accent/22 mb-5">
            <span className="font-display font-bold text-accent text-lg">N</span>
          </Link>
          <h1 className="font-display font-bold text-xl text-paper tracking-widest">CREATE ACCOUNT</h1>
          <p className="font-mono text-[10px] text-paper/28 mt-1.5 tracking-wider">JOIN THE NEXUS STORE</p>
        </div>

        <div className="glass-dark rounded-3xl p-7">
          <form onSubmit={submit} className="space-y-4">
            {fields.map(f => (
              <div key={f.label}>
                <label className="block font-mono text-[9px] text-paper/35 tracking-wider mb-2">{f.label}</label>
                <div className="relative">
                  <f.icon size={13} className="absolute left-4 top-1/2 -translate-y-1/2 text-paper/22" />
                  <input type={f.type} value={f.val} onChange={e=>f.set(e.target.value)}
                    placeholder={f.ph} className="inp pl-10 pr-10" autoComplete={f.ac} />
                  {f.showToggle && (
                    <button type="button" onClick={()=>setShow(v=>!v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-paper/22 hover:text-paper transition-colors">
                      {show ? <EyeOff size={13}/> : <Eye size={13}/>}
                    </button>
                  )}
                </div>
              </div>
            ))}

            <motion.button type="submit" disabled={busy} whileTap={{scale:0.97}}
              className="btn-p w-full flex items-center justify-center gap-2 mt-1">
              {busy ? <div className="w-4 h-4 border-2 border-white/25 border-t-white rounded-full animate-spin"/> : <><Zap size={13}/> CREATE ACCOUNT</>}
            </motion.button>
          </form>

          <p className="text-center font-mono text-[10px] text-paper/28 mt-5">
            HAVE AN ACCOUNT?{' '}
            <Link to="/login" className="text-accent hover:text-violet transition-colors tracking-wider">SIGN IN</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
