import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { getProducts, createProduct, updateProduct, deleteProduct } from '../api/products'
import { getCategories, createCategory } from '../api/categories'
import { formatRupiah } from '../utils/format'
import Modal from '../components/ui/Modal'

const emptyForm = { name: '', categoryId: '', priceM: '', priceL: '', active: true }

export default function ProductsPage() {
  const [products, setProducts]       = useState([])
  const [categories, setCategories]   = useState([])
  const [search, setSearch]           = useState('')
  const [catFilter, setCatFilter]     = useState('all')
  const [modal, setModal]             = useState(false)
  const [editItem, setEditItem]       = useState(null)
  const [form, setForm]               = useState(emptyForm)
  const [loading, setLoading]         = useState(false)
  const [deleteModal, setDeleteModal] = useState(null)

  const load = useCallback(async () => {
    try {
      const [pRes, cRes] = await Promise.all([getProducts(), getCategories()])
      setProducts(pRes.data.data)
      setCategories(cRes.data.data)
    } catch {
      toast.error('Gagal memuat data')
    }
  }, [])

  useEffect(() => { load() }, [load])

  const openAdd  = () => { setEditItem(null); setForm(emptyForm); setModal(true) }
  const openEdit = (p) => {
    setEditItem(p)
    setForm({ name: p.name, categoryId: p.categoryId, priceM: p.priceM, priceL: p.priceL, active: p.active })
    setModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.categoryId || !form.priceM || !form.priceL) {
      toast.error('Semua field wajib diisi')
      return
    }
    setLoading(true)
    try {
      if (editItem) {
        await updateProduct(editItem.id, form)
        toast.success('Produk diupdate')
      } else {
        await createProduct(form)
        toast.success('Produk ditambahkan')
      }
      setModal(false)
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan')
    } finally {
      setLoading(false)
    }
  }

  const handleToggle = async (p) => {
    try {
      await updateProduct(p.id, { active: !p.active })
      toast.success(p.active ? 'Produk dinonaktifkan' : 'Produk diaktifkan')
      load()
    } catch {
      toast.error('Gagal mengubah status')
    }
  }

  const handleDelete = async () => {
    try {
      await deleteProduct(deleteModal.id)
      toast.success('Produk dihapus')
      setDeleteModal(null)
      load()
    } catch {
      toast.error('Gagal menghapus produk')
    }
  }

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
    const matchCat    = catFilter === 'all' || p.categoryId === parseInt(catFilter)
    return matchSearch && matchCat
  })

  const roleBadge = { Minuman: 'badge-blue', Makanan: 'badge-brown', Snack: 'badge-yellow' }

  return (
    <div className="space-y-4">
      {/* Header bar */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2 flex-wrap flex-1">
          <div className="relative min-w-48">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              className="input pl-10 py-2"
              placeholder="Cari produk..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select
            className="input w-auto py-2"
            value={catFilter}
            onChange={e => setCatFilter(e.target.value)}
          >
            <option value="all">Semua Kategori</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <button onClick={openAdd} className="btn-primary" id="btn-tambah-produk">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Tambah Menu
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card p-4 text-center">
          <p className="text-2xl font-black text-dark-900 dark:text-cream-100">{products.length}</p>
          <p className="text-xs text-dark-400 dark:text-cream-400">Total Menu</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-black text-emerald-600">{products.filter(p => p.active).length}</p>
          <p className="text-xs text-dark-400 dark:text-cream-400">Aktif</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-black text-red-400">{products.filter(p => !p.active).length}</p>
          <p className="text-xs text-dark-400 dark:text-cream-400">Nonaktif</p>
        </div>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Nama Menu</th>
              <th>Kategori</th>
              <th>Harga M</th>
              <th>Harga L</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-12 text-dark-300 dark:text-dark-500">Tidak ada data</td></tr>
            ) : filtered.map((p, i) => (
              <tr key={p.id}>
                <td className="text-dark-400">{i + 1}</td>
                <td className="font-medium">{p.name}</td>
                <td>
                  <span className={roleBadge[p.category?.name] || 'badge-gray'}>
                    {p.category?.name}
                  </span>
                </td>
                <td className="font-mono">{formatRupiah(p.priceM)}</td>
                <td className="font-mono">{formatRupiah(p.priceL)}</td>
                <td>
                  <button
                    onClick={() => handleToggle(p)}
                    className={`badge cursor-pointer transition-all ${p.active ? 'badge-green hover:bg-red-100 hover:text-red-700' : 'badge-red hover:bg-emerald-100 hover:text-emerald-700'}`}
                  >
                    {p.active ? 'Aktif' : 'Nonaktif'}
                  </button>
                </td>
                <td>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEdit(p)}
                      className="btn-ghost py-1.5 px-3 text-xs"
                      id={`btn-edit-${p.id}`}
                    >Edit</button>
                    <button
                      onClick={() => setDeleteModal(p)}
                      className="btn-danger py-1.5 px-3 text-xs"
                      id={`btn-del-${p.id}`}
                    >Hapus</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editItem ? 'Edit Menu' : 'Tambah Menu'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Nama Menu</label>
            <input type="text" className="input" placeholder="Contoh: Teh Original" value={form.name} onChange={e => setForm({...form, name: e.target.value})} id="input-nama-menu" />
          </div>
          <div>
            <label className="label">Kategori</label>
            <select className="input" value={form.categoryId} onChange={e => setForm({...form, categoryId: e.target.value})} id="input-kategori">
              <option value="">Pilih Kategori</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Harga M (Rp)</label>
              <input type="number" className="input" placeholder="3000" value={form.priceM} onChange={e => setForm({...form, priceM: e.target.value})} id="input-harga-m" />
            </div>
            <div>
              <label className="label">Harga L (Rp)</label>
              <input type="number" className="input" placeholder="5000" value={form.priceL} onChange={e => setForm({...form, priceL: e.target.value})} id="input-harga-l" />
            </div>
          </div>
          {editItem && (
            <div className="flex items-center gap-3">
              <input type="checkbox" id="chk-active" checked={form.active} onChange={e => setForm({...form, active: e.target.checked})} className="w-4 h-4 rounded" />
              <label htmlFor="chk-active" className="text-sm font-medium text-dark-700 dark:text-cream-200">Produk Aktif</label>
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Batal</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1" id="btn-simpan-produk">
              {loading ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteModal} onClose={() => setDeleteModal(null)} title="Hapus Menu" size="sm">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center mx-auto">
            <span className="text-3xl">🗑️</span>
          </div>
          <p className="text-dark-700 dark:text-cream-200">
            Hapus <strong>{deleteModal?.name}</strong>? Produk akan dinonaktifkan.
          </p>
          <div className="flex gap-3">
            <button onClick={() => setDeleteModal(null)} className="btn-secondary flex-1">Batal</button>
            <button onClick={handleDelete} className="btn-danger flex-1">Hapus</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
