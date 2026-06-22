import api from './axios'
export const getDashboard   = ()       => api.get('/reports/dashboard')
export const getDaily       = (params) => api.get('/reports/daily', { params })
export const getMonthly     = (params) => api.get('/reports/monthly', { params })
export const exportDaily    = (params) => api.get('/reports/export/daily', { params, responseType: 'blob' })
