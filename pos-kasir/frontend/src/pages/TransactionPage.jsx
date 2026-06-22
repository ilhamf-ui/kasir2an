import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { getProducts } from '../api/products'
import { getCategories } from '../api/categories'
import { createTransaction } from '../api/transactions'
import useCartStore from '../store/cartStore'
import useShiftStore from '../store/shiftStore'
import { formatRupiah } from '../utils/format'
import Modal from '../components/ui/Modal'

function ProductCard({ product, onAdd }) {
  const [selectedSize, setSelectedSize] = useState('M')
  return (
    <div className="card-hover p-4 cursor-pointer group">
      <div className="w-full h-20 rounded-xl bg-gradient-to-br from-brown-100 to-cream-200 dark:from-dark-700 dark:to-dark-600 flex items-center justify-center mb-3">
        <span className="text-3xl">{product.category?.name === 'Makanan' ? '🍱' : product.category?.name === 'Snack' ? '🍿' : '🥤'}</span>
      </div>
      <p className="font-semibold text-sm text-dark-800 dark:text-cream-100 truncate">{product.name}</p>
      <p className="text-xs text-dark-400 dark:text-cream-400 mb-3">{product.category?.name}</p>

      {/* Size selector */}
      <div className="flex gap-1.5 mb-3">
        {['M', 'L'].map(s => (
          <button
            key={s}
            onClick={() => setSelectedSize(s)}
            className={`flex-1 py-1 rounded-lg text-xs font-bold transition-all ${
              selectedSize === s
                ? 'bg-brown-500 text-white'
                : 'bg-cream-100 dark:bg-dark-700 text-dark-600 dark:text-cream-300 hover:bg-cream-200 dark:hover:bg-dark-600'
            }`}
          >
            {s} · {formatRupiah(s === 'M' ? product.priceM : product.priceL)}
          </button>
        ))}
      </div>

      <button
        onClick={() => onAdd(product, selectedSize)}
        className="w-full btn-primary py-2 text-xs"
        id={`btn-add-${product.id}`}
      >
        + Tambah
      </button>
    </div>
  )
}

function CartItem({ item, onUpdateQty, onRemove }) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-cream-200 dark:border-dark-700 last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-dark-800 dark:text-cream-100 truncate">{item.productName}</p>
        <p className="text-xs text-dark-400 dark:text-cream-400">
          {item.size} · {formatRupiah(item.price)}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onUpdateQty(item.id, item.qty - 1)}
          className="w-7 h-7 rounded-lg bg-cream-200 dark:bg-dark-700 flex items-center justify-center hover:bg-brown-500 hover:text-white transition-all text-dark-600 dark:text-cream-300 font-bold text-lg leading-none"
        >−</button>
        <span className="w-6 text-center text-sm font-bold text-dark-800 dark:text-cream-100">{item.qty}</span>
        <button
          onClick={() => onUpdateQty(item.id, item.qty + 1)}
          className="w-7 h-7 rounded-lg bg-cream-200 dark:bg-dark-700 flex items-center justify-center hover:bg-brown-500 hover:text-white transition-all text-dark-600 dark:text-cream-300 font-bold text-lg leading-none"
        >+</button>
      </div>
      <div className="text-right min-w-0">
        <p className="text-sm font-bold text-dark-800 dark:text-cream-100 whitespace-nowrap">{formatRupiah(item.subtotal)}</p>
        <button
          onClick={() => onRemove(item.id)}
          className="text-xs text-red-400 hover:text-red-600 transition-colors"
        >Hapus</button>
      </div>
    </div>
  )
}

