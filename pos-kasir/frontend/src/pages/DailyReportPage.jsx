import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { getDaily, exportDaily } from '../api/reports'
import { formatRupiah, formatDate } from '../utils/format'

export default function DailyReportPage() {
  const [data, setData]     = useState(null)
  const [date, setDate]     = useState(new Date().toISOString().split('T')[0])
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getDaily({ date })
      setData(res.data.data)
    } catch {
      toast.error('Gagal memuat laporan')
    } finally {
      setLoading(false)
    }
  }, [date])

  useEffect(() => { load() }, [load])

  const handleExport = async () => {
    setExporting(true)
    try {
      const res = await exportDaily({ date })
      const url = URL.createObjectURL(new Blob([res.data]))
      const a   = document.createElement('a')
      a.href    = url
      a.download = `laporan-harian-${date}.xlsx`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('Export berhasil!')
    } catch {
      toast.error('Export gagal')
    } finally {
      setExporting(false)
    }
  }

  const pmColor = { CASH: 'badge-green', QRIS: 'badge-blue', TRANSFER: 'badge-yellow' }

  return (
    <div className="space-y-5">
      {/* Filter bar */}
      <div className="card p-4 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex items-center gap-3">
          <label className="label mb-0">Tanggal:</label>
          <input
            type="date"
            className="input py-2 w-auto"
            value={date}
            onChange={e => setDate(e.target.value)}
            id="filter-date"
          />
        </div>
        <button onClick={handleExport} disabled={exporting} className="btn-outline" id="btn-export">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          {exporting ? 'Mengexport...' : 'Export Excel'}
        </button>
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
          {/* KPI row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Transaksi', value: data.totalTransactions, unit: 'transaksi', color: 'text-dark-900 dark:text-cream-100' },
              { label: 'Total Omset',     value: formatRupiah(data.totalOmset),  unit: '',          color: 'text-brown-500' },
              { label: 'Total Cash',      value: formatRupiah(data.totalCash),   unit: '',          color: 'text-emerald-600' },
              { label: 'Total QRIS',      value: formatRupiah(data.totalQris),   unit: '',          color: 'text-blue-600' },
            ].map(k => (
              <div key={k.label} className="card p-4">
                <p className="text-xs text-dark-400 dark:text-cream-400 mb-1">{k.label}</p>
                <p className={`text-xl font-black ${k.color}`}>{k.value}</p>
                {k.unit && <p className="text-xs text-dark-400 dark:text-cream-400">{k.unit}</p>}
              </div>
            ))}
          </div>

          {/* Top products */}
          {data.topProducts?.length > 0 && (
            <div className="card p-5">
              <h3 className="font-bold text-dark-800 dark:text-cream-100 mb-4">Produk Terlaris</h3>
              <div className="space-y-3">
                {data.topProducts.map((p, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <span className="w-6 h-6 rounded-full bg-brown-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-dark-800 dark:text-cream-100 truncate">{p.productName} ({p.size})</p>
                      <div className="mt-1 h-1.5 bg-cream-200 dark:bg-dark-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-brown-500 rounded-full transition-all duration-500"
                          style={{ width: `${(p.totalQty / data.topProducts[0].totalQty) * 100}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-dark-800 dark:text-cream-100">{p.totalQty} pcs</p>
                      <p className="text-xs text-dark-400 dark:text-cream-400">{formatRupiah(p.totalRevenue)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Transactions table */}
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-cream-200 dark:border-dark-700">
              <h3 className="font-bold text-dark-800 dark:text-cream-100">Detail Transaksi</h3>
            </div>
            <div className="table-wrapper rounded-none border-0">
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Waktu</th>
                    <th>Kasir</th>
                    <th>Item</th>
                    <th>Total</th>
                    <th>Metode</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.transactions?.length === 0 ? (
                    <tr><td colSpan={7} className="text-center py-12 text-dark-300 dark:text-dark-500">Tidak ada transaksi hari ini</td></tr>
                  ) : data.transactions?.map(t => (
                    <tr key={t.id}>
                      <td className="font-mono text-xs text-dark-400">#{t.id}</td>
                      <td className="text-xs">{formatDate(t.createdAt)}</td>
                      <td>{t.user?.name}</td>
                      <td>{t.items?.length} item</td>
                      <td className="font-bold text-brown-500">{formatRupiah(t.total)}</td>
                      <td><span className={pmColor[t.paymentMethod] || 'badge-gray'}>{t.paymentMethod}</span></td>
                      <td>
                        <span className={t.status === 'COMPLETED' ? 'badge-green' : 'badge-red'}>
                          {t.status === 'COMPLETED' ? 'Selesai' : 'Dibatalkan'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
