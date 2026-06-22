import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { getUsers, createUser, updateUser, deleteUser } from '../api/users'
import Modal from '../components/ui/Modal'

const emptyForm = { username: '', name: '', password: '', role: 'KASIR', active: true }
const roleBadge = { OWNER: 'badge-brown', ADMIN: 'badge-blue', KASIR: 'badge-green' }
const roleLabel = { OWNER: '👑 Owner', ADMIN: '🛡 Admin', KASIR: '👤 Kasir' }

export default function UsersPage() {
  const [users,  setUsers]  = useState([])
  const [modal,  setModal]  = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [form,   setForm]   = useState(emptyForm)
  const [loading, setLoading] = useState(false)
  const [deleteModal, setDeleteModal] = useState(null)

  const load = useCallback(async () => {
    try {
      const res = await getUsers()
      setUsers(res.data.data)
    } catch {
      toast.error('Gagal memuat data')
    }
  }, [])

  useEffect(() => { load() }, [load])

  const openAdd  = () => { setEditItem(null); setForm(emptyForm); setModal(true) }
  const openEdit = (u) => {
    setEditItem(u)
    setForm({ username: u.username, name: u.name, password: '', role: u.role, active: u.active })
    setModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.username || !form.name || !form.role || (!editItem && !form.password)) {
      toast.error('Semua field wajib diisi')
      return
    }
    setLoading(true)
    try {
      const payload = { ...form }
      if (editItem && !payload.password) delete payload.password
      if (editItem) {
        await updateUser(editItem.id, payload)
        toast.success('User diupdate')
      } else {
        await createUser(payload)
        toast.success('User ditambahkan')
      }
      setModal(false)
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    try {
      await deleteUser(deleteModal.id)
      toast.success('User dinonaktifkan')
      setDeleteModal(null)
      load()
    } catch {
      toast.error('Gagal menonaktifkan user')
    }
  }

  const stats = {
    total:  users.length,
    active: users.filter(u => u.active).length,
    owner:  users.filter(u => u.role === 'OWNER').length,
    admin:  users.filter(u => u.role === 'ADMIN').length,
    kasir:  users.filter(u => u.role === 'KASIR').length,
  }

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total User', value: stats.total },
          { label: 'Aktif',      value: stats.active },
          { label: 'Owner',      value: stats.owner },
          { label: 'Kasir',      value: stats.kasir },
        ].map(s => (
          <div key={s.label} className="card p-4 text-center">
            <p className="text-2xl font-black text-dark-900 dark:text-cream-100">{s.value}</p>
            <p className="text-xs text-dark-400 dark:text-cream-400">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="font-bold text-dark-800 dark:text-cream-100">Daftar Pengguna</h2>
        <button onClick={openAdd} className="btn-primary" id="btn-tambah-user">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Tambah User
        </button>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Nama</th>
              <th>Username</th>
              <th>Role</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-dark-300 dark:text-dark-500">Belum ada data</td></tr>
            ) : users.map((u, i) => (
              <tr key={u.id}>
                <td className="text-dark-400">{i + 1}</td>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-brown-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-sm font-bold uppercase">{u.name?.[0]}</span>
                    </div>
                    <div>
                      <p className="font-medium text-dark-800 dark:text-cream-100">{u.name}</p>
                    </div>
                  </div>
                </td>
                <td className="font-mono text-sm">{u.username}</td>
                <td><span className={roleBadge[u.role] || 'badge-gray'}>{roleLabel[u.role]}</span></td>
                <td>
                  <span className={u.active ? 'badge-green' : 'badge-red'}>
                    {u.active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(u)} className="btn-ghost py-1.5 px-3 text-xs" id={`btn-edit-user-${u.id}`}>Edit</button>
                    <button onClick={() => setDeleteModal(u)} className="btn-danger py-1.5 px-3 text-xs" id={`btn-del-user-${u.id}`}>Nonaktifkan</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editItem ? 'Edit Pengguna' : 'Tambah Pengguna'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Nama Lengkap</label>
            <input type="text" className="input" placeholder="Contoh: Kasir Satu" value={form.name} onChange={e => setForm({...form, name: e.target.value})} id="input-user-name" />
          </div>
          <div>
            <label className="label">Username</label>
            <input type="text" className="input" placeholder="Contoh: kasir1" value={form.username} onChange={e => setForm({...form, username: e.target.value})} id="input-user-username" />
          </div>
          <div>
            <label className="label">{editItem ? 'Password Baru (kosongkan jika tidak diubah)' : 'Password'}</label>
            <input type="password" className="input" placeholder="••••••••" value={form.password} onChange={e => setForm({...form, password: e.target.value})} id="input-user-password" />
          </div>
          <div>
            <label className="label">Role</label>
            <select className="input" value={form.role} onChange={e => setForm({...form, role: e.target.value})} id="input-user-role">
              <option value="KASIR">Kasir</option>
              <option value="ADMIN">Admin</option>
              <option value="OWNER">Owner</option>
            </select>
          </div>
          {editItem && (
            <div className="flex items-center gap-3">
              <input type="checkbox" id="chk-user-active" checked={form.active} onChange={e => setForm({...form, active: e.target.checked})} className="w-4 h-4 rounded" />
              <label htmlFor="chk-user-active" className="text-sm font-medium text-dark-700 dark:text-cream-200">Akun Aktif</label>
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Batal</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1" id="btn-simpan-user">
              {loading ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Deactivate confirm */}
      <Modal open={!!deleteModal} onClose={() => setDeleteModal(null)} title="Nonaktifkan User" size="sm">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center mx-auto">
            <span className="text-3xl">⚠️</span>
          </div>
          <p className="text-dark-700 dark:text-cream-200">
            Nonaktifkan akun <strong>{deleteModal?.name}</strong>?
          </p>
          <div className="flex gap-3">
            <button onClick={() => setDeleteModal(null)} className="btn-secondary flex-1">Batal</button>
            <button onClick={handleDelete} className="btn-danger flex-1">Nonaktifkan</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
