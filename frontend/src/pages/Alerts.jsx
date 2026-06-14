import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { alertsApi } from '../api/alerts'
import { TableSkeleton } from '../components/Skeleton'
import { EmptyState } from '../components/EmptyState'
import { Bell, CheckCheck, Filter } from 'lucide-react'
import { format } from 'date-fns'
import { SeverityBadge } from '../components/Badge'
import toast from 'react-hot-toast'

export function AlertsPage() {
  const [filter, setFilter] = useState('')
  const [page, setPage] = useState(0)
  const qc = useQueryClient()

  const params = { page, size: 20, ...(filter !== '' ? { acknowledged: filter === 'unread' ? false : true } : {}) }

  const { data, isLoading } = useQuery({
    queryKey: ['alerts', params],
    queryFn: () => alertsApi.getAll(params).then(r => r.data),
  })

  const ack = useMutation({
    mutationFn: alertsApi.acknowledge,
    onSuccess: () => { qc.invalidateQueries({queryKey:['alerts']}); toast.success('Alert acknowledged') },
  })

  const alerts = data?.content || []
  const totalPages = data?.totalPages || 0

  const severityColor = (s) => ({ CRITICAL: 'text-red-400', HIGH: 'text-amber-400', MEDIUM: 'text-blue-400', LOW: 'text-green-400' }[s] || 'text-gray-400')
  const typeIcon = (t) => ({ SYSTEM: '⚙️', EMAIL: '📧', PUSH: '📱', SMS: '💬' }[t] || '🔔')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Alert Center</h1>
          <p className="text-gray-400 text-sm mt-1">{data?.totalElements ?? 0} total alerts</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card flex items-center gap-3">
        <Filter size={14} className="text-gray-400" />
        {['', 'unread', 'read'].map(f => (
          <button key={f} onClick={() => { setFilter(f); setPage(0) }}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
              filter === f ? 'bg-red-900/30 text-red-400 border border-red-900/50' : 'text-gray-400 hover:text-white'
            }`}>
            {f === '' ? 'All' : f === 'unread' ? '🔴 Unread' : '✅ Read'}
          </button>
        ))}
      </div>

      <div className="card p-0">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Type</th><th>Severity</th><th>Message</th><th>Incident</th>
                <th>Time</th><th>Status</th><th>Action</th>
              </tr>
            </thead>
            {isLoading ? <TableSkeleton rows={8} cols={7} /> : (
              <tbody>
                {alerts.length === 0
                  ? <tr><td colSpan={7}><EmptyState icon={Bell} title="No alerts" message="All quiet — no alerts match your filter." /></td></tr>
                  : alerts.map(a => (
                  <tr key={a.id}>
                    <td><span className="text-base">{typeIcon(a.type)}</span></td>
                    <td><SeverityBadge severity={a.severity} /></td>
                    <td className="max-w-sm">
                      <p className="text-sm text-gray-200 line-clamp-2">{a.message}</p>
                    </td>
                    <td className="text-gray-400 text-xs">{a.incidentTitle || '—'}</td>
                    <td className="text-gray-500 text-xs">{format(new Date(a.sentAt), 'MMM dd HH:mm')}</td>
                    <td>
                      {a.acknowledged
                        ? <span className="inline-flex items-center gap-1 text-xs text-green-400"><CheckCheck size={12} /> ACK</span>
                        : <span className="inline-flex items-center gap-1 text-xs text-amber-400">● Pending</span>
                      }
                    </td>
                    <td>
                      {!a.acknowledged && (
                        <button className="btn-ghost text-xs py-1" onClick={() => ack.mutate(a.id)}>
                          Acknowledge
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
            <p className="text-xs text-gray-500">Page {page + 1} of {totalPages}</p>
            <div className="flex gap-2">
              <button className="btn-ghost text-xs" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Prev</button>
              <button className="btn-ghost text-xs" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
