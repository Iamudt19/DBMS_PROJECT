import { useState } from 'react'
import { Modal } from './Modal'
import { useCreateIncident } from '../hooks/useIncidents'
import toast from 'react-hot-toast'

const TYPES = ['FIRE','FLOOD','EARTHQUAKE','CHEMICAL','MEDICAL','INFRASTRUCTURE','OTHER']
const SEVERITIES = ['CRITICAL','HIGH','MEDIUM','LOW']

export function NewIncidentModal({ isOpen, onClose }) {
  const [form, setForm] = useState({
    title: '', description: '', type: 'FIRE', severity: 'MEDIUM',
    locationName: '', latitude: '', longitude: ''
  })

  const create = useCreateIncident()
  const set = (k, v) => setForm(f => ({...f, [k]: v}))

  const handleSubmit = async (e) => {
    e.preventDefault()
    const lat = form.latitude ? parseFloat(form.latitude) : null
    const lng = form.longitude ? parseFloat(form.longitude) : null

    if (lat !== null && (lat < -90 || lat > 90)) {
      toast.error('Latitude must be between -90 and 90')
      return
    }
    if (lng !== null && (lng < -180 || lng > 180)) {
      toast.error('Longitude must be between -180 and 180')
      return
    }

    try {
      await create.mutateAsync({
        ...form,
        latitude: lat,
        longitude: lng,
      })
      toast.success('Incident created successfully')
      setForm({ title: '', description: '', type: 'FIRE', severity: 'MEDIUM', locationName: '', latitude: '', longitude: '' })
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create incident')
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Report New Incident">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Incident Title *</label>
          <input className="input" required value={form.title}
            placeholder="Brief description of the incident"
            onChange={e => set('title', e.target.value)} />
        </div>

        <div>
          <label className="label">Description</label>
          <textarea className="input min-h-[80px] resize-none" value={form.description}
            placeholder="Detailed information about the incident..."
            onChange={e => set('description', e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Incident Type *</label>
            <select className="select" value={form.type} onChange={e => set('type', e.target.value)}>
              {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Severity *</label>
            <select className="select" value={form.severity} onChange={e => set('severity', e.target.value)}>
              {SEVERITIES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="label">Location Name</label>
          <input className="input" value={form.locationName}
            placeholder="City, address, or landmark"
            onChange={e => set('locationName', e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Latitude (optional)</label>
            <input className="input" type="number" step="any" min="-90" max="90" value={form.latitude}
              placeholder="e.g. 40.7128"
              onChange={e => set('latitude', e.target.value)} />
          </div>
          <div>
            <label className="label">Longitude (optional)</label>
            <input className="input" type="number" step="any" min="-180" max="180" value={form.longitude}
              placeholder="e.g. -74.0060"
              onChange={e => set('longitude', e.target.value)} />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={create.isPending} className="btn-primary flex-1 justify-center">
            {create.isPending ? 'Creating...' : 'Create Incident'}
          </button>
          <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  )
}
