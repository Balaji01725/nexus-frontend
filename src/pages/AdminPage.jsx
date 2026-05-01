import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2, Edit3, Users, Package, ExternalLink, LogOut, Check, X, Shield } from 'lucide-react'
import { useStore } from '@/store'
import { getProducts, addProduct, deleteProduct, updateProduct, getUsers } from '@/data/api'
import toast from 'react-hot-toast'

const EMPTY = { title: '', price: '', browsingLink: '', description: '' }

function Field({ label, value, onChange, type = 'text', placeholder, as }) {
  return (
    <div>
      <label className="block font-mono text-[9px] text-paper/35 tracking-wider mb-2">{label}</label>
      {as === 'textarea' ? (
        <textarea value={value} onChange={e => onChange(e.target.value)}
          placeholder={placeholder} rows={3}
          className="inp resize-none" />
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)}
          placeholder={placeholder} className="inp" />
      )}
    </div>
  )
}

function ProductForm({ initial = EMPTY, onSave, onCancel, saving }) {
  const [f, setF] = useState(initial)
  const set = (k, v) => setF(p => ({ ...p, [k]: v }))
  const valid = f.title.trim() && f.price

  return (
    <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
      className="glass-dark rounded-2xl p-6 mb-6 border border-accent/20">
      <p className="font-mono text-[10px] text-accent tracking-[0.3em] mb-5">
        {initial.id ? '— EDIT PRODUCT —' : '— NEW PRODUCT —'}
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        <Field label="PRODUCT TITLE *"  value={f.title}       onChange={v => set('title', v)}       placeholder="e.g. Premium Headphones" />
        <Field label="PRICE (₹) *"      value={f.price}       onChange={v => set('price', v)}       type="number" placeholder="9999" />
        <div className="md:col-span-2">
          <Field label="BROWSING LINK"  value={f.browsingLink} onChange={v => set('browsingLink', v)} placeholder="https://amazon.in/..." />
        </div>
        <div className="md:col-span-2">
          <Field label="DESCRIPTION"    value={f.description}  onChange={v => set('description', v)}  placeholder="Short product description..." as="textarea" />
        </div>
      </div>
      <div className="flex gap-3">
        <motion.button whileTap={{ scale: 0.96 }} onClick={() => onSave(f)}
          disabled={saving || !valid}
          className={`btn-p flex items-center gap-2 ${(!valid || saving) ? 'opacity-40 cursor-not-allowed' : ''}`}>
          {saving
            ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <Check size={13} />}
          {initial.id ? 'UPDATE' : 'ADD PRODUCT'}
        </motion.button>
        <button onClick={onCancel} className="btn-o flex items-center gap-2">
          <X size={13} /> CANCEL
        </button>
      </div>
    </motion.div>
  )
}

