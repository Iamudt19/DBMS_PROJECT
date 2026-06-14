import api from './axios'

export const incidentsApi = {
  getAll: (params) => api.get('/incidents', { params }),
  getRecent: () => api.get('/incidents/recent'),
  getById: (id) => api.get(`/incidents/${id}`),
  getLogs: (id) => api.get(`/incidents/${id}/logs`),
  create: (data) => api.post('/incidents', data),
  update: (id, data) => api.put(`/incidents/${id}`, data),
  updateStatus: (id, status) => api.patch(`/incidents/${id}/status`, null, { params: { status } }),
  assignTeam: (id, teamId) => api.post(`/incidents/${id}/assign-team`, null, { params: { teamId } }),
  assignResource: (id, data) => api.post(`/incidents/${id}/assign-resource`, data),
  delete: (id) => api.delete(`/incidents/${id}`),
}
