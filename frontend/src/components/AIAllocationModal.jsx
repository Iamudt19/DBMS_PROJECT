import { useState } from 'react'
import { getAIRecommendation, applyAIAllocation } from '../api/ai'
import { useAuth } from '../context/AuthContext'
import { Brain, Zap, Users, Package, CheckCircle, AlertTriangle, X, ChevronRight, Loader2 } from 'lucide-react'

const SEVERITY_COLOR = {
  CRITICAL: '#ef4444',
  HIGH:     '#f97316',
  MEDIUM:   '#eab308',
  LOW:      '#22c55e',
}

function ScoreBar({ score }) {
  const color = score >= 70 ? '#22c55e' : score >= 40 ? '#eab308' : '#ef4444'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '80px' }}>
      <div style={{
        flex: 1, height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '99px', overflow: 'hidden'
      }}>
        <div style={{
          width: `${score}%`, height: '100%',
          background: color, borderRadius: '99px',
          transition: 'width 0.6s ease'
        }} />
      </div>
      <span style={{ fontSize: '11px', color, fontWeight: 600, minWidth: '28px' }}>{score}%</span>
    </div>
  )
}

export function AIAllocationModal({ incident, onClose, onApplied }) {
  const { user } = useAuth()
  const canApply = user?.role === 'ADMIN' || user?.role === 'OPERATOR'

  const [result, setResult]     = useState(null)
  const [loading, setLoading]   = useState(false)
  const [applying, setApplying] = useState(false)
  const [error, setError]       = useState('')
  const [applied, setApplied]   = useState(false)

  const fetchRecommendation = async () => {
    setLoading(true); setError('')
    try {
      const data = await getAIRecommendation(incident.id)
      setResult(data)
    } catch (e) {
      setError(e.response?.data?.message || 'AI analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const handleApply = async () => {
    setApplying(true); setError('')
    try {
      const data = await applyAIAllocation(incident.id)
      setResult(data)
      setApplied(true)
      if (onApplied) onApplied(data)
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to apply allocation')
    } finally {
      setApplying(false)
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
    }} onClick={e => e.target === e.currentTarget && onClose()}>

      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
        border: '1px solid rgba(139,92,246,0.3)',
        borderRadius: '20px', width: '100%', maxWidth: '680px',
        maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 25px 60px rgba(139,92,246,0.25)'
      }}>

        {/* Header */}
        <div style={{
          padding: '24px 28px 20px',
          borderBottom: '1px solid rgba(139,92,246,0.15)',
          background: 'linear-gradient(90deg, rgba(139,92,246,0.1) 0%, transparent 100%)',
          display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '44px', height: '44px', borderRadius: '12px',
              background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 20px rgba(124,58,237,0.4)'
            }}>
              <Brain size={22} color="white" />
            </div>
            <div>
              <h2 style={{ margin: 0, color: 'white', fontSize: '17px', fontWeight: 700 }}>
                AI Resource Allocation
              </h2>
              <p style={{ margin: '2px 0 0', color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>
                {incident.title}
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
            color: 'rgba(255,255,255,0.6)', width: '32px', height: '32px',
            borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '24px 28px' }}>

          {/* Incident info chips */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
            {[
              { label: incident.type,     color: '#818cf8' },
              { label: incident.severity, color: SEVERITY_COLOR[incident.severity] || '#888' },
              { label: incident.status,   color: '#34d399' },
            ].map(chip => (
              <span key={chip.label} style={{
                padding: '4px 12px', borderRadius: '99px', fontSize: '12px', fontWeight: 600,
                background: `${chip.color}20`, color: chip.color,
                border: `1px solid ${chip.color}40`
              }}>{chip.label}</span>
            ))}
          </div>

          {/* Analyse button */}
          {!result && !loading && (
            <button onClick={fetchRecommendation} style={{
              width: '100%', padding: '14px', borderRadius: '12px', cursor: 'pointer',
              background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
              border: 'none', color: 'white', fontWeight: 700, fontSize: '15px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
              boxShadow: '0 4px 20px rgba(124,58,237,0.4)',
              transition: 'transform 0.15s', letterSpacing: '0.3px'
            }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <Brain size={18} />
              Run AI Analysis
            </button>
          )}

          {/* Loading */}
          {loading && (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <Loader2 size={36} color="#7c3aed" style={{ animation: 'spin 1s linear infinite' }} />
              <p style={{ color: 'rgba(255,255,255,0.5)', marginTop: '12px' }}>
                Analysing incident and scoring resources...
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '12px', borderRadius: '10px',
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)'
            }}>
              <AlertTriangle size={15} color="#ef4444" />
              <span style={{ color: '#ef4444', fontSize: '13px' }}>{error}</span>
            </div>
          )}

          {/* Results */}
          {result && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

              {/* Applied banner */}
              {applied && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '12px 16px', borderRadius: '10px',
                  background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)'
                }}>
                  <CheckCircle size={18} color="#22c55e" />
                  <span style={{ color: '#22c55e', fontWeight: 600, fontSize: '14px' }}>
                    Team successfully assigned by AI!
                  </span>
                </div>
              )}

              {/* Confidence meter */}
              <div style={{
                padding: '16px 20px', borderRadius: '14px',
                background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', fontWeight: 600 }}>
                    AI Confidence Score
                  </span>
                  <span style={{
                    color: result.confidenceScore >= 70 ? '#22c55e' : result.confidenceScore >= 40 ? '#eab308' : '#ef4444',
                    fontWeight: 800, fontSize: '18px'
                  }}>
                    {result.confidenceScore}%
                  </span>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${result.confidenceScore}%`, height: '100%',
                    background: 'linear-gradient(90deg, #7c3aed, #06b6d4)',
                    borderRadius: '99px', transition: 'width 0.8s ease'
                  }} />
                </div>
              </div>

              {/* Recommended Team */}
              {result.recommendedTeam && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                    <Users size={16} color="#818cf8" />
                    <span style={{ color: '#818cf8', fontSize: '13px', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                      Recommended Team
                    </span>
                  </div>
                  <div style={{
                    padding: '16px', borderRadius: '12px',
                    background: 'rgba(129,140,248,0.08)', border: '1px solid rgba(129,140,248,0.2)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                      <div>
                        <p style={{ margin: 0, color: 'white', fontWeight: 700, fontSize: '15px' }}>
                          {result.recommendedTeam.teamName}
                        </p>
                        <p style={{ margin: '3px 0 0', color: 'rgba(255,255,255,0.45)', fontSize: '12px' }}>
                          {result.recommendedTeam.teamType} · {result.recommendedTeam.availableSlots} slots free
                        </p>
                      </div>
                      <span style={{
                        padding: '3px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 700,
                        background: result.recommendedTeam.status === 'STANDBY' ? 'rgba(34,197,94,0.15)' : 'rgba(234,179,8,0.15)',
                        color: result.recommendedTeam.status === 'STANDBY' ? '#22c55e' : '#eab308',
                        border: `1px solid ${result.recommendedTeam.status === 'STANDBY' ? 'rgba(34,197,94,0.3)' : 'rgba(234,179,8,0.3)'}`
                      }}>
                        {result.recommendedTeam.status}
                      </span>
                    </div>
                    <ScoreBar score={result.recommendedTeam.score} />
                    <p style={{ margin: '8px 0 0', color: 'rgba(255,255,255,0.4)', fontSize: '11px', fontStyle: 'italic' }}>
                      {result.recommendedTeam.matchReason}
                    </p>
                  </div>
                </div>
              )}

              {/* Recommended Resources */}
              {result.recommendedResources?.length > 0 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                    <Package size={16} color="#34d399" />
                    <span style={{ color: '#34d399', fontSize: '13px', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                      Recommended Resources
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {result.recommendedResources.map(r => (
                      <div key={r.resourceId} style={{
                        padding: '12px 16px', borderRadius: '10px',
                        background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.15)',
                        display: 'flex', alignItems: 'center', gap: '12px'
                      }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: 'white', fontWeight: 600, fontSize: '13px' }}>{r.resourceName}</span>
                            <span style={{
                              padding: '2px 10px', borderRadius: '99px', fontSize: '11px',
                              background: 'rgba(52,211,153,0.15)', color: '#34d399',
                              fontWeight: 700, border: '1px solid rgba(52,211,153,0.3)'
                            }}>
                              Deploy: {r.suggestedQuantity}
                            </span>
                          </div>
                          <div style={{ marginTop: '6px' }}>
                            <ScoreBar score={r.score} />
                          </div>
                          <p style={{ margin: '4px 0 0', color: 'rgba(255,255,255,0.35)', fontSize: '11px' }}>
                            {r.availableCount} available · {r.matchReason}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Reasoning */}
              {result.reasoning?.length > 0 && (
                <details style={{ cursor: 'pointer' }}>
                  <summary style={{
                    color: 'rgba(255,255,255,0.4)', fontSize: '12px', userSelect: 'none',
                    listStyle: 'none', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px'
                  }}>
                    <ChevronRight size={14} />
                    View AI Reasoning ({result.reasoning.length} steps)
                  </summary>
                  <div style={{
                    padding: '12px', borderRadius: '10px',
                    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)'
                  }}>
                    {result.reasoning.map((r, i) => (
                      <p key={i} style={{ margin: '0 0 4px', color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>
                        {i + 1}. {r}
                      </p>
                    ))}
                  </div>
                </details>
              )}

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                <button onClick={fetchRecommendation} style={{
                  flex: 1, padding: '11px', borderRadius: '10px', cursor: 'pointer',
                  background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.3)',
                  color: '#a78bfa', fontWeight: 600, fontSize: '13px'
                }}>
                  Re-analyse
                </button>
                {canApply && !applied && (
                  <button onClick={handleApply} disabled={applying} style={{
                    flex: 2, padding: '11px', borderRadius: '10px', cursor: applying ? 'not-allowed' : 'pointer',
                    background: applying ? 'rgba(34,197,94,0.1)' : 'linear-gradient(135deg, #059669, #047857)',
                    border: 'none', color: 'white', fontWeight: 700, fontSize: '13px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                    boxShadow: applying ? 'none' : '0 4px 15px rgba(5,150,105,0.3)',
                    opacity: applying ? 0.7 : 1
                  }}>
                    {applying ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : <Zap size={15} />}
                    {applying ? 'Applying...' : 'Apply AI Allocation'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
