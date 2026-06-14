import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { teamsApi } from '../api/teams'
import { TeamStatusBadge } from '../components/Badge'
import { CardSkeleton } from '../components/Skeleton'
import { EmptyState } from '../components/EmptyState'
import { Modal } from '../components/Modal'
import { Users, Plus, Edit, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

function CapacityBar({ current, total }) {
  const pct = total > 0 ? (current / total) * 100 : 0
  const color = pct > 80 ? 'progress-red' : pct > 50 ? 'progress-amber' : 'progress-green'
  return (
    <div className="mt-2">
      <div className="flex justify-between text-xs text-gray-400 mb-1">
        <span>Deployed</span>
        <span>{current}/{total}</span>
      </div>
      <div className="progress-bar">
        <div className={color} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
    </div>
  )
}

function TeamForm({ initial, onSubmit, onClose }) {
  const [form, setForm] = useState(initial || { name: '', type: '', leadName: '', contact: '', status: 'STANDBY', capacity: 10, currentLoad: 0 })
  const set = (k, v) => setForm(f => ({...f, [k]: v}))
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form) }} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Team Name</label><input className="input" required value={form.name} onChange={e => set('name', e.target.value)} /></div>
        <div><label className="label">Type</label><input className="input" required value={form.type} onChange={e => set('type', e.target.value)} placeholder="e.g. Search & Rescue" /></div>
        <div><label className="label">Lead Name</label><input className="input" required value={form.leadName} onChange={e => set('leadName', e.target.value)} /></div>
        <div><label className="label">Contact</label><input className="input" required value={form.contact} onChange={e => set('contact', e.target.value)} /></div>
        <div><label className="label">Status</label>
          <select className="select" value={form.status} onChange={e => set('status', e.target.value)}>
            {['STANDBY','DEPLOYED','UNAVAILABLE'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div><label className="label">Capacity</label><input className="input" type="number" min={1} value={form.capacity} onChange={e => set('capacity', +e.target.value)} /></div>
        <div><label className="label">Current Load</label><input className="input" type="number" min={0} value={form.currentLoad} onChange={e => set('currentLoad', +e.target.value)} /></div>
      </div>
      <div className="flex gap-2 pt-2">
        <button type="submit" className="btn-primary flex-1 justify-center">Save Team</button>
        <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
      </div>
    </form>
  )
}

export function TeamsPage() {
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['teams'],
    queryFn: () => teamsApi.getAll().then(r => r.data),
  })

  const create = useMutation({
    mutationFn: teamsApi.create,
    onSuccess: () => { qc.invalidateQueries({queryKey:['teams']}); setShowModal(false); toast.success('Team created') },
  })
  const update = useMutation({
    mutationFn: ({ id, ...data }) => teamsApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({queryKey:['teams']}); setEditing(null); toast.success('Team updated') },
  })
  const remove = useMutation({
    mutationFn: teamsApi.delete,
    onSuccess: () => { qc.invalidateQueries({queryKey:['teams']}); toast.success('Team removed') },
  })

  const teams = data?.content || []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Response Teams</h1>
          <p className="text-gray-400 text-sm mt-1">{teams.length} teams registered</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={14} /> Add Team
        </button>
      </div>

      {isLoading ? <CardSkeleton count={4} /> : (
        teams.length === 0
          ? <EmptyState icon={Users} title="No teams" message="Add your first response team." />
          : <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {teams.map(team => (
                <div key={team.id} className="card">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-white">{team.name}</h3>
                      <p className="text-xs text-gray-400">{team.type}</p>
                    </div>
                    <TeamStatusBadge status={team.status} />
                  </div>
                  <div className="space-y-1 text-xs text-gray-400">
                    <p><span className="text-gray-500">Lead:</span> {team.leadName}</p>
                    <p><span className="text-gray-500">Contact:</span> {team.contact}</p>
                  </div>
                  <CapacityBar current={team.currentLoad} total={team.capacity} />
                  <div className="flex gap-2 mt-4">
                    <button className="btn-secondary flex-1 justify-center text-xs py-1.5"
                      onClick={() => setEditing(team)}>
                      <Edit size={12} /> Edit
                    </button>
                    <button className="btn-danger flex-1 justify-center text-xs py-1.5"
                      onClick={() => remove.mutate(team.id)}>
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Response Team">
        <TeamForm onSubmit={create.mutate} onClose={() => setShowModal(false)} />
      </Modal>

      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title="Edit Team">
        {editing && <TeamForm initial={editing} onSubmit={d => update.mutate({...d, id: editing.id})} onClose={() => setEditing(null)} />}
      </Modal>
    </div>
  )
}
