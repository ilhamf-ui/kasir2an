import { useEffect, useState, useCallback } from 'react'
import { getDashboard } from '../api/reports'
import { formatRupiah } from '../utils/format'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

const COLORS = ['#8B5E3C', '#A67040', '#BF8C5E', '#D4B090', '#E8D5C2']

function KPICard({ title, value, subtitle, icon, color = 'brown' }) {
  const colors = {
    brown:   'bg-brown-50 dark:bg-brown-900/20 text-brown-500',
    green:   'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500',
    blue:    'bg-blue-50 dark:bg-blue-900/20 text-blue-500',
    orange:  'bg-orange-50 dark:bg-orange-900/20 text-orange-500',
  }
  return (
    <div className="card p-5 flex items-start gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${colors[color]}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-sm text-dark-400 dark:text-cream-400 font-medium truncate">{title}</p>
        <p className="text-2xl font-black text-dark-900 dark:text-cream-100 mt-0.5 truncate">{value}</p>
        {subtitle && <p className="text-xs text-dark-400 dark:text-cream-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="card px-4 py-3 shadow-lg text-sm">
        <p className="font-semibold text-dark-800 dark:text-cream-200 mb-1">{label}</p>
        {payload.map((entry, i) => (
          <p key={i} style={{ color: entry.color }}>
            {entry.name}: {entry.name === 'total' ? formatRupiah(entry.value) : entry.value}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      const res = await getDashboard()
      setData(res.data.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center space-y-3">
          <svg className="w-10 h-10 animate-spin text-brown-500 mx-auto" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-dark-400 dark:text-cream-400 text-sm">Memuat dashboard...</p>
        </div>
      </div>
    )
  }

  const kpiData = data || {}
  const chart30  = kpiData.chart30Days || []
  const top10    = kpiData.top10Products || []
  const payment  = kpiData.paymentBreakdown || []

  const paymentPieData = payment.map(p => ({
    name: p.paymentMethod,
    value: p._sum?.total || 0,
  }))

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KPICard
          title="Omset Hari Ini"
          value={formatRupiah(kpiData.omsetHariIni || 0)}
          subtitle={`${kpiData.totalTransaksiHariIni || 0} transaksi`}
          color="brown"
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <KPICard
          title="Omset Bulan Ini"
          value={formatRupiah(kpiData.omsetBulanIni || 0)}
          subtitle={`${kpiData.totalTransaksiBulanIni || 0} transaksi`}
          color="green"
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
        />
        <KPICard
          title="Total Transaksi Hari Ini"
          value={kpiData.totalTransaksiHariIni || 0}
          subtitle="transaksi selesai"
          color="blue"
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
        />
        <KPICard
          title="Total Transaksi Bulan Ini"
          value={kpiData.totalTransaksiBulanIni || 0}
          subtitle="transaksi selesai"
          color="orange"
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>}
        />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* 30-day area chart */}
        <div className="card p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-dark-900 dark:text-cream-100">Penjualan 30 Hari Terakhir</h3>
              <p className="text-xs text-dark-400 dark:text-cream-400">Trend omset harian</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chart30}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5E3C" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8B5E3C" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis
                dataKey="date"
                tickFormatter={v => v.slice(8)}
                tick={{ fontSize: 11 }}
                className="text-dark-400"
              />
              <YAxis tickFormatter={v => `${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="total"
                name="total"
                stroke="#8B5E3C"
                strokeWidth={2}
                fill="url(#colorTotal)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Payment breakdown pie */}
        <div className="card p-5">
          <h3 className="font-bold text-dark-900 dark:text-cream-100 mb-1">Metode Pembayaran</h3>
          <p className="text-xs text-dark-400 dark:text-cream-400 mb-4">Bulan ini</p>
          {paymentPieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={paymentPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {paymentPieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatRupiah(v)} />
                <Legend formatter={v => v} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-40 text-dark-300 dark:text-dark-500 text-sm">
              Belum ada data
            </div>
          )}
        </div>
      </div>

      {/* Top 10 products */}
      <div className="card p-5">
        <h3 className="font-bold text-dark-900 dark:text-cream-100 mb-1">Top 10 Produk</h3>
        <p className="text-xs text-dark-400 dark:text-cream-400 mb-4">Penjualan terbanyak bulan ini</p>
        {top10.length > 0 ? (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={top10} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => [`${v} pcs`, 'Qty']} />
              <Bar dataKey="qty" fill="#8B5E3C" radius={[0, 6, 6, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-40 text-dark-300 dark:text-dark-500 text-sm">
            Belum ada data
          </div>
        )}
      </div>
    </div>
  )
}
