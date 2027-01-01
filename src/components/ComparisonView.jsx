import { useRef, useState } from 'react'
import { Columns2, Download, Pause, Play, RotateCcw, SplitSquareHorizontal } from 'lucide-react'
import { cn, formatBytes } from '../lib/utils.js'

export default function ComparisonView({
  originalSrc,
  processedSrc,
  downloadUrl,
  upload,
  job,
  onReset,
}) {
  const [mode, setMode] = useState('slider')
  const [split, setSplit] = useState(50)
  const [playing, setPlaying] = useState(false)
  const origRef = useRef(null)
  const procRef = useRef(null)

  function togglePlay() {
    const a = origRef.current
    const b = procRef.current
    if (!a || !b) return
    if (a.paused) {
      b.currentTime = a.currentTime
      Promise.all([a.play(), b.play()]).catch(() => {})
      setPlaying(true)
    } else {
      a.pause()
      b.pause()
      setPlaying(false)
    }
  }

  function syncTime(from, to) {
    if (!from || !to) return
    if (Math.abs(from.currentTime - to.currentTime) > 0.15) {
      to.currentTime = from.currentTime
    }
  }

  return (
    <div className="space-y-4">
      <div className="card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-black">Processed Video Ready</h2>
            <p className="text-xs text-black/70">
              {formatBytes(upload?.size)} → {formatBytes(job?.output_size)}
              {job?.elapsed != null ? ` · ${job.elapsed.toFixed(1)}s` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-black/15 bg-[#FAEBAA]/45 p-1">
              <button
                type="button"
                onClick={() => setMode('slider')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                  mode === 'slider' ? 'bg-[#EB3E1B] text-white shadow-xs' : 'text-black/75 hover:text-black',
                )}
              >
                <SplitSquareHorizontal className="h-3.5 w-3.5" /> Slider
              </button>
              <button
                type="button"
                onClick={() => setMode('side')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                  mode === 'side' ? 'bg-[#EB3E1B] text-white shadow-xs' : 'text-black/75 hover:text-black',
                )}
              >
                <Columns2 className="h-3.5 w-3.5" /> Side by side
              </button>
            </div>

            <button type="button" onClick={togglePlay} className="btn-ghost px-3 py-2 text-xs">
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? 'Pause' : 'Play'}
            </button>

            <a href={downloadUrl} download className="btn-primary px-3.5 py-2 text-xs sm:px-4">
              <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Download MP4
            </a>
          </div>
        </div>

        {mode === 'slider' ? (
          <div className="flex justify-center overflow-hidden rounded-xl border border-black/15 bg-white">
            <div className="relative inline-block max-w-full">
              <video
                ref={procRef}
                src={processedSrc}
                playsInline
                loop
                muted
                onTimeUpdate={() => syncTime(procRef.current, origRef.current)}
                className="block max-h-[60vh] max-w-full w-auto h-auto"
              />
              <div
                className="pointer-events-none absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
              >
                <video
                  ref={origRef}
                  src={originalSrc}
                  playsInline
                  loop
                  muted
                  className="block max-h-[60vh] max-w-full w-auto h-auto"
                />
              </div>

              <span className="pointer-events-none absolute left-3 top-3 rounded-md border border-black/15 bg-white/90 px-2 py-1 text-[11px] font-semibold text-black">
                Original
              </span>
              <span className="pointer-events-none absolute right-3 top-3 rounded-md bg-[#EB3E1B] px-2 py-1 text-[11px] font-semibold text-white">
                Cleaned
              </span>

              <div
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
                style={{ left: `${split}%` }}
              />
              <input
                type="range"
                min={0}
                max={100}
                value={split}
                onChange={(e) => setSplit(Number(e.target.value))}
                aria-label="Comparison slider"
                className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
              />
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <span className="label">Original</span>
              <video
                ref={origRef}
                src={originalSrc}
                controls
                playsInline
                className="w-full rounded-xl border border-black/15 bg-white"
              />
            </div>
            <div className="space-y-1.5">
              <span className="label text-[#EB3E1B]">Cleaned</span>
              <video
                ref={procRef}
                src={processedSrc}
                controls
                playsInline
                className="w-full rounded-xl border border-[#EB3E1B]/40 bg-white"
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <button type="button" onClick={onReset} className="btn-ghost text-xs">
          <RotateCcw className="h-3.5 w-3.5" /> Edit regions or upload another
        </button>
      </div>
    </div>
  )
}
