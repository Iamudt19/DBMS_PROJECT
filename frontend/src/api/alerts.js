import api from './axios'

export const alertsApi = {
  getAll: (params) => api.get('/alerts', { params }),
  getUnread: () => api.get('/alerts/unread'),
  getCount: () => api.get('/alerts/count'),
  create: (data) => api.post('/alerts', data),
  acknowledge: (id) => api.patch(`/alerts/${id}/acknowledge`),
}
