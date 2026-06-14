import { useQuery } from '@tanstack/react-query'
import { reportsApi } from '../api/reports'
import { CardSkeleton } from '../components/Skeleton'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts'
import { Download, Activity, AlertTriangle, CheckCircle, Clock } from 'lucide-react'

const SEVERITY_COLORS = { CRITICAL: '#ef4444', HIGH: '#f59e0b', MEDIUM: '#3b82f6', LOW: '#22c55e' }
const TYPE_COLORS = ['#ef4444','#f59e0b','#3b82f6','#22c55e','#a855f7','#06b6d4','#f97316']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-dark-600 border border-gray-700 rounded-lg p-3 text-xs shadow-xl">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((p, i) => <p key={i} style={{ color: p.color }} className="font-semibold">{p.name}: {p.value}</p>)}
    </div>
  )
}

function KpiCard({ icon: Icon, label, value, color }) {
  return (
    <div className="kpi-card" style={{ color }}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-400 mb-1 font-medium uppercase tracking-wider">{label}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
        </div>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
          <Icon size={20} style={{ color }} />
        </div>
      </div>
    </div>
  )
}

export function ReportsPage() {
  const { data: summary, isLoading: sl } = useQuery({ queryKey: ['reports','summary'], queryFn: () => reportsApi.getSummary().then(r => r.data) })
  const { data: byType }     = useQuery({ queryKey: ['reports','byType'],    queryFn: () => reportsApi.getByType().then(r => r.data) })
  const { data: bySeverity } = useQuery({ queryKey: ['reports','bySeverity'], queryFn: () => reportsApi.getBySeverity().then(r => r.data) })
  const { data: trend }      = useQuery({ queryKey: ['reports','trend'],      queryFn: () => reportsApi.getTrend(30).then(r => r.data) })
  const { data: rtTrend }    = useQuery({ queryKey: ['reports','rtTrend'],    queryFn: () => reportsApi.getResponseTimeTrend().then(r => r.data) })

  const pieData = (bySeverity || []).map(d => ({
    name: d.severity,
    value: Number(d.count),
    color: SEVERITY_COLORS[d.severity] || '#6b7280'
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Analytics & Reports</h1>
          <p className="text-gray-400 text-sm mt-1">Comprehensive incident statistics and trends</p>
        </div>
        <button className="btn-secondary" onClick={reportsApi.exportCsv}>
          <Download size={14} /> Export CSV
        </button>
      </div>

      {/* KPI Cards */}
      {sl ? <CardSkeleton count={4} /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard icon={Activity}     label="Total Incidents"   value={summary?.totalIncidents ?? 0}   color="#ef4444" />
          <KpiCard icon={AlertTriangle} label="Active"            value={summary?.activeIncidents ?? 0}  color="#f59e0b" />
          <KpiCard icon={CheckCircle}  label="Resolved"          value={summary?.resolvedIncidents ?? 0} color="#22c55e" />
          <KpiCard icon={Clock}        label="Avg Resolution"    value={`${summary?.avgResolutionMinutes ?? 0}m`} color="#3b82f6" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar: By Type */}
        <div className="card">
          <h3 className="text-sm font-semibold text-white mb-4">Incidents by Type</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={byType || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2035" />
              <XAxis dataKey="type" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#ef4444" radius={[4,4,0,0]}>
                {(byType || []).map((_, i) => <Cell key={i} fill={TYPE_COLORS[i % TYPE_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie: By Severity */}
        <div className="card">
          <h3 className="text-sm font-semibold text-white mb-4">Distribution by Severity</h3>
          <div className="flex items-center">
            <ResponsiveContainer width="60%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                  {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 flex-1">
              {pieData.map(d => (
                <div key={d.name} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                  <span className="text-xs text-gray-400 flex-1">{d.name}</span>
                  <span className="text-xs font-semibold text-white">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Line: 30-day trend */}
        <div className="card">
          <h3 className="text-sm font-semibold text-white mb-4">30-Day Incident Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2035" />
              <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#6b7280' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="count" stroke="#ef4444" strokeWidth={2} dot={false} name="Incidents" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Line: Response time */}
        <div className="card">
          <h3 className="text-sm font-semibold text-white mb-4">Response Time Trend (minutes)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={rtTrend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2035" />
              <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#6b7280' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="avgMinutes" stroke="#3b82f6" strokeWidth={2} dot={false} name="Avg Minutes" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
