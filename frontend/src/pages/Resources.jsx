import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { resourcesApi } from '../api/resources'
import { TableSkeleton } from '../components/Skeleton'
import { EmptyState } from '../components/EmptyState'
import { Modal } from '../components/Modal'
import { Package, Plus, Edit, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

function AvailabilityBar({ pct }) {
  const color = pct > 50 ? 'progress-green' : pct > 20 ? 'progress-amber' : 'progress-red'
  return (
    <div className="flex items-center gap-3">
      <div className="progress-bar flex-1">
        <div className={color} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      <span className="text-xs text-gray-400 w-10 text-right">{Math.round(pct)}%</span>
    </div>
  )
}

function ResourceForm({ initial, onSubmit, onClose }) {
  const [form, setForm] = useState(initial || { name: '', category: '', totalCount: 0, availableCount: 0, deployedCount: 0, unit: 'units' })
  const set = (k, v) => setForm(f => ({...f, [k]: v}))
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form) }} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Name</label><input className="input" required value={form.name} onChange={e => set('name', e.target.value)} /></div>
        <div><label className="label">Category</label><input className="input" required value={form.category} onChange={e => set('category', e.target.value)} /></div>
        <div><label className="label">Total Count</label><input className="input" type="number" min={0} value={form.totalCount} onChange={e => set('totalCount', +e.target.value)} /></div>
        <div><label className="label">Available</label><input className="input" type="number" min={0} value={form.availableCount} onChange={e => set('availableCount', +e.target.value)} /></div>
        <div><label className="label">Deployed</label><input className="input" type="number" min={0} value={form.deployedCount} onChange={e => set('deployedCount', +e.target.value)} /></div>
        <div><label className="label">Unit</label><input className="input" value={form.unit} onChange={e => set('unit', e.target.value)} /></div>
      </div>
      <div className="flex gap-2 pt-2">
        <button type="submit" className="btn-primary flex-1 justify-center">Save Resource</button>
        <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
      </div>
    </form>
  )
}

export function ResourcesPage() {
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const qc = useQueryClient()

  const { data: avail, isLoading } = useQuery({
    queryKey: ['resources', 'availability'],
    queryFn: () => resourcesApi.getAvailability().then(r => r.data),
  })

  const create = useMutation({
    mutationFn: resourcesApi.create,
    onSuccess: () => { qc.invalidateQueries({queryKey:['resources']}); setShowModal(false); toast.success('Resource added') },
  })
  const update = useMutation({
    mutationFn: ({ id, ...data }) => resourcesApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({queryKey:['resources']}); setEditing(null); toast.success('Resource updated') },
  })
  const remove = useMutation({
    mutationFn: resourcesApi.delete,
    onSuccess: () => { qc.invalidateQueries({queryKey:['resources']}); toast.success('Resource removed') },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Resource Inventory</h1>
          <p className="text-gray-400 text-sm mt-1">Track availability and deployment status</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={14} /> Add Resource
        </button>
      </div>

      <div className="card p-0">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Resource</th><th>Category</th><th>Total</th>
                <th>Available</th><th>Deployed</th><th>Availability</th><th>Actions</th>
              </tr>
            </thead>
            {isLoading ? <TableSkeleton rows={6} cols={7} /> : (
              <tbody>
                {(avail || []).length === 0
                  ? <tr><td colSpan={7}><EmptyState icon={Package} title="No resources" message="Add resources to track." /></td></tr>
                  : (avail || []).map(r => (
                  <tr key={r.id}>
                    <td className="font-medium text-white">{r.name}</td>
                    <td><span className="text-xs bg-dark-500 text-gray-300 px-2 py-0.5 rounded">{r.category}</span></td>
                    <td className="text-gray-300">{r.total} <span className="text-gray-500 text-xs">{r.unit}</span></td>
                    <td className="text-green-400 font-medium">{r.available}</td>
                    <td className="text-amber-400 font-medium">{r.deployed}</td>
                    <td className="min-w-32"><AvailabilityBar pct={r.availabilityPct} /></td>
                    <td>
                      <div className="flex gap-1">
                        <button className="btn-ghost p-1" onClick={() => setEditing(r)}><Edit size={13} /></button>
                        <button className="btn-danger p-1" onClick={() => remove.mutate(r.id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Resource">
        <ResourceForm onSubmit={create.mutate} onClose={() => setShowModal(false)} />
      </Modal>
      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title="Edit Resource">
        {editing && <ResourceForm initial={editing} onSubmit={d => update.mutate({...d, id: editing.id})} onClose={() => setEditing(null)} />}
      </Modal>
    </div>
  )
}
