import { useEffect, useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Search, X, SlidersHorizontal } from 'lucide-react'
import { useStore } from '@/store'
import { getProducts } from '@/data/api'
import ProductCard from '@/components/ui/ProductCard'

export default function ShopPage() {
  const { products, setProducts, loading, setLoading } = useStore()
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')
  const [max, setMax] = useState(500000)

  useEffect(() => {
    setLoading(true)
    getProducts()
      .then(r => setProducts(r.data || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [])

  const list = useMemo(() => {
    let l = [...products]
    if (search) l = l.filter(p => p.title?.toLowerCase().includes(search.toLowerCase()) || p.description?.toLowerCase().includes(search.toLowerCase()))
    l = l.filter(p => Number(p.price) <= max)
    if (sort === 'asc')  l.sort((a,b) => Number(a.price) - Number(b.price))
    if (sort === 'desc') l.sort((a,b) => Number(b.price) - Number(a.price))
    return l
  }, [products, search, sort, max])

  return (
    <div className="min-h-screen bg-ink pt-24 pb-20">
      <div className="absolute inset-0 grid-bg opacity-50 pointer-events-none" />
      <div className="page-wrap relative z-10">
        <motion.div initial={{ opacity:0,y:18 }} animate={{ opacity:1,y:0 }} className="mb-8">
          <p className="stitle mb-2">COLLECTION</p>
          <h1 className="h2">All Products</h1>
          <p className="font-mono text-[10px] text-paper/25 mt-1 tracking-wider">{list.length} ITEMS</p>
        </motion.div>

        {/* Controls */}
        <div className="flex flex-wrap gap-3 mb-8">
          <div className="relative flex-1 min-w-52">
            <Search size={13} className="absolute left-4 top-1/2 -translate-y-1/2 text-paper/25" />
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products…"
              className="inp pl-10 pr-9" />
            {search && <button onClick={()=>setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-paper/25 hover:text-paper"><X size={12}/></button>}
          </div>
          <select value={sort} onChange={e=>setSort(e.target.value)}
            className="inp w-auto px-4 cursor-pointer font-mono text-[11px] bg-lift">
            <option value="newest">NEWEST</option>
            <option value="asc">PRICE ↑</option>
            <option value="desc">PRICE ↓</option>
          </select>
          <div className="flex items-center gap-3 glass rounded-xl px-4 py-2">
            <SlidersHorizontal size={12} className="text-accent" />
            <span className="font-mono text-[10px] text-paper/35 whitespace-nowrap">MAX ₹{max.toLocaleString('en-IN')}</span>
            <input type="range" min="100" max="500000" step="500" value={max} onChange={e=>setMax(+e.target.value)}
              className="w-24 accent-accent" />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[...Array(8)].map((_,i)=><div key={i} className="glass rounded-2xl h-72 animate-shimmer bg-gradient-to-r from-lift via-rim/30 to-lift bg-[length:200%_100%]" />)}
          </div>
        ) : list.length === 0 ? (
          <div className="text-center py-32">
            <p className="font-mono text-xs text-paper/25 tracking-wider">NO PRODUCTS FOUND</p>
            <button onClick={()=>{setSearch('');setMax(500000)}} className="btn-o mt-5 text-[11px] py-2 px-5">CLEAR FILTERS</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {list.map((p,i)=><ProductCard key={p.id} product={p} index={i} />)}
          </div>
        )}
      </div>
    </div>
  )
}
