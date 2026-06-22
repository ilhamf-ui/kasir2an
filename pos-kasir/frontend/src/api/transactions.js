import api from './axios'
export const createTransaction = (data)   => api.post('/transactions', data)
export const getTransactions   = (params) => api.get('/transactions', { params })
export const getTransaction    = (id)     => api.get(`/transactions/${id}`)
export const cancelTransaction = (id, data) => api.post(`/transactions/${id}/cancel`, data)
export const getAuditLogs      = (params) => api.get('/transactions/audit', { params })
