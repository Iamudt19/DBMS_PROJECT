import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { alertsApi } from '../api/alerts'

export function useUnreadAlerts() {
  return useQuery({
    queryKey: ['alerts', 'unread'],
    queryFn: () => alertsApi.getUnread().then(r => r.data),
    refetchInterval: 30000,
  })
}

export function useAcknowledgeAlert() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => alertsApi.acknowledge(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['alerts'] })
    },
  })
}