export default function TransactionPage() {
  const [products, setProducts]     = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch]         = useState('')
  const [catFilter, setCatFilter]   = useState('all')
  const [payModal, setPayModal]     = useState(false)
  const [payMethod, setPayMethod]   = useState('CASH')
  const [bayar, setBayar]           = useState('')
  const [processing, setProcessing] = useState(false)
  const [successModal, setSuccessModal] = useState(false)
  const [lastTx, setLastTx]         = useState(null)

  const cart = useCartStore()
  const { activeShift } = useShiftStore()

  const loadData = useCallback(async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        getProducts({ active: true }),
        getCategories(),
      ])
      setProducts(prodRes.data.data)
      setCategories(catRes.data.data)
    } catch (err) {
      toast.error('Gagal memuat data')
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
    const matchCat    = catFilter === 'all' || p.categoryId === parseInt(catFilter)
    return matchSearch && matchCat
  })

  const handlePay = async () => {
    if (!activeShift) {
      toast.error('Buka shift terlebih dahulu!')
      return
    }
    if (cart.items.length === 0) {
      toast.error('Keranjang kosong!')
      return
    }
    if (payMethod === 'CASH' && parseInt(bayar) < cart.getTotal()) {
      toast.error('Uang bayar kurang!')
      return
    }

    setProcessing(true)
    try {
      const payload = {
        shiftId: activeShift.id,
        paymentMethod: payMethod,
        diskon: cart.diskon,
        pajak: cart.pajak,
        bayar: payMethod === 'CASH' ? parseInt(bayar) : cart.getTotal(),
        items: cart.items.map(i => ({
          productId: i.productId,
          size: i.size,
          qty: i.qty,
        })),
      }
      const res = await createTransaction(payload)
      setLastTx(res.data.data)
      cart.clearCart()
      setPayModal(false)
      setSuccessModal(true)
      setBayar('')
      toast.success('Transaksi berhasil!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Transaksi gagal')
    } finally {
      setProcessing(false)
    }
  }

  const kembalian = payMethod === 'CASH' ? Math.max(0, parseInt(bayar || 0) - cart.getTotal()) : 0

  if (!activeShift) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center space-y-4">
        <div className="w-20 h-20 rounded-3xl bg-amber-100 dark:bg-amber-900/20 flex items-center justify-center">
          <span className="text-4xl">⏰</span>
        </div>
        <h2 className="text-xl font-bold text-dark-800 dark:text-cream-100">Shift Belum Dibuka</h2>
        <p className="text-dark-400 dark:text-cream-400 text-sm max-w-xs">
          Silakan buka shift terlebih dahulu sebelum memulai transaksi.
        </p>
        <a href="/shift" className="btn-primary">Ke Halaman Shift</a>
      </div>
    )
  }

  return (
    <div className="flex gap-4 h-full" style={{ height: 'calc(100vh - 120px)' }}>
      {/* Left — Products */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        {/* Search & Filter */}
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              className="input pl-10"
              placeholder="Cari menu..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              id="search-menu"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setCatFilter('all')}
              className={`btn text-xs px-3 py-2 ${catFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            >Semua</button>
            {categories.map(c => (
              <button
                key={c.id}
                onClick={() => setCatFilter(String(c.id))}
                className={`btn text-xs px-3 py-2 ${catFilter === String(c.id) ? 'btn-primary' : 'btn-secondary'}`}
              >{c.name}</button>
            ))}
          </div>
        </div>

        {/* Product grid */}
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-dark-300 dark:text-dark-500 text-sm">
              Tidak ada menu ditemukan
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {filtered.map(p => (
                <ProductCard key={p.id} product={p} onAdd={cart.addItem} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right — Cart */}
      <div className="w-80 xl:w-96 flex flex-col gap-0 card overflow-hidden flex-shrink-0">
        {/* Cart header */}
        <div className="px-5 py-4 border-b border-cream-200 dark:border-dark-700 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-dark-800 dark:text-cream-100">Keranjang</h3>
            <p className="text-xs text-dark-400 dark:text-cream-400">{cart.getTotalItems()} item</p>
          </div>
          {cart.items.length > 0 && (
            <button onClick={cart.clearCart} className="text-xs text-red-400 hover:text-red-600 transition-colors">
              Kosongkan
            </button>
          )}
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-5">
          {cart.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-center">
              <span className="text-4xl mb-2">🛒</span>
              <p className="text-dark-300 dark:text-dark-500 text-sm">Keranjang kosong</p>
            </div>
          ) : (
            cart.items.map(item => (
              <CartItem
                key={item.id}
                item={item}
                onUpdateQty={cart.updateQty}
                onRemove={cart.removeItem}
              />
            ))
          )}
        </div>

        {/* Diskon & Pajak */}
        {cart.items.length > 0 && (
          <div className="px-5 py-3 border-t border-cream-200 dark:border-dark-700 flex gap-2">
            <div className="flex-1">
              <label className="label text-xs">Diskon (Rp)</label>
              <input
                type="number"
                className="input py-1.5 text-xs"
                placeholder="0"
                value={cart.diskon || ''}
                onChange={e => cart.setDiskon(e.target.value)}
              />
            </div>
            <div className="flex-1">
              <label className="label text-xs">Pajak (%)</label>
              <input
                type="number"
                className="input py-1.5 text-xs"
                placeholder="0"
                value={cart.pajak || ''}
                onChange={e => cart.setPajak(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Summary */}
        <div className="px-5 py-4 border-t border-cream-200 dark:border-dark-700 space-y-2">
          <div className="flex justify-between text-sm text-dark-600 dark:text-cream-300">
            <span>Subtotal</span>
            <span>{formatRupiah(cart.getSubtotal())}</span>
          </div>
          {cart.diskon > 0 && (
            <div className="flex justify-between text-sm text-emerald-600">
              <span>Diskon</span>
              <span>-{formatRupiah(cart.diskon)}</span>
            </div>
          )}
          {cart.pajak > 0 && (
            <div className="flex justify-between text-sm text-dark-600 dark:text-cream-300">
              <span>Pajak ({cart.pajak}%)</span>
              <span>{formatRupiah(cart.getPajak())}</span>
            </div>
          )}
          <div className="flex justify-between font-black text-lg text-dark-900 dark:text-cream-100 pt-2 border-t border-cream-200 dark:border-dark-700">
            <span>Total</span>
            <span className="text-brown-500">{formatRupiah(cart.getTotal())}</span>
          </div>
          <button
            onClick={() => setPayModal(true)}
            disabled={cart.items.length === 0}
            className="btn-primary w-full mt-2 py-3 text-base"
            id="btn-bayar"
          >
            💳 Bayar
          </button>
        </div>
      </div>

      {/* Payment Modal */}
      <Modal open={payModal} onClose={() => setPayModal(false)} title="Proses Pembayaran">
        <div className="space-y-4">
          {/* Payment method */}
          <div>
            <label className="label">Metode Pembayaran</label>
            <div className="grid grid-cols-3 gap-2">
              {['CASH', 'QRIS', 'TRANSFER'].map(m => (
                <button
                  key={m}
                  onClick={() => setPayMethod(m)}
                  className={`py-3 rounded-xl border-2 text-sm font-bold transition-all ${
                    payMethod === m
                      ? 'border-brown-500 bg-brown-500 text-white'
                      : 'border-cream-300 dark:border-dark-600 text-dark-600 dark:text-cream-300 hover:border-brown-400'
                  }`}
                >
                  {m === 'CASH' ? '💵' : m === 'QRIS' ? '📱' : '🏦'}<br />{m}
                </button>
              ))}
            </div>
          </div>

          {/* Order summary */}
          <div className="p-4 rounded-xl bg-cream-100 dark:bg-dark-700 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-dark-500 dark:text-cream-400">Subtotal</span><span>{formatRupiah(cart.getSubtotal())}</span></div>
            {cart.diskon > 0 && <div className="flex justify-between text-emerald-600"><span>Diskon</span><span>-{formatRupiah(cart.diskon)}</span></div>}
            {cart.pajak > 0 && <div className="flex justify-between"><span className="text-dark-500 dark:text-cream-400">Pajak</span><span>{formatRupiah(cart.getPajak())}</span></div>}
            <div className="flex justify-between font-black text-base border-t border-cream-200 dark:border-dark-600 pt-2">
              <span>Total</span>
              <span className="text-brown-500">{formatRupiah(cart.getTotal())}</span>
            </div>
          </div>

          {/* Cash input */}
          {payMethod === 'CASH' && (
            <div>
              <label className="label">Uang Diterima</label>
              <input
                type="number"
                className="input text-lg font-bold"
                placeholder="Masukkan nominal"
                value={bayar}
                onChange={e => setBayar(e.target.value)}
                id="input-bayar"
              />
              {bayar && (
                <div className={`mt-2 p-3 rounded-xl text-sm font-bold ${
                  kembalian >= 0 ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' : 'bg-red-50 dark:bg-red-900/20 text-red-600'
                }`}>
                  {kembalian >= 0 ? `✅ Kembalian: ${formatRupiah(kembalian)}` : '❌ Uang kurang'}
                </div>
              )}
            </div>
          )}

          <button
            onClick={handlePay}
            disabled={processing}
            className="btn-primary w-full py-3 text-base"
            id="btn-konfirmasi-bayar"
          >
            {processing ? 'Memproses...' : `Konfirmasi Bayar ${formatRupiah(cart.getTotal())}`}
          </button>
        </div>
      </Modal>

      {/* Success Modal */}
      <Modal open={successModal} onClose={() => setSuccessModal(false)} title="✅ Transaksi Berhasil">
        {lastTx && (
          <div className="space-y-4 text-center">
            <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/20 flex items-center justify-center mx-auto">
              <span className="text-4xl">✅</span>
            </div>
            <div>
              <p className="text-2xl font-black text-dark-900 dark:text-cream-100">{formatRupiah(lastTx.total)}</p>
              <p className="text-dark-400 dark:text-cream-400 text-sm">#{lastTx.id} · {lastTx.paymentMethod}</p>
            </div>
            {lastTx.paymentMethod === 'CASH' && lastTx.kembalian > 0 && (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20">
                <p className="text-sm text-dark-500 dark:text-cream-400">Kembalian</p>
                <p className="text-2xl font-black text-emerald-600">{formatRupiah(lastTx.kembalian)}</p>
              </div>
            )}
            <button onClick={() => setSuccessModal(false)} className="btn-primary w-full py-3">
              Transaksi Baru
            </button>
          </div>
        )}
      </Modal>
    </div>
  )
}
