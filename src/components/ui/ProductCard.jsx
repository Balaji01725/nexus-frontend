import { useState } from 'react'
import { motion } from 'framer-motion'
import { ShoppingCart, ExternalLink, Check } from 'lucide-react'
import { useStore } from '@/store'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const PALETTE = ['#7B6EF6','#F59E0B','#10b981','#F43F5E','#06b6d4','#a78bfa','#ec4899']

export default function ProductCard({ product, index = 0 }) {
  const [hover, setHover] = useState(false)
  const [added, setAdded] = useState(false)
  const { addToCart, isLoggedIn } = useStore()
  const navigate = useNavigate()

  const color = PALETTE[Number(product.id?.slice(-2) || 0) % PALETTE.length]
  const price = Number(product.price)

  const handleCart = (e) => {
    e.stopPropagation()
    if (!isLoggedIn()) {
      toast('Please log in to add items to cart', { icon: '🔐', style: { background:'#131318',color:'#F0EEF8',border:'1px solid #7B6EF644' } })
      navigate('/login')
      return
    }
    addToCart({ ...product, color })
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
    toast.success('Added to cart!', {
      icon: '🛒',
      style: { background:'#131318', color:'#F0EEF8', border:`1px solid ${color}44` },
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 44 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="card group flex flex-col"
    >
      {/* Color bar */}
      <div className="h-[2px]" style={{ background: `linear-gradient(90deg,transparent,${color},transparent)` }} />

      {/* Visual */}
      <div className="relative h-48 overflow-hidden flex items-center justify-center"
        style={{ background: `radial-gradient(ellipse at 50% 60%, ${color}1A 0%, #0c0c10 68%)` }}>
        {/* Glow */}
        <motion.div animate={{ scale: hover ? 1.4 : 1, opacity: hover ? 0.55 : 0.18 }}
          transition={{ duration: 0.55 }}
          className="absolute rounded-full w-28 h-28"
          style={{ background: color, filter: 'blur(38px)' }} />

        {/* 3-D rotating gem */}
        <motion.div
          animate={{ rotateY: hover ? 180 : 0, rotateX: hover ? 12 : 0 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformStyle: 'preserve-3d', width: 88, height: 88 }}
          className="relative"
        >
          {/* Front */}
          <div className="absolute inset-0 rounded-2xl flex items-center justify-center"
            style={{ backfaceVisibility:'hidden', background:`linear-gradient(135deg,${color}28,${color}60)`, border:`1.5px solid ${color}55`, boxShadow:`0 0 32px ${color}33,inset 0 1px 0 ${color}55` }}>
            <div className="w-9 h-9 rounded-xl" style={{ background:color, boxShadow:`0 0 18px ${color}` }} />
          </div>
          {/* Back */}
          <div className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center gap-1"
            style={{ backfaceVisibility:'hidden', transform:'rotateY(180deg)', background:`linear-gradient(135deg,${color}55,${color}99)`, border:`1.5px solid ${color}88` }}>
            <ExternalLink size={16} color="white" style={{ opacity:0.8 }} />
            <span className="font-mono text-[9px] text-white/70 tracking-widest">DETAILS</span>
          </div>
        </motion.div>

        {/* Orbit dots */}
        <motion.div animate={{ rotate: hover ? 360 : 0 }} transition={{ duration: 3.5, repeat: hover ? Infinity : 0, ease:'linear' }}
          className="absolute inset-0 pointer-events-none">
          {[0,72,144,216,288].map((deg, i) => (
            <div key={i} className="absolute top-1/2 left-1/2 w-1.5 h-1.5 rounded-full"
              style={{ transform:`rotate(${deg}deg) translateX(48px) translate(-50%,-50%)`, background:color, opacity:0.4+i*0.08, boxShadow:`0 0 5px ${color}` }} />
          ))}
        </motion.div>

        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-[0.06]"
          style={{ backgroundImage:`linear-gradient(${color}55 1px,transparent 1px),linear-gradient(90deg,${color}55 1px,transparent 1px)`, backgroundSize:'22px 22px' }} />
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5">
        <h3 className="font-display font-bold text-paper text-[13px] leading-snug line-clamp-2 mb-1 flex-1">
          {product.title}
        </h3>
        {product.description && (
          <p className="font-body text-[12px] text-paper/30 line-clamp-2 mb-3 leading-relaxed">
            {product.description}
          </p>
        )}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-rim/40">
          <div>
            <span className="font-mono text-sm font-bold" style={{ color }}>
              ₹{price.toLocaleString('en-IN')}
            </span>
            {product.browsingLink && (
              <a href={product.browsingLink} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}
                className="ml-3 inline-flex items-center gap-1 font-mono text-[10px] text-paper/25 hover:text-accent transition-colors">
                <ExternalLink size={9} /> VIEW
              </a>
            )}
          </div>

          <motion.button onClick={handleCart} whileTap={{ scale: 0.88 }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl font-mono text-[10px] tracking-wider transition-all duration-300"
            style={{
              background: added ? '#10b98122' : hover ? color : `${color}18`,
              border: `1px solid ${added ? '#10b98155' : color}55`,
              color: added ? '#10b981' : hover ? 'white' : color,
              boxShadow: hover && !added ? `0 0 18px ${color}44` : 'none',
            }}>
            {added ? <><Check size={11} /> ADDED</> : <><ShoppingCart size={11} /> ADD</>}
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}
