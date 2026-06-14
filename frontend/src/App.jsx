import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { Sidebar } from './components/Sidebar'
import { Topbar } from './components/Topbar'
import { useState } from 'react'
import { useWebSocket } from './hooks/useWebSocket'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'

// Pages
import { LoginPage } from './pages/Login'
import { DashboardPage } from './pages/Dashboard'
import { IncidentsPage } from './pages/Incidents'
import { TeamsPage } from './pages/Teams'
import { ResourcesPage } from './pages/Resources'
import { AlertsPage } from './pages/Alerts'
import { ReportsPage } from './pages/Reports'
import { NewIncidentModal } from './components/NewIncidentModal'

function Layout() {
  const [showNewIncident, setShowNewIncident] = useState(false)
  const qc = useQueryClient()

  useWebSocket({
    onIncident: (incident) => {
      qc.invalidateQueries({ queryKey: ['incidents'] })
      qc.invalidateQueries({ queryKey: ['reports'] })
      qc.invalidateQueries({ queryKey: ['teams'] })
      qc.invalidateQueries({ queryKey: ['resources'] })
      toast.success(`📍 Incident updated: ${incident.title}`, {
        style: { background: '#1a2035', color: '#f3f4f6', border: '1px solid #374151' }
      })
    },
    onAlert: (alert) => {
      qc.invalidateQueries({ queryKey: ['alerts'] })
      qc.invalidateQueries({ queryKey: ['reports'] })
      const colors = { CRITICAL: '#ef4444', HIGH: '#f59e0b', MEDIUM: '#3b82f6', LOW: '#22c55e' }
      toast(`🚨 ${alert.severity}: ${alert.message.slice(0, 80)}...`, {
        duration: 6000,
        style: {
          background: '#1a2035',
          color: '#f3f4f6',
          border: `1px solid ${colors[alert.severity] || '#374151'}`,
          borderRadius: '12px',
        }
      })
    },
    onResource: () => {
      qc.invalidateQueries({ queryKey: ['resources'] })
      qc.invalidateQueries({ queryKey: ['incidents'] })
      qc.invalidateQueries({ queryKey: ['reports'] })
    },
    onTeam: () => {
      qc.invalidateQueries({ queryKey: ['teams'] })
      qc.invalidateQueries({ queryKey: ['incidents'] })
      qc.invalidateQueries({ queryKey: ['reports'] })
    },
  })

  return (
    <div className="min-h-screen bg-dark-900">
      <Sidebar />
      <div style={{ marginLeft: 220 }}>
        <Topbar onNewIncident={() => setShowNewIncident(true)} />
        <main className="pt-14 min-h-screen">
          <div className="p-6">
            <Routes>
              <Route path="/"          element={<DashboardPage />} />
              <Route path="/incidents" element={<IncidentsPage />} />
              <Route path="/teams"     element={<TeamsPage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/alerts"    element={<AlertsPage />} />
              <Route path="/reports"   element={<ReportsPage />} />
            </Routes>
          </div>
        </main>
      </div>
      <NewIncidentModal isOpen={showNewIncident} onClose={() => setShowNewIncident(false)} />
    </div>
  )
}

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/*" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        } />
      </Routes>
    </AuthProvider>
  )
}
