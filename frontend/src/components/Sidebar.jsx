import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, AlertTriangle, Users, Package,
  Bell, BarChart3, Shield, LogOut
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { to: '/',          icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/incidents', icon: AlertTriangle,   label: 'Incidents' },
  { to: '/teams',     icon: Users,           label: 'Teams' },
  { to: '/resources', icon: Package,         label: 'Resources' },
  { to: '/alerts',    icon: Bell,            label: 'Alerts' },
  { to: '/reports',   icon: BarChart3,       label: 'Reports' },
]

export function Sidebar() {
  const { user, logout } = useAuth()

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-800">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center">
          <Shield size={16} className="text-white" />
        </div>
        <div>
          <div className="text-sm font-bold text-white">CrisisHub</div>
          <div className="text-xs text-gray-500">DMS v1.0</div>
        </div>
      </div>

      {/* User info */}
      <div className="px-4 py-3 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-xs font-bold text-white">
            {user?.name?.charAt(0)}
          </div>
          <div className="overflow-hidden">
            <div className="text-xs font-medium text-gray-200 truncate">{user?.name}</div>
            <div className="text-xs text-gray-500">{user?.role}</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="py-3 flex-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-gray-800">
        <button onClick={logout} className="sidebar-link w-full text-left">
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
