import api from './axios'
import { getToken } from '../context/AuthContext'

export const reportsApi = {
  getSummary: () => api.get('/reports/summary'),
  getByType: () => api.get('/reports/by-type'),
  getBySeverity: () => api.get('/reports/by-severity'),
  getTrend: (days = 30) => api.get('/reports/trend', { params: { days } }),
  getResponseTimeTrend: () => api.get('/reports/response-time-trend'),
  exportCsv: () => {
    const token = getToken()
    const a = document.createElement('a')
    a.href = `/api/reports/export`
    // Use fetch with auth header
    fetch('/api/reports/export', {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => res.blob()).then(blob => {
      const url = URL.createObjectURL(blob)
      a.href = url
      a.download = 'incidents.csv'
      a.click()
      URL.revokeObjectURL(url)
    })
  },
}