export default function AdminPage() {
  const { user, logout, isAdmin } = useStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState('products')
  const [products, setProducts] = useState([])
  const [users, setUsers] = useState([])
  const [busy, setBusy] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user || !isAdmin()) { navigate('/login'); return }
    load()
  }, [user])

  const load = async () => {
    setBusy(true)
    try {
      const [pr, ur] = await Promise.all([getProducts(), getUsers()])
      setProducts(pr.data || [])
      setUsers(ur.data || [])
    } catch { toast.error('Failed to load data') }
    finally { setBusy(false) }
  }

  const handleSave = async (form) => {
    setSaving(true)
    try {
      if (editItem) {
        const { data } = await updateProduct(editItem.id, form)
        setProducts(ps => ps.map(p => p.id === editItem.id ? data : p))
        toast.success('Updated!', { style: { background: '#131318', color: '#F0EEF8', border: '1px solid #222230' } })
      } else {
        const { data } = await addProduct(form)
        setProducts(ps => [data, ...ps])
        toast.success('Product added!', { style: { background: '#131318', color: '#F0EEF8', border: '1px solid #10b98155' } })
      }
      setShowForm(false); setEditItem(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return
    try {
      await deleteProduct(id)
      setProducts(ps => ps.filter(p => p.id !== id))
      toast.success('Deleted', { style: { background: '#131318', color: '#F0EEF8', border: '1px solid #222230' } })
    } catch { toast.error('Delete failed') }
  }

  const startEdit = (product) => {
    setEditItem(product)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const startAdd = () => {
    setEditItem(null)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelForm = () => { setShowForm(false); setEditItem(null) }

  return (
    <div className="min-h-screen bg-ink pt-24 pb-20">
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />

      <div className="page-wrap max-w-5xl relative z-10">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-start justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-mint animate-pulse2" />
              <span className="font-mono text-[10px] text-mint tracking-[0.25em]">ADMIN ONLINE</span>
            </div>
            <h1 className="h2">Control Panel</h1>
            <p className="font-mono text-[10px] text-paper/25 mt-1">{user?.email}</p>
          </div>
          <button onClick={() => { logout(); navigate('/') }}
            className="flex items-center gap-2 font-mono text-[11px] text-paper/25 hover:text-rose transition-colors mt-2">
            <LogOut size={14} /> LOGOUT
          </button>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-7">
          {[
            { label: 'PRODUCTS', val: products.length, color: '#7B6EF6' },
            { label: 'USERS',    val: users.length,    color: '#10b981' },
            { label: 'ADMINS',   val: users.filter(u => u.role === 'ADMIN').length, color: '#F59E0B' },
            { label: 'WITH LINK',val: products.filter(p => p.browsingLink).length,  color: '#06b6d4' },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }} className="glass rounded-xl p-4">
              <div className="font-display font-bold text-2xl mb-1" style={{ color: s.color }}>{s.val}</div>
              <div className="font-mono text-[9px] text-paper/25 tracking-wider">{s.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 glass rounded-xl p-1 w-fit mb-7">
          {[
            { id: 'products', icon: Package, label: 'PRODUCTS' },
            { id: 'users',    icon: Users,   label: 'USERS' },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-[10px] tracking-wider transition-all duration-200
                ${tab === t.id ? 'bg-accent text-white' : 'text-paper/35 hover:text-paper'}`}>
              <t.icon size={12} />{t.label}
            </button>
          ))}
        </div>

        {/* ── PRODUCTS TAB ── */}
        {tab === 'products' && (
          <div>
            <AnimatePresence>
              {!showForm && (
                <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  onClick={startAdd} className="btn-p flex items-center gap-2 mb-6">
                  <Plus size={14} /> ADD NEW PRODUCT
                </motion.button>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {showForm && (
                <ProductForm
                  initial={editItem || EMPTY}
                  onSave={handleSave}
                  onCancel={cancelForm}
                  saving={saving}
                />
              )}
            </AnimatePresence>

            {busy ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="glass rounded-xl h-16 animate-shimmer bg-gradient-to-r from-lift via-rim/30 to-lift bg-[length:200%_100%]" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20 glass rounded-2xl">
                <Package size={28} className="text-paper/12 mx-auto mb-3" />
                <p className="font-mono text-xs text-paper/20 tracking-wider">NO PRODUCTS YET</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="font-mono text-[10px] text-paper/25 tracking-wider mb-3">{products.length} PRODUCTS</p>
                <AnimatePresence>
                  {products.map((p, i) => (
                    <motion.div key={p.id} layout
                      initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 16 }} transition={{ delay: i * 0.03 }}
                      className="glass rounded-xl px-5 py-4 flex items-center gap-4 hover:border-accent/15 transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="font-display font-bold text-paper text-sm truncate">{p.title}</p>
                        {p.description && (
                          <p className="font-body text-[11px] text-paper/28 truncate mt-0.5">{p.description}</p>
                        )}
                      </div>
                      <span className="font-mono text-sm text-accent flex-shrink-0">
                        ₹{Number(p.price).toLocaleString('en-IN')}
                      </span>
                      {p.browsingLink && (
                        <a href={p.browsingLink} target="_blank" rel="noreferrer"
                          className="text-paper/25 hover:text-accent transition-colors flex-shrink-0">
                          <ExternalLink size={13} />
                        </a>
                      )}
                      <button onClick={() => startEdit(p)}
                        className="text-paper/25 hover:text-amber transition-colors flex-shrink-0">
                        <Edit3 size={13} />
                      </button>
                      <button onClick={() => handleDelete(p.id, p.title)}
                        className="text-paper/25 hover:text-rose transition-colors flex-shrink-0">
                        <Trash2 size={13} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}

        {/* ── USERS TAB ── */}
        {tab === 'users' && (
          <div>
            {busy ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="glass rounded-xl h-14 animate-shimmer bg-gradient-to-r from-lift via-rim/30 to-lift bg-[length:200%_100%]" />
                ))}
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-20 glass rounded-2xl">
                <Users size={28} className="text-paper/12 mx-auto mb-3" />
                <p className="font-mono text-xs text-paper/20 tracking-wider">NO USERS YET</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="font-mono text-[10px] text-paper/25 tracking-wider mb-3">{users.length} REGISTERED USERS</p>
                {users.map((u, i) => (
                  <motion.div key={u.id || i}
                    initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="glass rounded-xl px-5 py-4 flex items-center gap-4">
                    <div className="w-9 h-9 rounded-full bg-accent/12 border border-accent/22 flex items-center justify-center flex-shrink-0">
                      <span className="font-display font-bold text-accent text-xs">
                        {u.name?.[0]?.toUpperCase() || u.email?.[0]?.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold text-paper text-sm truncate">{u.name || 'No Name'}</p>
                      <p className="font-mono text-[10px] text-paper/30 truncate">{u.email}</p>
                    </div>
                    <span className={`chip text-[9px] px-2 py-0.5 flex-shrink-0
                      ${u.role === 'ADMIN'
                        ? 'bg-amber/10 text-amber border-amber/25'
                        : 'bg-accent/10 text-accent border-accent/22'}`}>
                      {u.role === 'ADMIN' && <Shield size={9} />}
                      {u.role || 'USER'}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
