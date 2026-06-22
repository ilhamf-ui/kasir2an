import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import MainLayout from './components/layout/MainLayout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import TransactionPage from './pages/TransactionPage'
import ProductsPage from './pages/ProductsPage'
import ShiftsPage from './pages/ShiftsPage'
import DailyReportPage from './pages/DailyReportPage'
import MonthlyReportPage from './pages/MonthlyReportPage'
import UsersPage from './pages/UsersPage'
import useAuthStore from './store/authStore'
import useUIStore from './store/uiStore'

function PrivateRoute({ children, roles }) {
  const { user, token } = useAuthStore()
  if (!token || !user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const { darkMode } = useUIStore()

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <MainLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route
          path="dashboard"
          element={
            <PrivateRoute roles={['OWNER', 'ADMIN']}>
              <DashboardPage />
            </PrivateRoute>
          }
        />
        <Route path="transaksi" element={<TransactionPage />} />
        <Route
          path="produk"
          element={
            <PrivateRoute roles={['OWNER', 'ADMIN']}>
              <ProductsPage />
            </PrivateRoute>
          }
        />
        <Route path="shift" element={<ShiftsPage />} />
        <Route path="laporan/harian" element={<DailyReportPage />} />
        <Route
          path="laporan/bulanan"
          element={
            <PrivateRoute roles={['OWNER', 'ADMIN']}>
              <MonthlyReportPage />
            </PrivateRoute>
          }
        />
        <Route
          path="pengguna"
          element={
            <PrivateRoute roles={['OWNER', 'ADMIN']}>
              <UsersPage />
            </PrivateRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
