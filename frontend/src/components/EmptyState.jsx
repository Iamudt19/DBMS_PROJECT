import { AlertTriangle } from 'lucide-react'

export function EmptyState({ icon: Icon = AlertTriangle, title = 'No data', message = 'Nothing to show here yet.' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-dark-600 flex items-center justify-center mb-4">
        <Icon size={32} className="text-gray-500" />
      </div>
      <h3 className="text-gray-300 font-semibold mb-1">{title}</h3>
      <p className="text-gray-500 text-sm">{message}</p>
    </div>
  )
}
