import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { openShift, closeShift, getActiveShift, getShifts } from '../api/shifts'
import { getTransactions } from '../api/transactions'
import useShiftStore from '../store/shiftStore'
import useAuthStore from '../store/authStore'
import { formatRupiah, formatDate } from '../utils/format'
import Modal from '../components/ui/Modal'

export default function ShiftsPage() {
  const { activeShift, setActiveShift, clearShift } = useShiftStore()
  const { user } = useAuthStore()

  const [openModal,  setOpenModal]  = useState(false)
  const [closeModal, setCloseModal] = useState(false)
  const [history,    setHistory]    = useState([])
  const [modalAwal,  setModalAwal]  = useState('')
  const [closeData,  setCloseData]  = useState({ totalCash: '', totalQris: '', totalTransfer: '', selisihKas: '', notes: '' })
  const [processing, setProcessing] = useState(false)
  const [shiftSummary, setShiftSummary] = useState(null)

  const loadActive = useCallback(async () => {
    try {
      const res = await getActiveShift()
      if (res.data.data) {
        setActiveShift(res.data.data)
      } else {
        clearShift()
      }
    } catch {}
  }, [setActiveShift, clearShift])

  const loadHistory = useCallback(async () => {
    try {
      const res = await getShifts({ limit: 20 })
      setHistory(res.data.data || [])
    } catch {}
  }, [])

  useEffect(() => {
    loadActive()
    loadHistory()
  }, [loadActive, loadHistory])

  // Load shift summary when active
  useEffect(() => {
    if (activeShift) {
      getTransactions({ shiftId: activeShift.id }).then(res => {
        const txs = res.data.data || []
        const totalCash     = txs.filter(t => t.paymentMethod === 'CASH' && t.status === 'COMPLETED').reduce((s, t) => s + t.total, 0)
        const totalQris     = txs.filter(t => t.paymentMethod === 'QRIS' && t.status === 'COMPLETED').reduce((s, t) => s + t.total, 0)
        const totalTransfer = txs.filter(t => t.paymentMethod === 'TRANSFER' && t.status === 'COMPLETED').reduce((s, t) => s + t.total, 0)
        setShiftSummary({ totalCash, totalQris, totalTransfer, count: txs.filter(t => t.status === 'COMPLETED').length })
        setCloseData({ totalCash, totalQris, totalTransfer, selisihKas: 0, notes: '' })
      }).catch(() => {})
    }
  }, [activeShift])

  const handleOpen = async () => {
    if (!modalAwal && modalAwal !== 0) {
      toast.error('Modal awal wajib diisi')
      return
    }
    setProcessing(true)
    try {
      const res = await openShift({ modalAwal: parseInt(modalAwal) || 0 })
      setActiveShift(res.data.data)
      setOpenModal(false)
      setModalAwal('')
      toast.success('Shift berhasil dibuka!')
      loadHistory()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal membuka shift')
    } finally {
      setProcessing(false)
    }
  }

  const handleClose = async () => {
    setProcessing(true)
    try {
      await closeShift({ shiftId: activeShift.id, ...closeData })
      clearShift()
      setCloseModal(false)
      toast.success('Shift berhasil ditutup!')
      loadHistory()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menutup shift')
    } finally {
      setProcessing(false)
    }
  }

  const duration = (open, close) => {
    const ms = (close ? new Date(close) : new Date()) - new Date(open)
    const h  = Math.floor(ms / 3600000)
    const m  = Math.floor((ms % 3600000) / 60000)
    return `${h}j ${m}m`
  }

  return (
    <div className="space-y-6">
      {/* Current shift status */}
      <div className={`card p-6 ${activeShift ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-900/10' : 'border-red-200 dark:border-red-800'}`}>
        <div className="flex flex-wrap gap-4 items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${activeShift ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
              <span className="text-sm font-semibold text-dark-600 dark:text-cream-300">
                {activeShift ? 'Shift Sedang Berjalan' : 'Tidak Ada Shift Aktif'}
              </span>
            </div>
            {activeShift ? (
              <>
                <p className="text-2xl font-black text-dark-900 dark:text-cream-100">{activeShift.user?.name}</p>
                <p className="text-sm text-dark-400 dark:text-cream-400">
                  Dibuka {formatDate(activeShift.waktuBuka)} · {duration(activeShift.waktuBuka, null)} berlalu
                </p>
                {shiftSummary && (
                  <div className="flex flex-wrap gap-4 mt-3">
                    <div className="text-center">
                      <p className="text-xs text-dark-400 dark:text-cream-400">Transaksi</p>
                      <p className="font-bold text-dark-800 dark:text-cream-100">{shiftSummary.count}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-dark-400 dark:text-cream-400">Cash</p>
                      <p className="font-bold text-dark-800 dark:text-cream-100">{formatRupiah(shiftSummary.totalCash)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-dark-400 dark:text-cream-400">QRIS</p>
                      <p className="font-bold text-dark-800 dark:text-cream-100">{formatRupiah(shiftSummary.totalQris)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-dark-400 dark:text-cream-400">Transfer</p>
                      <p className="font-bold text-dark-800 dark:text-cream-100">{formatRupiah(shiftSummary.totalTransfer)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-dark-400 dark:text-cream-400">Total</p>
                      <p className="font-bold text-brown-500">{formatRupiah((shiftSummary.totalCash || 0) + (shiftSummary.totalQris || 0) + (shiftSummary.totalTransfer || 0))}</p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="text-dark-400 dark:text-cream-400 text-sm mt-1">Buka shift untuk mulai menerima transaksi.</p>
            )}
          </div>
          <div className="flex gap-2">
            {!activeShift ? (
              <button onClick={() => setOpenModal(true)} className="btn-success" id="btn-buka-shift">
                ▶ Buka Shift
              </button>
            ) : (
              <button onClick={() => setCloseModal(true)} className="btn-danger" id="btn-tutup-shift">
                ⏹ Tutup Shift
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Shift history */}
      <div className="card">
        <div className="px-5 py-4 border-b border-cream-200 dark:border-dark-700">
          <h3 className="font-bold text-dark-800 dark:text-cream-100">Riwayat Shift</h3>
        </div>
        <div className="table-wrapper rounded-none border-0">
          <table className="table">
            <thead>
              <tr>
                <th>Kasir</th>
                <th>Waktu Buka</th>
                <th>Waktu Tutup</th>
                <th>Durasi</th>
                <th>Cash</th>
                <th>QRIS</th>
                <th>Transfer</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-dark-300 dark:text-dark-500">Belum ada riwayat shift</td></tr>
              ) : history.map(s => (
                <tr key={s.id}>
                  <td className="font-medium">{s.user?.name}</td>
                  <td className="text-xs">{formatDate(s.waktuBuka)}</td>
                  <td className="text-xs">{s.waktuTutup ? formatDate(s.waktuTutup) : '-'}</td>
                  <td className="text-xs">{duration(s.waktuBuka, s.waktuTutup)}</td>
                  <td>{formatRupiah(s.totalCash || 0)}</td>
                  <td>{formatRupiah(s.totalQris || 0)}</td>
                  <td>{formatRupiah(s.totalTransfer || 0)}</td>
                  <td>
                    <span className={s.waktuTutup ? 'badge-gray' : 'badge-green'}>
                      {s.waktuTutup ? 'Selesai' : 'Aktif'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Open shift modal */}
      <Modal open={openModal} onClose={() => setOpenModal(false)} title="Buka Shift" size="sm">
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-cream-100 dark:bg-dark-700 text-sm space-y-1">
            <p><span className="text-dark-400 dark:text-cream-400">Kasir:</span> <strong>{user?.name}</strong></p>
            <p><span className="text-dark-400 dark:text-cream-400">Waktu:</span> {new Date().toLocaleString('id-ID')}</p>
          </div>
          <div>
            <label className="label">Modal Awal (Rp)</label>
            <input
              type="number"
              className="input text-lg font-bold"
              placeholder="Contoh: 100000"
              value={modalAwal}
              onChange={e => setModalAwal(e.target.value)}
              id="input-modal-awal"
            />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setOpenModal(false)} className="btn-secondary flex-1">Batal</button>
            <button onClick={handleOpen} disabled={processing} className="btn-success flex-1" id="btn-konfirmasi-buka">
              {processing ? 'Membuka...' : '▶ Buka Shift'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Close shift modal */}
      <Modal open={closeModal} onClose={() => setCloseModal(false)} title="Tutup Shift">
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-cream-100 dark:bg-dark-700 text-sm space-y-1">
            <p><span className="text-dark-400 dark:text-cream-400">Kasir:</span> <strong>{activeShift?.user?.name}</strong></p>
            <p><span className="text-dark-400 dark:text-cream-400">Dibuka:</span> {formatDate(activeShift?.waktuBuka)}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { key: 'totalCash',     label: 'Total Cash' },
              { key: 'totalQris',     label: 'Total QRIS' },
              { key: 'totalTransfer', label: 'Total Transfer' },
              { key: 'selisihKas',    label: 'Selisih Kas' },
            ].map(f => (
              <div key={f.key}>
                <label className="label text-xs">{f.label} (Rp)</label>
                <input
                  type="number"
                  className="input py-2 text-sm"
                  value={closeData[f.key]}
                  onChange={e => setCloseData({...closeData, [f.key]: e.target.value})}
                  id={`input-${f.key}`}
                />
              </div>
            ))}
          </div>

          <div>
            <label className="label text-xs">Catatan</label>
            <textarea
              className="input"
              rows={2}
              placeholder="Catatan opsional..."
              value={closeData.notes}
              onChange={e => setCloseData({...closeData, notes: e.target.value})}
            />
          </div>

          <div className="flex gap-3">
            <button onClick={() => setCloseModal(false)} className="btn-secondary flex-1">Batal</button>
            <button onClick={handleClose} disabled={processing} className="btn-danger flex-1" id="btn-konfirmasi-tutup">
              {processing ? 'Menutup...' : '⏹ Tutup Shift'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
