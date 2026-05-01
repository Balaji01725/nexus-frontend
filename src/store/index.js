import { create } from 'zustand'

// Restore user from localStorage on page reload
const storedUser  = (() => { try { return JSON.parse(localStorage.getItem('nx_user')) } catch { return null } })()
const storedToken = localStorage.getItem('nx_token') || null

export const useStore = create((set, get) => ({
  /* ─── Auth ─────────────────────────────────────── */
  user:  storedUser,
  token: storedToken,
  setAuth: (user, token) => {
    localStorage.setItem('nx_token', token)
    localStorage.setItem('nx_user',  JSON.stringify(user))
    set({ user, token })
  },
  logout: () => {
    localStorage.removeItem('nx_token')
    localStorage.removeItem('nx_user')
    set({ user: null, token: null })
  },
  isAdmin: () => get().user?.role === 'ADMIN',
  isLoggedIn: () => !!get().token,

  /* ─── Products (global cache) ───────────────────── */
  products: [],
  setProducts: p => set({ products: p }),
  loading: false,
  setLoading: v => set({ loading: v }),

  /* ─── Cart ──────────────────────────────────────── */
  cart: [],
  addToCart: product => {
    const cart = get().cart
    const ex   = cart.find(i => i.id === product.id)
    if (ex) set({ cart: cart.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i) })
    else    set({ cart: [...cart, { ...product, qty: 1 }] })
  },
  removeFromCart: id   => set({ cart: get().cart.filter(i => i.id !== id) }),
  updateQty: (id, qty) => {
    if (qty < 1) { get().removeFromCart(id); return }
    set({ cart: get().cart.map(i => i.id === id ? { ...i, qty } : i) })
  },
  clearCart:  ()  => set({ cart: [] }),
  cartTotal:  ()  => get().cart.reduce((s, i) => s + Number(i.price) * i.qty, 0),
  cartCount:  ()  => get().cart.reduce((s, i) => s + i.qty, 0),
}))
