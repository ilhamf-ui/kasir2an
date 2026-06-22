import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { getMonthly } from '../api/reports'
import { formatRupiah } from '../utils/format'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

const COLORS = ['#8B5E3C', '#A67040', '#BF8C5E']

export default function MonthlyReportPage() {
  const now   = new Date()
  const [month, setMonth] = useState(String(now.getMonth() + 1).padStart(2, '0'))
  const [year,  setYear]  = useState(String(now.getFullYear()))
  const [data,  setData]  = useState(null)
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getMonthly({ month, year })
      setData(res.data.data)
    } catch {
      toast.error('Gagal memuat laporan')
    } finally {
      setLoading(false)
    }
  }, [month, year])

  useEffect(() => { load() }, [load])

  const months = [
    'Jan','Feb','Mar','Apr','Mei','Jun',
    'Jul','Agt','Sep','Okt','Nov','Des'
  ]

  const years = Array.from({ length: 5 }, (_, i) => String(now.getFullYear() - i))

  const payPie = data ? [
    { name: 'Cash',     value: data.paymentBreakdown?.CASH     || 0 },
    { name: 'QRIS',     value: data.paymentBreakdown?.QRIS     || 0 },
    { name: 'Transfer', value: data.paymentBreakdown?.TRANSFER || 0 },
  ] : []

  return (
    <div className="space-y-5">
      {/* Filter */}
      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2">
          <label className="label mb-0">Bulan:</label>
          <select className="input py-2 w-auto" value={month} onChange={e => setMonth(e.target.value)} id="filter-month">
            {months.map((m, i) => <option key={i} value={String(i+1).padStart(2,'0')}>{m}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="label mb-0">Tahun:</label>
          <select className="input py-2 w-auto" value={year} onChange={e => setYear(e.target.value)} id="filter-year">
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <svg className="w-8 h-8 animate-spin text-brown-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      ) : data && (
        <>
          {/* KPI */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card p-4"><p className="text-xs text-dark-400 dark:text-cream-400">Total Transaksi</p><p className="text-2xl font-black text-dark-900 dark:text-cream-100">{data.totalTransactions}</p></div>
            <div className="card p-4"><p className="text-xs text-dark-400 dark:text-cream-400">Total Omset</p><p className="text-2xl font-black text-brown-500">{formatRupiah(data.totalOmset)}</p></div>
            <div className="card p-4"><p className="text-xs text-dark-400 dark:text-cream-400">Rata-rata/Hari</p><p className="text-2xl font-black text-dark-900 dark:text-cream-100">{formatRupiah(Math.round(data.totalOmset / Math.max(1, data.dailyChart?.length || 1)))}</p></div>
            <div className="card p-4"><p className="text-xs text-dark-400 dark:text-cream-400">Top Produk</p><p className="text-lg font-black text-dark-900 dark:text-cream-100 truncate">{data.topProducts?.[0]?.productName || '-'}</p></div>
          </div>

          {/* Daily chart */}
          <div className="card p-5">
            <h3 className="font-bold text-dark-800 dark:text-cream-100 mb-4">Grafik Penjualan Harian</h3>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={data.dailyChart}>
                <defs>
                  <linearGradient id="gradMonth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5E3C" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8B5E3C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="date" tickFormatter={v => v.slice(8)} tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={v => `${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [formatRupiah(v), 'Omset']} />
                <Area type="monotone" dataKey="total" name="Omset" stroke="#8B5E3C" strokeWidth={2} fill="url(#gradMonth)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Hourly chart */}
            <div className="card p-5">
              <h3 className="font-bold text-dark-800 dark:text-cream-100 mb-4">Jam Tersibuk</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data.hourChart}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="hour" tickFormatter={h => `${h}:00`} tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v, n) => [v, n === 'count' ? 'Transaksi' : 'Omset']} />
                  <Bar dataKey="count" name="count" fill="#8B5E3C" radius={[4, 4, 0, 0]} maxBarSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Payment pie */}
            <div className="card p-5">
              <h3 className="font-bold text-dark-800 dark:text-cream-100 mb-4">Metode Pembayaran</h3>
              {payPie.some(p => p.value > 0) ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={payPie} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                      {payPie.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                    </Pie>
                    <Tooltip formatter={v => formatRupiah(v)} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-40 text-dark-300 text-sm">Belum ada data</div>
              )}
            </div>
          </div>

          {/* Top products */}
          {data.topProducts?.length > 0 && (
            <div className="card p-5">
              <h3 className="font-bold text-dark-800 dark:text-cream-100 mb-4">Top Produk Bulan Ini</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.topProducts} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="productName" type="category" width={130} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={v => [`${v} pcs`, 'Qty']} />
                  <Bar dataKey="totalQty" name="Qty" fill="#8B5E3C" radius={[0, 6, 6, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
    </div>
  )
}
