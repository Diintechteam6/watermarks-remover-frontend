import { useBackendHealth } from '../hooks/useBackendHealth.js'
import { cn } from '../lib/utils.js'

export default function BackendStatus({ className = '' }) {
  const { status, version } = useBackendHealth()
  const map = {
    checking: { dot: 'bg-amber-500', text: 'Connecting…' },
    online: { dot: 'bg-emerald-500', text: `API online${version ? ` · ${version}` : ''}` },
    offline: { dot: 'bg-rose-500', text: 'API offline' },
  }
  const s = map[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100/80 px-3 py-1 text-xs font-medium text-slate-700',
        className,
      )}
      title={status === 'offline' ? 'Start the Python service: python service/scripts/server.py' : 'Python backend status'}
    >
      <span className="relative flex h-2 w-2">
        {status === 'online' && <span className={cn('absolute inline-flex h-full w-full animate-ping rounded-full opacity-60', s.dot)} />}
        <span className={cn('relative inline-flex h-2 w-2 rounded-full', s.dot)} />
      </span>
      {s.text}
    </span>
  )
}
