export function SeverityBadge({ severity }) {
  const classes = {
    CRITICAL: 'badge-critical',
    HIGH: 'badge-high',
    MEDIUM: 'badge-medium',
    LOW: 'badge-low',
  }
  return <span className={classes[severity] || 'badge'}>{severity}</span>
}

export function StatusBadge({ status }) {
  const config = {
    ACTIVE:      { dot: 'status-active',     label: 'Active',      cls: 'text-red-400' },
    RESPONDING:  { dot: 'status-responding', label: 'Responding',  cls: 'text-amber-400' },
    MONITORING:  { dot: 'status-monitoring', label: 'Monitoring',  cls: 'text-blue-400' },
    RESOLVED:    { dot: 'status-resolved',   label: 'Resolved',    cls: 'text-green-400' },
  }
  const c = config[status] || { dot: 'status-dot bg-gray-500', label: status, cls: 'text-gray-400' }
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${c.cls}`}>
      <span className={c.dot} />
      {c.label}
    </span>
  )
}

export function TeamStatusBadge({ status }) {
  const classes = {
    STANDBY: 'badge-low',
    DEPLOYED: 'badge-medium',
    UNAVAILABLE: 'badge-high',
  }
  return <span className={classes[status] || 'badge'}>{status}</span>
}
