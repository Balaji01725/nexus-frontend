import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, Trash2, MapPin, Clock, Package, CheckCircle, ArrowRight, User, Phone, Home } from 'lucide-react'
import { useStore } from '@/store'
import toast from 'react-hot-toast'

/* ─── Live Delivery Map ────────────────────────────────────── */
const ROUTE = [
  {x:60,  y:220}, {x:95,  y:195}, {x:130, y:172},
  {x:165, y:155}, {x:200, y:142}, {x:238, y:133},
  {x:272, y:127}, {x:305, y:124}, {x:330, y:122},
]

function DeliveryMap({ progress, etaMin }) {
  const idx   = Math.min(Math.floor(progress * (ROUTE.length - 1)), ROUTE.length - 2)
  const frac  = progress * (ROUTE.length - 1) - idx
  const curr  = ROUTE[idx], next = ROUTE[idx + 1]
  const ax    = curr.x + (next.x - curr.x) * frac
  const ay    = curr.y + (next.y - curr.y) * frac

  return (
    <div className="relative rounded-2xl overflow-hidden border border-rim/50" style={{ background: '#080810' }}>
      <svg viewBox="0 0 400 280" className="w-full">
        <defs>
          <pattern id="mg" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(123,110,246,0.07)" strokeWidth="1"/>
          </pattern>
          <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>

        {/* Grid */}
        <rect width="400" height="280" fill="url(#mg)" />

        {/* Roads */}
        <line x1="0" y1="140" x2="400" y2="140" stroke="rgba(255,255,255,0.055)" strokeWidth="14"/>
        <line x1="200" y1="0" x2="200" y2="280" stroke="rgba(255,255,255,0.04)" strokeWidth="9"/>
        <line x1="100" y1="0" x2="100" y2="280" stroke="rgba(255,255,255,0.03)" strokeWidth="5"/>
        <line x1="300" y1="0" x2="300" y2="280" stroke="rgba(255,255,255,0.03)" strokeWidth="5"/>
        <line x1="0" y1="200" x2="400" y2="200" stroke="rgba(255,255,255,0.025)" strokeWidth="5"/>
        {/* Dashes */}
        <line x1="0" y1="140" x2="400" y2="140" stroke="rgba(123,110,246,0.18)" strokeWidth="1" strokeDasharray="10 8"/>

        {/* Buildings */}
        {[[18,18,55,75],[155,18,65,85],[280,18,75,95],[18,158,50,58],[280,158,65,65],[318,55,55,58],[60,168,55,45]].map(([x,y,w,h],i)=>(
          <rect key={i} x={x} y={y} width={w} height={h} rx="3"
            fill={`rgba(${i%2?'123,110,246':'167,139,250'},0.06)`}
            stroke="rgba(123,110,246,0.1)" strokeWidth="1"/>
        ))}

        {/* Completed route */}
        <polyline points={ROUTE.slice(0, idx+1).map(p=>`${p.x},${p.y}`).join(' ')+` ${ax},${ay}`}
          fill="none" stroke="#7B6EF6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" filter="url(#glow)"/>

        {/* Remaining route */}
        <polyline points={[{x:ax,y:ay},...ROUTE.slice(idx+1)].map(p=>`${p.x},${p.y}`).join(' ')}
          fill="none" stroke="rgba(123,110,246,0.2)" strokeWidth="2" strokeDasharray="7 5" strokeLinecap="round"/>

        {/* Store marker */}
        <circle cx={ROUTE[0].x} cy={ROUTE[0].y} r="7" fill="#10b981"/>
        <circle cx={ROUTE[0].x} cy={ROUTE[0].y} r="11" fill="none" stroke="#10b981" strokeWidth="1.5" opacity="0.5"/>
        <text x={ROUTE[0].x} y={ROUTE[0].y+22} textAnchor="middle" fill="#10b981" fontSize="8" fontFamily="monospace">STORE</text>

        {/* Destination pulse */}
        <circle cx={ROUTE[ROUTE.length-1].x} cy={ROUTE[ROUTE.length-1].y} r="7" fill="#F43F5E"/>
        <circle cx={ROUTE[ROUTE.length-1].x} cy={ROUTE[ROUTE.length-1].y} r="14" fill="none" stroke="#F43F5E" strokeWidth="1.5" opacity="0.5">
          <animate attributeName="r" from="7" to="20" dur="2s" repeatCount="indefinite"/>
          <animate attributeName="opacity" from="0.5" to="0" dur="2s" repeatCount="indefinite"/>
        </circle>
        <text x={ROUTE[ROUTE.length-1].x} y={ROUTE[ROUTE.length-1].y+22} textAnchor="middle" fill="#F43F5E" fontSize="8" fontFamily="monospace">YOU</text>

        {/* Delivery vehicle */}
        <motion.g animate={{ x: ax - 10, y: ay - 10 }} transition={{ duration: 0.4, ease: 'linear' }}>
          <circle cx="10" cy="10" r="13" fill="rgba(123,110,246,0.22)"/>
          {/* Truck body */}
          <rect x="1" y="5" width="18" height="11" rx="3" fill="#7B6EF6"/>
          <rect x="12" y="3" width="8" height="8" rx="2" fill="#a78bfa"/>
          <circle cx="4"  cy="16" r="2.2" fill="#0c0c10"/>
          <circle cx="16" cy="16" r="2.2" fill="#0c0c10"/>
          <circle cx="19.5" cy="8.5" r="1.5" fill="#F59E0B"/>
        </motion.g>
      </svg>

      {/* ETA badge */}
      <div className="absolute bottom-3 left-3 glass rounded-xl px-3 py-2 border border-accent/25">
        <p className="font-mono text-[9px] text-paper/40">ETA</p>
        <p className="font-mono text-sm font-bold text-accent">{etaMin > 0 ? `~${etaMin} min` : 'Arrived!'}</p>
      </div>

      {/* Live badge */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-black/50 rounded-lg px-2.5 py-1.5 border border-white/10">
        <div className="w-1.5 h-1.5 rounded-full bg-mint animate-pulse2"/>
        <span className="font-mono text-[9px] text-paper/60">LIVE</span>
      </div>
    </div>
  )
}

/* ─── Cart Page ────────────────────────────────────────────── */
export default function CartPage() {
  const { cart, removeFromCart, updateQty, cartTotal, clearCart, user, isLoggedIn } = useStore()
  const navigate = useNavigate()
  const [step, setStep] = useState('cart')   // 'cart' | 'details' | 'tracking'
  const [form, setForm] = useState({ name: user?.name || '', phone: '', address: '', city: '', pin: '' })
  const [placing, setPlacing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [etaMin, setEtaMin] = useState(45)
  const timerRef = useRef()
  const total = cartTotal()

  useEffect(() => () => clearInterval(timerRef.current), [])

  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const placeOrder = async () => {
    if (!form.name || !form.phone || !form.address || !form.city || !form.pin) {
      toast.error('Please fill all fields'); return
    }
    setPlacing(true)
    await new Promise(r => setTimeout(r, 1400))
    setPlacing(false)
    clearCart()
    setStep('tracking')
    setProgress(0.08)
    setEtaMin(45)
    timerRef.current = setInterval(() => {
      setProgress(p => {
        if (p >= 1) { clearInterval(timerRef.current); setEtaMin(0); return 1 }
        const np = p + 0.004
        setEtaMin(Math.max(0, Math.round((1 - np) * 45)))
        return np
      })
    }, 300)
    toast.success('Order placed! Tracking live 🚚', { style:{background:'#131318',color:'#F0EEF8',border:'1px solid #10b98155'} })
  }

  /* ── CART STEP ──────────────────────────────── */
  if (step === 'cart') return (
    <div className="min-h-screen bg-ink pt-24 pb-20">
      <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none"/>
      <div className="page-wrap relative z-10 max-w-3xl">
        <motion.div initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} className="mb-8">
          <p className="stitle mb-2">YOUR SELECTION</p>
          <h1 className="h2 flex items-center gap-3">
            Cart
            <span className="chip text-base">{cart.length}</span>
          </h1>
        </motion.div>

        {cart.length === 0 ? (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="text-center py-32 glass rounded-3xl">
            <ShoppingCart size={36} className="text-paper/15 mx-auto mb-4"/>
            <p className="font-mono text-xs text-paper/25 tracking-wider mb-6">YOUR CART IS EMPTY</p>
            <Link to="/shop" className="btn-p inline-flex items-center gap-2">BROWSE STORE <ArrowRight size={13}/></Link>
          </motion.div>
        ) : (
          <>
            <div className="space-y-3 mb-8">
              <AnimatePresence>
                {cart.map((item, i) => (
                  <motion.div key={item.id} layout initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} exit={{opacity:0,x:20}}
                    transition={{delay:i*0.04}}
                    className="glass rounded-2xl p-5 flex items-center gap-5">
                    {/* Color swatch */}
                    <div className="w-14 h-14 rounded-xl flex-shrink-0 flex items-center justify-center"
                      style={{background:`${item.color||'#7B6EF6'}18`,border:`1px solid ${item.color||'#7B6EF6'}33`}}>
                      <div className="w-7 h-7 rounded-lg" style={{background:item.color||'#7B6EF6',boxShadow:`0 0 14px ${item.color||'#7B6EF6'}`}}/>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold text-paper text-sm truncate">{item.title}</p>
                      <p className="font-mono text-[11px] text-accent mt-0.5">₹{Number(item.price).toLocaleString('en-IN')}</p>
                    </div>
                    {/* Qty */}
                    <div className="flex items-center gap-2">
                      <button onClick={()=>updateQty(item.id,item.qty-1)}
                        className="w-7 h-7 rounded-lg bg-lift border border-rim flex items-center justify-center text-paper hover:border-accent/40 transition-colors font-mono text-sm">−</button>
                      <span className="font-mono text-sm text-paper w-5 text-center">{item.qty}</span>
                      <button onClick={()=>updateQty(item.id,item.qty+1)}
                        className="w-7 h-7 rounded-lg bg-lift border border-rim flex items-center justify-center text-paper hover:border-accent/40 transition-colors font-mono text-sm">+</button>
                    </div>
                    <p className="font-mono text-sm font-bold text-paper w-20 text-right">
                      ₹{(Number(item.price)*item.qty).toLocaleString('en-IN')}
                    </p>
                    <button onClick={()=>removeFromCart(item.id)} className="text-paper/20 hover:text-rose transition-colors ml-1">
                      <Trash2 size={15}/>
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Summary */}
            <div className="glass-dark rounded-2xl p-6">
              <div className="flex justify-between items-center mb-4">
                <span className="font-mono text-xs text-paper/40 tracking-wider">TOTAL</span>
                <span className="font-display font-bold text-2xl text-paper">₹{total.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center mb-5 text-xs font-mono text-paper/30">
                <span>Free delivery on all orders</span>
                <span className="text-mint">✓ Free</span>
              </div>
              {isLoggedIn() ? (
                <button onClick={()=>setStep('details')} className="btn-p w-full flex items-center justify-center gap-2">
                  PROCEED TO CHECKOUT <ArrowRight size={13}/>
                </button>
              ) : (
                <div className="space-y-3">
                  <p className="font-mono text-[10px] text-paper/35 text-center tracking-wider">LOGIN TO PLACE ORDER</p>
                  <div className="flex gap-3">
                    <Link to="/login"  className="btn-o flex-1 text-center text-[11px] py-3">LOGIN</Link>
                    <Link to="/signup" className="btn-p flex-1 text-center text-[11px] py-3">SIGNUP</Link>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )

  /* ── DETAILS STEP ───────────────────────────── */
  if (step === 'details') return (
    <div className="min-h-screen bg-ink pt-24 pb-20">
      <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none"/>
      <div className="page-wrap relative z-10 max-w-3xl">
        <motion.div initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} className="mb-8">
          <button onClick={()=>setStep('cart')} className="font-mono text-[10px] text-paper/30 hover:text-paper tracking-wider mb-4 flex items-center gap-1.5">← BACK TO CART</button>
          <p className="stitle mb-2">DELIVERY DETAILS</p>
          <h1 className="h2">Your Information</h1>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Form */}
          <motion.div initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} className="glass-dark rounded-2xl p-6 space-y-4">
            {[
              {k:'name',    label:'FULL NAME',    icon:User,    type:'text',  ph:'Your full name' },
              {k:'phone',   label:'PHONE NUMBER', icon:Phone,   type:'tel',   ph:'+91 99999 99999' },
              {k:'address', label:'ADDRESS',      icon:Home,    type:'text',  ph:'Street, Area' },
              {k:'city',    label:'CITY',         icon:MapPin,  type:'text',  ph:'e.g. Chennai' },
              {k:'pin',     label:'PIN CODE',     icon:Package, type:'text',  ph:'600001' },
            ].map(f=>(
              <div key={f.k}>
                <label className="block font-mono text-[9px] text-paper/35 tracking-wider mb-2">{f.label}</label>
                <div className="relative">
                  <f.icon size={13} className="absolute left-4 top-1/2 -translate-y-1/2 text-paper/22"/>
                  <input type={f.type} value={form[f.k]} onChange={e=>setF(f.k,e.target.value)}
                    placeholder={f.ph} className="inp pl-10"/>
                </div>
              </div>
            ))}
          </motion.div>

          {/* Order summary */}
          <motion.div initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} className="space-y-4">
            <div className="glass rounded-2xl p-5">
              <p className="font-mono text-[10px] text-paper/35 tracking-wider mb-4">ORDER SUMMARY</p>
              {cart.map(item=>(
                <div key={item.id} className="flex justify-between text-sm py-2 border-b border-rim/30 last:border-0">
                  <span className="font-body text-paper/60 truncate mr-2">{item.title} ×{item.qty}</span>
                  <span className="font-mono text-paper flex-shrink-0">₹{(Number(item.price)*item.qty).toLocaleString('en-IN')}</span>
                </div>
              ))}
              <div className="flex justify-between pt-3 mt-1">
                <span className="font-mono text-xs text-paper/40">TOTAL</span>
                <span className="font-display font-bold text-lg text-paper">₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <motion.button onClick={placeOrder} disabled={placing} whileTap={{scale:0.97}}
              className="btn-p w-full flex items-center justify-center gap-2">
              {placing
                ? <div className="w-4 h-4 border-2 border-white/25 border-t-white rounded-full animate-spin"/>
                : <><Package size={14}/> PLACE ORDER</>}
            </motion.button>
          </motion.div>
        </div>
      </div>
    </div>
  )

  /* ── TRACKING STEP ──────────────────────────── */
  return (
    <div className="min-h-screen bg-ink pt-24 pb-20">
      <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none"/>
      <div className="page-wrap relative z-10 max-w-3xl">
        <motion.div initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} className="mb-8">
          <p className="stitle mb-2">LIVE DELIVERY</p>
          <h1 className="h2">Track Your Order</h1>
          <p className="font-mono text-[10px] text-paper/30 mt-2">Delivering to: {form.address}, {form.city} — {form.name}</p>
        </motion.div>

        {/* Live map */}
        <motion.div initial={{opacity:0,scale:0.97}} animate={{opacity:1,scale:1}} className="mb-6">
          <DeliveryMap progress={progress} etaMin={etaMin}/>
        </motion.div>

        {/* Status steps */}
        <div className="glass rounded-2xl p-6 mb-6">
          <p className="font-mono text-[10px] text-paper/35 tracking-wider mb-5">DELIVERY STATUS</p>
          {[
            { icon:Package,      label:'Order Placed',      done: progress >= 0.05 },
            { icon:Package,      label:'Being Packed',      done: progress >= 0.25 },
            { icon:ArrowRight,   label:'Out for Delivery',  done: progress >= 0.45 },
            { icon:CheckCircle,  label:'Delivered',         done: progress >= 1.0  },
          ].map((s,i)=>{
            const Icon=s.icon
            const active = !s.done && (
              (i===0 && progress<0.25) || (i===1 && progress>=0.05&&progress<0.45) ||
              (i===2 && progress>=0.25&&progress<1) || (i===3 && progress>=0.45&&progress<1)
            )
            return (
              <div key={i} className="flex items-center gap-4 py-3 border-b border-rim/30 last:border-0">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 flex-shrink-0 transition-all duration-500
                  ${s.done ? 'bg-mint/20 border-mint' : active ? 'bg-accent/20 border-accent animate-pulse2' : 'bg-lift border-rim'}`}>
                  <Icon size={14} className={s.done?'text-mint':active?'text-accent':'text-paper/20'}/>
                </div>
                <span className={`font-mono text-xs tracking-wider ${s.done?'text-mint':active?'text-accent':'text-paper/25'}`}>
                  {s.label}
                </span>
                {active && (
                  <div className="flex-1 h-1 bg-rim rounded-full overflow-hidden">
                    <motion.div className="h-full bg-accent rounded-full" initial={{width:0}}
                      animate={{width:`${((progress-(i*0.2))/0.2)*100}%`}}/>
                  </div>
                )}
                {s.done && <span className="ml-auto font-mono text-[10px] text-mint">✓</span>}
              </div>
            )
          })}
        </div>

        {/* ETA card */}
        <div className="glass rounded-2xl p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
              <Clock size={16} className="text-accent"/>
            </div>
            <div>
              <p className="font-mono text-[10px] text-paper/35 tracking-wider">ESTIMATED ARRIVAL</p>
              <p className="font-display font-bold text-paper">{etaMin > 0 ? `~${etaMin} minutes` : '🎉 Delivered!'}</p>
            </div>
          </div>
          {progress >= 1 && (
            <Link to="/shop" className="btn-p text-[11px] py-2.5 px-5">SHOP AGAIN</Link>
          )}
        </div>
      </div>
    </div>
  )
}
