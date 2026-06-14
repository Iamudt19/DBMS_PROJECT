import { Bell, Plus, Clock } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUnreadAlerts, useAcknowledgeAlert } from '../hooks/useAlerts'
import { format } from 'date-fns'

export function Topbar({ onNewIncident }) {
  const [time, setTime] = useState(new Date())
  const [showAlerts, setShowAlerts] = useState(false)
  const navigate = useNavigate()
  const { data: unreadAlerts = [] } = useUnreadAlerts()
  const acknowledge = useAcknowledgeAlert()

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const severityColor = (s) => ({
    CRITICAL: 'text-red-400',
    HIGH: 'text-amber-400',
    MEDIUM: 'text-blue-400',
    LOW: 'text-green-400',
  }[s] || 'text-gray-400')

  return (
    <header className="h-14 bg-dark-800/80 backdrop-blur-sm border-b border-gray-800 flex items-center justify-between px-6 fixed top-0 right-0 z-20"
            style={{ left: 220 }}>
      {/* Left: live indicator */}
      <div className="live-indicator">
        <span className="live-dot" />
        <span>LIVE MONITORING</span>
      </div>

      {/* Right: clock, alerts, new incident */}
      <div className="flex items-center gap-4">
        {/* Clock */}
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Clock size={13} />
          {format(time, 'HH:mm:ss')} · {format(time, 'MMM dd, yyyy')}
        </div>

        {/* Alert bell */}
        <div className="relative">
          <button
            onClick={() => setShowAlerts(v => !v)}
            className="relative p-2 rounded-lg text-gray-400 hover:text-white hover:bg-dark-600 transition-colors"
          >
            <Bell size={18} />
            {unreadAlerts.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {unreadAlerts.length > 9 ? '9+' : unreadAlerts.length}
              </span>
            )}
          </button>

          {/* Alert dropdown */}
          {showAlerts && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-dark-700 border border-gray-700 rounded-xl shadow-2xl z-50 max-h-96 overflow-y-auto">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
                <span className="text-sm font-semibold text-white">Alerts</span>
                <button
                  onClick={() => { navigate('/alerts'); setShowAlerts(false) }}
                  className="text-xs text-red-400 hover:text-red-300"
                >
                  View all
                </button>
              </div>
              {unreadAlerts.length === 0 ? (
                <div className="px-4 py-8 text-center text-gray-500 text-sm">No unread alerts</div>
              ) : (
                unreadAlerts.slice(0, 8).map(alert => (
                  <div key={alert.id} className="px-4 py-3 border-b border-gray-800/50 hover:bg-dark-600/50">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <span className={`text-xs font-semibold ${severityColor(alert.severity)}`}>
                          {alert.severity}
                        </span>
                        <p className="text-xs text-gray-300 mt-0.5 line-clamp-2">{alert.message}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {format(new Date(alert.sentAt), 'HH:mm · MMM dd')}
                        </p>
                      </div>
                      <button
                        onClick={() => acknowledge.mutate(alert.id)}
                        className="text-xs text-gray-500 hover:text-green-400 whitespace-nowrap"
                      >
                        ✓ ACK
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* New Incident CTA */}
        <button onClick={onNewIncident} className="btn-primary text-xs px-3 py-1.5">
          <Plus size={14} />
          New Incident
        </button>
      </div>
    </header>
  )
}
