import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { incidentsApi } from '../api/incidents'
import { SeverityBadge, StatusBadge } from '../components/Badge'
import { TableSkeleton } from '../components/Skeleton'
import { EmptyState } from '../components/EmptyState'
import { AIAllocationModal } from '../components/AIAllocationModal'
import { format } from 'date-fns'
import { AlertTriangle, Filter, ChevronLeft, ChevronRight, X, Clock, MapPin, User, Brain } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const TYPES      = ['FIRE','FLOOD','EARTHQUAKE','CHEMICAL','MEDICAL','INFRASTRUCTURE','OTHER']
const SEVERITIES = ['CRITICAL','HIGH','MEDIUM','LOW']
const STATUSES   = ['ACTIVE','RESPONDING','MONITORING','RESOLVED']

export function IncidentsPage() {
  const [filters, setFilters]   = useState({ severity: '', status: '', type: '', page: 0, size: 15 })
  const [selected, setSelected] = useState(null)
  const [showAI, setShowAI]     = useState(false)
  const qc = useQueryClient()
  const { user } = useAuth()

  const { data, isLoading } = useQuery({
    queryKey: ['incidents', filters],
    queryFn: () => incidentsApi.getAll(filters).then(r => r.data),
  })

  const { data: logs } = useQuery({
    queryKey: ['incident-logs', selected?.id],
    queryFn: () => incidentsApi.getLogs(selected.id).then(r => r.data),
    enabled: !!selected,
  })

  const updateStatus = useMutation({
    mutationFn: ({ id, status }) => incidentsApi.updateStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['incidents'] })
      toast.success('Status updated')
    },
  })

  const deleteInc = useMutation({
    mutationFn: (id) => incidentsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['incidents'] })
      setSelected(null)
      toast.success('Incident deleted')
    },
  })

  const incidents  = data?.content || []
  const totalPages = data?.totalPages || 0

  const handleAIApplied = () => {
    qc.invalidateQueries({ queryKey: ['incidents'] })
    qc.invalidateQueries({ queryKey: ['incident-logs', selected?.id] })
    toast.success('AI allocation applied! Team assigned.')
    setShowAI(false)
  }

  return (
    <div className="space-y-6 relative">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Incident Management</h1>
          <p className="text-gray-400 text-sm mt-1">{data?.totalElements ?? 0} total incidents</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card flex flex-wrap gap-3 items-center">
        <Filter size={14} className="text-gray-400" />
        <select className="select w-36" value={filters.type} onChange={e => setFilters(f => ({...f, type: e.target.value, page: 0}))}>
          <option value="">All Types</option>
          {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select className="select w-36" value={filters.severity} onChange={e => setFilters(f => ({...f, severity: e.target.value, page: 0}))}>
          <option value="">All Severities</option>
          {SEVERITIES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="select w-36" value={filters.status} onChange={e => setFilters(f => ({...f, status: e.target.value, page: 0}))}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        {(filters.type || filters.severity || filters.status) && (
          <button className="btn-ghost text-xs" onClick={() => setFilters({ severity: '', status: '', type: '', page: 0, size: 15 })}>
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card p-0">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Title</th><th>Type</th><th>Severity</th><th>Status</th>
                <th>Location</th><th>Reported</th><th>Actions</th>
              </tr>
            </thead>
            {isLoading ? <TableSkeleton rows={8} cols={8} /> : (
              <tbody>
                {incidents.length === 0 ? (
                  <tr><td colSpan={8}><EmptyState icon={AlertTriangle} title="No incidents found" message="Adjust your filters or create a new incident." /></td></tr>
                ) : incidents.map(inc => (
                  <tr key={inc.id} className="cursor-pointer" onClick={() => setSelected(inc)}>
                    <td className="text-gray-500 font-mono text-xs">#{inc.id}</td>
                    <td className="font-medium text-white">{inc.title}</td>
                    <td><span className="text-xs bg-dark-500 text-gray-300 px-2 py-0.5 rounded">{inc.type}</span></td>
                    <td><SeverityBadge severity={inc.severity} /></td>
                    <td><StatusBadge status={inc.status} /></td>
                    <td className="text-gray-400 text-xs max-w-xs truncate">{inc.locationName}</td>
                    <td className="text-gray-500 text-xs">{format(new Date(inc.createdAt), 'MMM dd, HH:mm')}</td>
                    <td onClick={e => e.stopPropagation()}>
                      <select
                        className="text-xs bg-dark-600 border border-gray-700 rounded px-2 py-1 text-gray-300"
                        value={inc.status}
                        onChange={e => updateStatus.mutate({ id: inc.id, status: e.target.value })}
                      >
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
            <p className="text-xs text-gray-500">Page {filters.page + 1} of {totalPages}</p>
            <div className="flex gap-2">
              <button className="btn-ghost p-1" disabled={filters.page === 0}
                onClick={() => setFilters(f => ({...f, page: f.page - 1}))}>
                <ChevronLeft size={14} />
              </button>
              <button className="btn-ghost p-1" disabled={filters.page >= totalPages - 1}
                onClick={() => setFilters(f => ({...f, page: f.page + 1}))}>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Panel */}
      {selected && (
        <div className="detail-panel">
          <div className="flex items-center justify-between p-5 border-b border-gray-700">
            <h2 className="text-base font-semibold text-white">Incident #{selected.id}</h2>
            <button onClick={() => setSelected(null)} className="btn-ghost p-1">
              <X size={16} />
            </button>
          </div>
          <div className="p-5 space-y-4">
            <div>
              <h3 className="text-lg font-bold text-white">{selected.title}</h3>
              <p className="text-gray-400 text-sm mt-1">{selected.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><p className="label">Type</p><p className="text-sm text-gray-200">{selected.type}</p></div>
              <div><p className="label">Severity</p><SeverityBadge severity={selected.severity} /></div>
              <div><p className="label">Status</p><StatusBadge status={selected.status} /></div>
              <div><p className="label">Team</p><p className="text-sm text-gray-200">{selected.assignedTeamName || 'Unassigned'}</p></div>
            </div>
            {selected.locationName && (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <MapPin size={13} className="text-gray-500" />
                {selected.locationName}
              </div>
            )}
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <User size={13} className="text-gray-500" />
              {selected.reportedByName || 'Unknown'}
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Clock size={13} className="text-gray-500" />
              {format(new Date(selected.createdAt), 'PPP pp')}
            </div>

            {/* ── AI ALLOCATION BUTTON ─────────────────────────────── */}
            {selected.status !== 'RESOLVED' && (
              <button
                onClick={() => setShowAI(true)}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(79,70,229,0.2))',
                  border: '1px solid rgba(139,92,246,0.4)',
                  color: '#a78bfa',
                  fontWeight: 700,
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'all 0.2s',
                  letterSpacing: '0.3px'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, rgba(124,58,237,0.35), rgba(79,70,229,0.35))'
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(139,92,246,0.25)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(79,70,229,0.2))'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                <Brain size={16} />
                AI Resource Allocation
              </button>
            )}

            {/* Activity Log */}
            <div>
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Activity Log</h4>
              <div className="space-y-2">
                {(logs || []).map(log => (
                  <div key={log.id} className="text-xs border-l-2 border-gray-700 pl-3 py-1">
                    <p className="text-gray-200 font-medium">{log.action}</p>
                    <p className="text-gray-500 mt-0.5">{log.notes}</p>
                    <p className="text-gray-600 mt-0.5">{format(new Date(log.timestamp), 'MMM dd HH:mm')} · {log.performedBy}</p>
                  </div>
                ))}
              </div>
            </div>

            {(user?.role === 'ADMIN') && (
              <button
                onClick={() => deleteInc.mutate(selected.id)}
                className="btn-danger w-full justify-center text-xs mt-4"
              >
                Delete Incident
              </button>
            )}
          </div>
        </div>
      )}

      {/* AI Allocation Modal */}
      {showAI && selected && (
        <AIAllocationModal
          incident={selected}
          onClose={() => setShowAI(false)}
          onApplied={handleAIApplied}
        />
      )}
    </div>
  )
}
