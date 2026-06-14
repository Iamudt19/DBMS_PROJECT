import api from './axios'

export const getAIRecommendation = (incidentId) =>
  api.get(`/ai/recommend/${incidentId}`).then(r => r.data)

export const applyAIAllocation = (incidentId) =>
  api.post(`/ai/apply/${incidentId}`).then(r => r.data)
