import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Shield, Mail, Lock, AlertCircle, Eye, EyeOff } from 'lucide-react'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState('VIEWER')
  const [isRegister, setIsRegister] = useState(false)
  const [showPwd, setShowPwd] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (isRegister) {
        await register(name, email, password, role)
      } else {
        await login(email, password)
      }
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || (isRegister ? 'Registration failed. Please check inputs.' : 'Invalid credentials. Try admin@dms.gov / password123'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4" style={{
      background: 'radial-gradient(ellipse at 50% 0%, rgba(220,38,38,0.15) 0%, transparent 60%), #0a0f1e'
    }}>
      {/* Background grid */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
        backgroundSize: '40px 40px'
      }} />

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-red-600 to-red-900 mb-4 shadow-2xl shadow-red-900/50">
            <Shield size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">CrisisHub DMS</h1>
          <p className="text-gray-400 text-sm mt-1">Disaster Management System</p>
        </div>

        {/* Card */}
        <div className="bg-dark-700 border border-gray-800 rounded-2xl p-8 shadow-2xl">
          <h2 className="text-lg font-semibold text-white mb-6">
            {isRegister ? 'Create an account' : 'Sign in to continue'}
          </h2>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-950/50 border border-red-900/50 mb-4">
              <AlertCircle size={15} className="text-red-400 shrink-0" />
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="label">Full Name</label>
                <div className="relative">
                  <Shield size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="John Doe"
                    className="input pl-9"
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <label className="label">Email address</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="admin@dms.gov"
                  className="input pl-9"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  id="password"
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="password123"
                  className="input pl-9 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                >
                  {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {isRegister && (
              <div>
                <label className="label">System Role</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  className="select"
                  required
                >
                  <option value="VIEWER">VIEWER (Read-only access)</option>
                  <option value="OPERATOR">OPERATOR (Create & edit incidents)</option>
                  <option value="ADMIN">ADMIN (Full permissions)</option>
                </select>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  {isRegister ? 'Creating Account...' : 'Authenticating...'}
                </span>
              ) : isRegister ? 'Register & Log In' : 'Sign In'}
            </button>
          </form>

          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => {
                setIsRegister(v => !v)
                setError('')
              }}
              className="text-sm text-red-500 hover:text-red-400 font-medium transition-colors"
            >
              {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
            </button>
          </div>

          {/* Demo credentials */}
          <div className="mt-6 p-4 bg-dark-800 rounded-xl border border-gray-800">
            <p className="text-xs font-semibold text-gray-400 mb-2">Demo Credentials</p>
            <div className="space-y-1">
              {[
                ['admin@dms.gov', 'ADMIN'],
                ['operator@dms.gov', 'OPERATOR'],
                ['viewer@dms.gov', 'VIEWER'],
              ].map(([e, r]) => (
                <button key={e} onClick={() => { setEmail(e); setPassword('password123'); setIsRegister(false); }}
                  className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-dark-600 transition-colors">
                  <span className="text-xs text-gray-300">{e}</span>
                  <span className="ml-2 text-xs text-gray-500">({r})</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
