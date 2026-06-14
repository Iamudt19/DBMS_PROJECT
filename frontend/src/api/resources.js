import api from './axios'

export const resourcesApi = {
  getAll: (params) => api.get('/resources', { params }),
  getAvailability: () => api.get('/resources/availability'),
  create: (data) => api.post('/resources', data),
  update: (id, data) => api.put(`/resources/${id}`, data),
  delete: (id) => api.delete(`/resources/${id}`),
}
