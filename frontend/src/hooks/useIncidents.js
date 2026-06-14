import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { incidentsApi } from '../api/incidents'

export function useIncidents(params) {
  return useQuery({
    queryKey: ['incidents', params],
    queryFn: () => incidentsApi.getAll(params).then(r => r.data),
  })
}

export function useIncident(id) {
  return useQuery({
    queryKey: ['incident', id],
    queryFn: () => incidentsApi.getById(id).then(r => r.data),
    enabled: !!id,
  })
}

export function useIncidentLogs(id) {
  return useQuery({
    queryKey: ['incident-logs', id],
    queryFn: () => incidentsApi.getLogs(id).then(r => r.data),
    enabled: !!id,
  })
}

export function useCreateIncident() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => incidentsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['incidents'] })
      qc.invalidateQueries({ queryKey: ['reports'] })
    },
  })
}

export function useUpdateIncidentStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }) => incidentsApi.updateStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['incidents'] })
      qc.invalidateQueries({ queryKey: ['reports'] })
      qc.invalidateQueries({ queryKey: ['teams'] })
      qc.invalidateQueries({ queryKey: ['resources'] })
    },
  })
}

export function useDeleteIncident() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => incidentsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['incidents'] })
      qc.invalidateQueries({ queryKey: ['reports'] })
      qc.invalidateQueries({ queryKey: ['teams'] })
      qc.invalidateQueries({ queryKey: ['resources'] })
    },
  })
}
