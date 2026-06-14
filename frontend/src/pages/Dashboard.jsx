import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, CheckCircle2, Clock, Users, TrendingUp, Activity } from 'lucide-react'
import { reportsApi } from '../api/reports'
import { incidentsApi } from '../api/incidents'
import { SeverityBadge, StatusBadge } from '../components/Badge'
import { CardSkeleton, TableSkeleton } from '../components/Skeleton'
import { format } from 'date-fns'
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

function KpiCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="kpi-card" style={{ color }}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-400 mb-1 font-medium uppercase tracking-wider">{label}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
          {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
        </div>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
          <Icon size={20} style={{ color }} />
        </div>
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-dark-600 border border-gray-700 rounded-lg p-3 text-xs">
      <p className="text-gray-400 mb-1">{label}</p>
      <p className="text-white font-semibold">{payload[0].value} incidents</p>
    </div>
  )
}

export function DashboardPage() {
  const { data: summary, isLoading: sumLoading } = useQuery({
    queryKey: ['reports', 'summary'],
    queryFn: () => reportsApi.getSummary().then(r => r.data),
  })

  const { data: trendData, isLoading: trendLoading } = useQuery({
    queryKey: ['reports', 'trend'],
    queryFn: () => reportsApi.getTrend(14).then(r => r.data),
  })

  const { data: recentData, isLoading: recentLoading } = useQuery({
    queryKey: ['incidents', 'recent'],
    queryFn: () => incidentsApi.getRecent().then(r => r.data),
  })

  const { data: bySeverity, isLoading: sevLoading } = useQuery({
    queryKey: ['reports', 'bySeverity'],
    queryFn: () => reportsApi.getBySeverity().then(r => r.data),
  })

  const sevMap = (bySeverity || []).reduce((acc, curr) => {
    acc[curr.severity] = curr.count
    return acc
  }, {})

  const severityItems = [
    { label: 'CRITICAL', color: '#ef4444', count: sevMap['CRITICAL'] ?? 0 },
    { label: 'HIGH',     color: '#f59e0b', count: sevMap['HIGH'] ?? 0 },
    { label: 'MEDIUM',   color: '#3b82f6', count: sevMap['MEDIUM'] ?? 0 },
    { label: 'LOW',      color: '#22c55e', count: sevMap['LOW'] ?? 0 },
  ]

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Operations Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">Real-time situational awareness across all active incidents</p>
      </div>

      {/* KPI Cards */}
      {sumLoading ? <CardSkeleton count={4} /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard icon={Activity}     label="Total Incidents"    value={summary?.totalIncidents ?? 0}   color="#ef4444" sub="All time" />
          <KpiCard icon={AlertTriangle} label="Active Now"          value={summary?.activeIncidents ?? 0}  color="#f59e0b" sub="Requiring attention" />
          <KpiCard icon={CheckCircle2} label="Resolved"            value={summary?.resolvedIncidents ?? 0} color="#22c55e" sub="Successfully closed" />
          <KpiCard icon={Clock}        label="Avg Response"         value={`${summary?.avgResolutionMinutes ?? 0}m`} color="#3b82f6" sub="Resolution time" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Chart */}
        <div className="card lg:col-span-2">
          <h3 className="text-sm font-semibold text-white mb-4">14-Day Incident Trend</h3>
          {trendLoading ? (
            <div className="skeleton h-48 rounded-xl" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6b7280' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="count" stroke="#ef4444" fill="url(#colorInc)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Quick stats */}
        <div className="card">
          <h3 className="text-sm font-semibold text-white mb-4">Severity Breakdown</h3>
          <div className="space-y-3">
            {severityItems.map(({ label, color, count }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                <span className="text-xs text-gray-400 flex-1">{label}</span>
                <span className="text-xs font-semibold text-white">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Incidents Table */}
      <div className="card">
        <h3 className="text-sm font-semibold text-white mb-4">Recent Incidents</h3>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Title</th><th>Type</th><th>Severity</th><th>Status</th><th>Location</th><th>Time</th>
              </tr>
            </thead>
            {recentLoading ? <TableSkeleton rows={5} cols={7} /> : (
              <tbody>
                {(recentData || []).map(inc => (
                  <tr key={inc.id}>
                    <td className="text-gray-500 font-mono text-xs">#{inc.id}</td>
                    <td className="font-medium text-white max-w-xs truncate">{inc.title}</td>
                    <td><span className="text-xs text-gray-400 bg-dark-500 px-2 py-0.5 rounded">{inc.type}</span></td>
                    <td><SeverityBadge severity={inc.severity} /></td>
                    <td><StatusBadge status={inc.status} /></td>
                    <td className="text-gray-400 text-xs max-w-xs truncate">{inc.locationName}</td>
                    <td className="text-gray-500 text-xs">{format(new Date(inc.createdAt), 'MMM dd HH:mm')}</td>
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
      </div>
    </div>
  )
}
