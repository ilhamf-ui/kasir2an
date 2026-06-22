import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { login as loginApi } from '../api/auth'
import useAuthStore from '../store/authStore'

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.username || !form.password) {
      toast.error('Username dan password wajib diisi')
      return
    }
    setLoading(true)
    try {
      const res = await loginApi(form)
      const { token, user } = res.data.data
      setAuth(user, token)
      toast.success(`Selamat datang, ${user.name}!`)
      if (user.role === 'KASIR') {
        navigate('/transaksi', { replace: true })
      } else {
        navigate('/dashboard', { replace: true })
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login gagal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-cream-100 dark:bg-dark-900">
      {/* Left panel — decorative */}
      <div className="hidden lg:flex flex-1 flex-col justify-between p-12 bg-gradient-to-br from-brown-600 via-brown-500 to-brown-400 relative overflow-hidden">
        {/* Background decorative circles */}
        <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-white/5" />
        <div className="absolute -bottom-32 -right-20 w-96 h-96 rounded-full bg-white/5" />
        <div className="absolute top-1/2 left-1/3 w-48 h-48 rounded-full bg-white/5" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
              <span className="text-2xl">☕</span>
            </div>
            <div>
              <p className="text-white font-bold text-xl">POS Kasir</p>
              <p className="text-brown-200 text-sm">F&B System</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <h2 className="text-4xl font-black text-white leading-tight">
            Sistem Kasir<br />Modern untuk<br />Bisnis F&B Anda
          </h2>
          <p className="text-brown-100 text-lg leading-relaxed">
            Kelola transaksi, laporan, shift kasir, dan menu dengan mudah dan efisien.
          </p>

          <div className="grid grid-cols-2 gap-4 mt-8">
            {[
              { icon: '💳', label: 'Multi Payment', desc: 'Cash, QRIS, Transfer' },
              { icon: '📊', label: 'Laporan Real-time', desc: 'Harian & Bulanan' },
              { icon: '👥', label: 'Multi User', desc: 'Owner, Admin, Kasir' },
              { icon: '📱', label: 'Responsive', desc: 'Desktop & Tablet' },
            ].map(f => (
              <div key={f.label} className="p-4 rounded-2xl bg-white/10 backdrop-blur">
                <span className="text-2xl">{f.icon}</span>
                <p className="text-white font-semibold text-sm mt-2">{f.label}</p>
                <p className="text-brown-200 text-xs">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-brown-200 text-sm">© 2024 POS Kasir — All rights reserved</p>
      </div>

      {/* Right panel — login form */}
      <div className="flex-1 lg:max-w-md xl:max-w-lg flex items-center justify-center p-8">
        <div className="w-full max-w-sm space-y-8 animate-slide-up">
          {/* Mobile logo */}
          <div className="lg:hidden text-center">
            <div className="w-16 h-16 rounded-3xl bg-brown-500 flex items-center justify-center mx-auto shadow-xl">
              <span className="text-3xl">☕</span>
            </div>
            <h1 className="mt-4 text-2xl font-black text-dark-900 dark:text-cream-100">POS Kasir</h1>
          </div>

          <div>
            <h2 className="text-3xl font-black text-dark-900 dark:text-cream-100">Selamat Datang</h2>
            <p className="text-dark-400 dark:text-cream-400 mt-1">Masuk untuk mulai bertugas</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label" htmlFor="username">Username</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-400">
                  <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </span>
                <input
                  id="username"
                  type="text"
                  className="input pl-10"
                  placeholder="Masukkan username"
                  value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value })}
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-400">
                  <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </span>
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  className="input pl-10 pr-10"
                  placeholder="Masukkan password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-600"
                >
                  {showPass ? (
                    <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              id="btn-login"
              disabled={loading}
              className="btn-primary w-full py-3 text-base"
            >
              {loading ? (
                <>
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Memproses...
                </>
              ) : 'Masuk'}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="p-4 rounded-xl bg-cream-200 dark:bg-dark-700 border border-cream-300 dark:border-dark-600">
            <p className="text-xs font-semibold text-dark-500 dark:text-cream-400 mb-2">Demo Akun:</p>
            <div className="space-y-1 text-xs text-dark-600 dark:text-cream-300 font-mono">
              <p>owner / owner123 <span className="badge-brown ml-1">OWNER</span></p>
              <p>admin / admin123 <span className="badge-blue ml-1">ADMIN</span></p>
              <p>kasir1 / kasir123 <span className="badge-green ml-1">KASIR</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
