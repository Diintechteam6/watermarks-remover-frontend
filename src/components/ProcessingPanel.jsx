import { CheckCircle2, Loader2, XCircle } from 'lucide-react'
import { cn } from '../lib/utils.js'

export default function ProcessingPanel({ job, onCancel }) {
  if (!job) return null
  const pct = job.progress != null ? Math.round(job.progress * 100) : null
  const isRunning = job.status === 'queued' || job.status === 'processing'

  return (
    <div className="card p-5 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {isRunning && <Loader2 className="h-5 w-5 animate-spin text-[#EB3E1B]" />}
          {job.status === 'completed' && <CheckCircle2 className="h-5 w-5 text-black" />}
          {(job.status === 'failed' || job.status === 'cancelled') && (
            <XCircle className="h-5 w-5 text-[#EB3E1B]" />
          )}
          <div>
            <p className="text-sm font-semibold text-black capitalize">
              {job.status === 'processing' ? 'Processing video…' : job.status}
            </p>
            {job.elapsed != null && (
              <p className="text-xs text-black/65">{job.elapsed.toFixed(1)}s</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {pct != null && (
            <span className="font-mono text-sm font-bold text-[#EB3E1B] tabular-nums">{pct}%</span>
          )}
          {isRunning && (
            <button type="button" onClick={onCancel} className="btn-danger px-3 py-1.5 text-xs">
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-black/12">
        <div
          className="h-full rounded-full bg-[#EB3E1B] transition-all duration-300"
          style={{ width: `${pct ?? 20}%` }}
        />
      </div>

      {job.stages?.length > 0 && (
        <ul className="space-y-1.5 pt-1">
          {job.stages.map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between rounded-lg border border-black/10 bg-[#FAEBAA]/35 px-3 py-1.5 text-xs"
            >
              <span className="text-black">{s.label}</span>
              <span
                className={cn(
                  'font-semibold capitalize',
                  s.status === 'done' && 'text-black',
                  s.status === 'running' && 'text-[#EB3E1B]',
                  s.status === 'failed' && 'text-rose-700',
                  s.status === 'cancelled' && 'text-amber-700',
                  s.status === 'pending' && 'text-black/45',
                )}
              >
                {s.status}
              </span>
            </li>
          ))}
        </ul>
      )}

      {job.error && (
        <p className="rounded-xl border border-[#EB3E1B]/30 bg-[#EB3E1B]/10 px-3.5 py-2 text-xs text-black">
          {job.error}
        </p>
      )}
    </div>
  )
}
