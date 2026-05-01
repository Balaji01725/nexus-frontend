import axios from 'axios'

export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || ''}/api`,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('nx_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('nx_token')
      localStorage.removeItem('nx_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Auth ──────────────────────────────────────
export const login    = (email, password) => api.post('/auth/login',    { email, password })
export const register = (name, email, password) => api.post('/auth/register', { name, email, password })

// ── Products ──────────────────────────────────
export const getProducts   = (search = '') => api.get('/products' + (search ? `?search=${encodeURIComponent(search)}` : ''))
export const getProduct    = id => api.get(`/products/${id}`)
export const addProduct    = data => api.post('/admin/products',     data)
export const updateProduct = (id, data) => api.put(`/admin/products/${id}`, data)
export const deleteProduct = id => api.delete(`/admin/products/${id}`)

// ── Admin ─────────────────────────────────────
export const getUsers = () => api.get('/admin/users')
