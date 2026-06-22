export const formatRupiah = (value) => {
  if (value === null || value === undefined) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value)
}

export const formatDate = (dateStr, options = {}) => {
  if (!dateStr) return '-'
  const defaultOptions = {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    ...options,
  }
  return new Intl.DateTimeFormat('id-ID', defaultOptions).format(new Date(dateStr))
}

export const formatDateOnly = (dateStr) =>
  formatDate(dateStr, { day: '2-digit', month: 'short', year: 'numeric' })

export const formatTime = (dateStr) =>
  formatDate(dateStr, { hour: '2-digit', minute: '2-digit' })

export const formatNumber = (value) =>
  new Intl.NumberFormat('id-ID').format(value || 0)
