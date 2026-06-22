import { useLocation } from 'react-router-dom'
import useUIStore from '../../store/uiStore'
import useAuthStore from '../../store/authStore'
import useShiftStore from '../../store/shiftStore'

const pageTitles = {
  '/dashboard':       { title: 'Dashboard', subtitle: 'Ringkasan kinerja bisnis' },
  '/transaksi':       { title: 'Transaksi', subtitle: 'Proses pesanan pelanggan' },
  '/produk':          { title: 'Master Menu', subtitle: 'Kelola produk dan kategori' },
  '/shift':           { title: 'Shift Kasir', subtitle: 'Kelola shift dan riwayat' },
  '/laporan/harian':  { title: 'Laporan Harian', subtitle: 'Rekap penjualan harian' },
  '/laporan/bulanan': { title: 'Laporan Bulanan', subtitle: 'Analisis bulanan & grafik' },
  '/pengguna':        { title: 'Pengguna', subtitle: 'Kelola akun & akses' },
}

export default function Header() {
  const location           = useLocation()
  const { darkMode, toggleDarkMode } = useUIStore()
  const { user }           = useAuthStore()
  const { activeShift }    = useShiftStore()
  const page               = pageTitles[location.pathname] || { title: 'POS Kasir', subtitle: '' }

  return (
    <header className="sticky top-0 z-20 bg-white/80 dark:bg-dark-800/80 backdrop-blur-xl border-b border-cream-300 dark:border-dark-700 px-6 py-4 flex items-center justify-between">
      {/* Page info */}
      <div>
        <h1 className="text-xl font-bold text-dark-900 dark:text-cream-100">{page.title}</h1>
        <p className="text-xs text-dark-400 dark:text-cream-400">{page.subtitle}</p>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-3">
        {/* Shift status */}
        {activeShift ? (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Shift Aktif</span>
          </div>
        ) : (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            <span className="text-xs font-medium text-red-600 dark:text-red-400">Shift Tutup</span>
          </div>
        )}

        {/* Dark mode toggle */}
        <button
          onClick={toggleDarkMode}
          className="btn-ghost w-10 h-10 rounded-xl p-0"
          title="Toggle dark mode"
          id="btn-dark-mode"
        >
          {darkMode ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>

        {/* User avatar */}
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-brown-500 flex items-center justify-center shadow-sm">
            <span className="text-white text-sm font-bold uppercase">{user?.name?.[0] || '?'}</span>
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-semibold text-dark-800 dark:text-cream-100 leading-tight">{user?.name}</p>
            <p className="text-xs text-dark-400 dark:text-cream-400">{user?.role}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
