import { useEffect, Suspense, lazy } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Zap, Shield, Truck, Star } from 'lucide-react'
import { useStore } from '@/store'
import { getProducts } from '@/data/api'
import ProductCard from '@/components/ui/ProductCard'

const HeroScene = lazy(() => import('@/components/3d/HeroScene'))

export default function HomePage() {
  const { products, setProducts, loading, setLoading } = useStore()

  useEffect(() => {
    setLoading(true)
    getProducts()
      .then(r => setProducts(r.data || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="bg-ink min-h-screen">

      {/* ══ HERO ══════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-100" />
        <div className="absolute inset-0" style={{ background:'radial-gradient(ellipse 75% 55% at 65% 48%, rgba(123,110,246,0.09) 0%, transparent 70%)' }} />

        {/* 3D canvas */}
        <div className="absolute right-0 top-0 bottom-0 w-full md:w-[58%] z-0 pointer-events-none">
          <Suspense fallback={null}><HeroScene /></Suspense>
        </div>

        <div className="relative z-10 page-wrap pt-28 md:pt-0">
          <div className="max-w-[520px]">
            <motion.p initial={{ opacity:0,y:14 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.15 }}
              className="stitle mb-5">THE NEXT-GEN STORE</motion.p>

            <div className="overflow-hidden mb-5">
              <motion.h1 initial={{ y:'105%' }} animate={{ y:0 }} transition={{ delay:0.25, duration:0.8, ease:[0.16,1,0.3,1] }}
                className="h1">
                SHOP THE <br/>
                <span className="text-accent">FUTURE</span>
              </motion.h1>
            </div>

            <motion.p initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.52 }}
              className="font-body text-paper/40 text-base leading-relaxed mb-9 max-w-md">
              Curated premium products — added by our team and available instantly. Explore, buy, track.
            </motion.p>

            <motion.div initial={{ opacity:0,y:14 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.68 }}
              className="flex flex-wrap gap-3">
              <Link to="/shop" className="btn-p flex items-center gap-2 group">
                BROWSE STORE <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/signup" className="btn-o">CREATE ACCOUNT</Link>
            </motion.div>

            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:1 }}
              className="flex gap-8 mt-12">
              {[['500+','Products'],['50K+','Customers'],['4.9★','Rating']].map(([v,l])=>(
                <div key={l}>
                  <div className="font-display font-bold text-xl text-paper">{v}</div>
                  <div className="font-mono text-[10px] text-paper/25 tracking-wider mt-0.5">{l}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:1.4 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <motion.div animate={{ y:[0,8,0] }} transition={{ repeat:Infinity, duration:2 }}
            className="w-px h-10 bg-gradient-to-b from-accent/50 to-transparent" />
          <span className="font-mono text-[9px] text-paper/20 tracking-[0.3em]">SCROLL</span>
        </motion.div>
      </section>

      {/* ══ FEATURES ══════════════════════════════════════════ */}
      <section className="py-20 border-t border-rim/30">
        <div className="page-wrap grid grid-cols-2 md:grid-cols-4 gap-5">
          {[[Zap,'Fast Delivery','Same-day in metros'],[Shield,'Secure Pay','Bank-grade encryption'],[Star,'Premium Only','Expert-curated picks'],[Truck,'Free Returns','30 days, no questions']].map(([Icon,l,d],i)=>(
            <motion.div key={l} initial={{ opacity:0,y:24 }} whileInView={{ opacity:1,y:0 }} viewport={{ once:true }} transition={{ delay:i*0.08 }}
              className="glass rounded-xl p-5 text-center hover:border-accent/20 transition-colors">
              <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center mx-auto mb-3"><Icon size={16} className="text-accent" /></div>
              <p className="font-display font-bold text-paper text-xs mb-1">{l}</p>
              <p className="font-body text-[11px] text-paper/28">{d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ══ PRODUCTS ══════════════════════════════════════════ */}
      <section className="py-20 border-t border-rim/30">
        <div className="page-wrap">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="stitle mb-2">HANDPICKED FOR YOU</p>
              <h2 className="h2">Featured Products</h2>
            </div>
            <Link to="/shop" className="btn-o hidden md:flex items-center gap-2 py-2.5 px-5 text-[11px]">
              ALL PRODUCTS <ArrowRight size={12} />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {[...Array(4)].map((_,i)=>(
                <div key={i} className="glass rounded-2xl h-72 animate-shimmer bg-gradient-to-r from-lift via-rim/30 to-lift bg-[length:200%_100%]" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-24 glass rounded-3xl">
              <p className="font-mono text-xs text-paper/25 tracking-wider mb-2">NO PRODUCTS YET</p>
              <p className="font-body text-sm text-paper/15">Admin will add products soon</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {products.slice(0, 8).map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          )}

          {products.length > 8 && (
            <div className="text-center mt-10">
              <Link to="/shop" className="btn-p inline-flex items-center gap-2">VIEW ALL {products.length} PRODUCTS <ArrowRight size={13} /></Link>
            </div>
          )}
        </div>
      </section>

      {/* ══ FOOTER ════════════════════════════════════════════ */}
      <footer className="border-t border-rim/30 py-10">
        <div className="page-wrap flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="font-display font-bold text-paper/50 tracking-[0.2em] text-sm">NX•S STORE</span>
          <p className="font-mono text-[10px] text-paper/18 tracking-wider">© 2024 NEXUS. ALL RIGHTS RESERVED.</p>
          <div className="flex gap-5">
            {[['HOME','/'],['STORE','/shop'],['CART','/cart'],['LOGIN','/login']].map(([l,p])=>(
              <Link key={p} to={p} className="font-mono text-[10px] text-paper/25 hover:text-paper tracking-wider transition-colors">{l}</Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}
