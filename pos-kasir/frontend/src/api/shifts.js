import api from './axios'
export const openShift     = (data)   => api.post('/shifts/open', data)
export const closeShift    = (data)   => api.post('/shifts/close', data)
export const getActiveShift= ()       => api.get('/shifts/active')
export const getShifts     = (params) => api.get('/shifts', { params })
export const getShift      = (id)     => api.get(`/shifts/${id}`)
