import { useEffect, useRef, useState } from 'react'
import { Pause, Play, Plus, Trash2, Volume2, VolumeX } from 'lucide-react'
import { cn, formatTime } from '../lib/utils.js'

const MIN_BOX = 8

function clampRegion(r, vw, vh) {
  const w = Math.max(MIN_BOX, Math.min(Math.round(r.width), vw - 2))
  const h = Math.max(MIN_BOX, Math.min(Math.round(r.height), vh - 2))
  const x = Math.max(1, Math.min(Math.round(r.x), vw - w - 1))
  const y = Math.max(1, Math.min(Math.round(r.y), vh - h - 1))
  return { x, y, width: w, height: h }
}

const HANDLES = ['nw', 'ne', 'sw', 'se', 'n', 's', 'e', 'w']

export default function WatermarkEditor({
  videoSrc,
  probe,
  regions,
  selectedIndex,
  onSelectIndex,
  onChangeRegions,
  maxRegions = 8,
  disabled = false,
}) {
  const videoRef = useRef(null)
  const overlayRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(probe?.duration || 0)
  const [dragState, setDragState] = useState(null)

  const vw = probe?.width || 1280
  const vh = probe?.height || 720

  useEffect(() => {
    setPlaying(false)
    setCurrentTime(0)
    setDuration(probe?.duration || 0)
  }, [videoSrc, probe])

  function toVideoCoords(clientX, clientY) {
    const rect = overlayRef.current.getBoundingClientRect()
    const rx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    const ry = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))
    return { x: rx * vw, y: ry * vh }
  }

  function onOverlayPointerDown(e) {
    if (disabled || e.button !== 0) return
    if (e.target !== overlayRef.current) return
    if (regions.length >= maxRegions) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const pt = toVideoCoords(e.clientX, e.clientY)
    setDragState({ mode: 'draw', start: pt, current: pt })
  }

  function startBoxAction(e, index, mode, handle = null) {
    if (disabled || e.button !== 0) return
    e.stopPropagation()
    overlayRef.current?.setPointerCapture(e.pointerId)
    onSelectIndex(index)
    const pt = toVideoCoords(e.clientX, e.clientY)
    setDragState({
      mode,
      handle,
      index,
      originPt: pt,
      originBox: { ...regions[index] },
    })
  }

  function onOverlayPointerMove(e) {
    if (!dragState) return
    const pt = toVideoCoords(e.clientX, e.clientY)
    if (dragState.mode === 'draw') {
      setDragState((d) => ({ ...d, current: pt }))
      return
    }
    const dx = pt.x - dragState.originPt.x
    const dy = pt.y - dragState.originPt.y
    const b = dragState.originBox
    let next = { ...b }

    if (dragState.mode === 'move') {
      next.x = b.x + dx
      next.y = b.y + dy
    } else if (dragState.mode === 'resize') {
      const h = dragState.handle
      if (h.includes('e')) next.width = Math.max(MIN_BOX, b.width + dx)
      if (h.includes('s')) next.height = Math.max(MIN_BOX, b.height + dy)
      if (h.includes('w')) {
        const right = b.x + b.width
        const nx = Math.min(b.x + dx, right - MIN_BOX)
        next.x = nx
        next.width = right - nx
      }
      if (h.includes('n')) {
        const bottom = b.y + b.height
        const ny = Math.min(b.y + dy, bottom - MIN_BOX)
        next.y = ny
        next.height = bottom - ny
      }
    }

    const clamped = clampRegion(next, vw, vh)
    onChangeRegions(regions.map((r, i) => (i === dragState.index ? clamped : r)))
  }

  function onOverlayPointerUp(e) {
    if (!dragState) return
    if (overlayRef.current?.hasPointerCapture?.(e.pointerId)) {
      overlayRef.current.releasePointerCapture(e.pointerId)
    }
    if (dragState.mode === 'draw') {
      const x = Math.min(dragState.start.x, dragState.current.x)
      const y = Math.min(dragState.start.y, dragState.current.y)
      const width = Math.abs(dragState.current.x - dragState.start.x)
      const height = Math.abs(dragState.current.y - dragState.start.y)
      if (width >= MIN_BOX && height >= MIN_BOX) {
        const box = clampRegion({ x, y, width, height }, vw, vh)
        const next = [...regions, box]
        onChangeRegions(next)
        onSelectIndex(next.length - 1)
      }
    }
    setDragState(null)
  }

  function addPresetBox() {
    if (regions.length >= maxRegions) return
    const w = Math.max(40, Math.round(vw * 0.18))
    const h = Math.max(24, Math.round(vh * 0.1))
    const box = clampRegion({ x: vw - w - 24, y: vh - h - 24, width: w, height: h }, vw, vh)
    const next = [...regions, box]
    onChangeRegions(next)
    onSelectIndex(next.length - 1)
  }

  function removeRegion(idx) {
    const next = regions.filter((_, i) => i !== idx)
    onChangeRegions(next)
    onSelectIndex(Math.max(0, Math.min(selectedIndex, next.length - 1)))
  }

  function togglePlay() {
    const v = videoRef.current
    if (!v) return
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }

  const draftBox =
    dragState?.mode === 'draw'
      ? {
          x: Math.min(dragState.start.x, dragState.current.x),
          y: Math.min(dragState.start.y, dragState.current.y),
          width: Math.abs(dragState.current.x - dragState.start.x),
          height: Math.abs(dragState.current.y - dragState.start.y),
        }
      : null

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-black/70">
          Drag on video to select watermark ({regions.length}/{maxRegions})
        </p>
        <button
          type="button"
          onClick={addPresetBox}
          disabled={disabled || regions.length >= maxRegions}
          className="btn-ghost px-3 py-1.5 text-xs"
        >
          <Plus className="h-3.5 w-3.5" /> Add box
        </button>
      </div>

      <div className="flex justify-center overflow-hidden rounded-xl border border-black/10 bg-[#FAEBAA]/35 p-2 sm:p-4">
        <div className="relative inline-block max-w-full overflow-visible rounded-lg shadow-md shadow-black/10">
          <video
            ref={videoRef}
            src={videoSrc}
            muted={muted}
            playsInline
            preload="metadata"
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || probe?.duration || 0)}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            className="block max-h-[60vh] max-w-full w-auto h-auto rounded-lg select-none"
          />

          <div
            ref={overlayRef}
            onPointerDown={onOverlayPointerDown}
            onPointerMove={onOverlayPointerMove}
            onPointerUp={onOverlayPointerUp}
            className={cn(
              'absolute inset-0 touch-none select-none',
              disabled ? 'pointer-events-none' : 'cursor-crosshair',
            )}
          >
            {regions.map((r, i) => {
              const active = i === selectedIndex
              const style = {
                left: `${(r.x / vw) * 100}%`,
                top: `${(r.y / vh) * 100}%`,
                width: `${(r.width / vw) * 100}%`,
                height: `${(r.height / vh) * 100}%`,
              }
              return (
                <div
                  key={i}
                  style={style}
                  onPointerDown={(e) => startBoxAction(e, i, 'move')}
                  className={cn(
                    'absolute cursor-move border-2 transition-colors',
                    active
                      ? 'border-[#EB3E1B] bg-[#EB3E1B]/20 shadow-[0_0_0_1px_rgba(0,0,0,0.6)]'
                      : 'border-[#FAEBAA] bg-[#FAEBAA]/15 hover:border-[#EB3E1B]',
                  )}
                >
                  <span className="pointer-events-none absolute -top-4.5 left-0 whitespace-nowrap rounded bg-[#EB3E1B] px-1.5 py-0.5 font-mono text-[9px] font-bold leading-none text-white shadow-xs">
                    #{i + 1}
                  </span>

                  {!disabled && (
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => removeRegion(i)}
                      className="absolute -right-2 -top-2 grid h-4 w-4 place-items-center rounded-full bg-[#EB3E1B] text-white shadow hover:brightness-95"
                      title="Remove region"
                    >
                      <Trash2 className="h-2.5 w-2.5" />
                    </button>
                  )}

                  {active &&
                    !disabled &&
                    HANDLES.map((h) => (
                      <span
                        key={h}
                        onPointerDown={(e) => startBoxAction(e, i, 'resize', h)}
                        className={cn(
                          'absolute h-2.5 w-2.5 rounded-full border border-black bg-white shadow-xs sm:h-2 sm:w-2',
                          h === 'nw' && '-left-1 -top-1 cursor-nwse-resize',
                          h === 'ne' && '-right-1 -top-1 cursor-nesw-resize',
                          h === 'sw' && '-left-1 -bottom-1 cursor-nesw-resize',
                          h === 'se' && '-right-1 -bottom-1 cursor-nwse-resize',
                          h === 'n' && 'hidden sm:block -top-1 left-1/2 -translate-x-1/2 cursor-ns-resize',
                          h === 's' && 'hidden sm:block -bottom-1 left-1/2 -translate-x-1/2 cursor-ns-resize',
                          h === 'e' && 'hidden sm:block -right-1 top-1/2 -translate-y-1/2 cursor-ew-resize',
                          h === 'w' && 'hidden sm:block -left-1 top-1/2 -translate-y-1/2 cursor-ew-resize',
                        )}
                      />
                    ))}
                </div>
              )
            })}

            {draftBox && (
              <div
                style={{
                  left: `${(draftBox.x / vw) * 100}%`,
                  top: `${(draftBox.y / vh) * 100}%`,
                  width: `${(draftBox.width / vw) * 100}%`,
                  height: `${(draftBox.height / vh) * 100}%`,
                }}
                className="pointer-events-none absolute border-2 border-dashed border-[#EB3E1B] bg-[#EB3E1B]/20"
              />
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-black/12 bg-[#FAEBAA]/35 px-2.5 py-2 sm:gap-3 sm:px-3">
        <button
          type="button"
          onClick={togglePlay}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-black shadow-xs hover:bg-white"
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>

        <span className="w-20 shrink-0 font-mono text-[11px] text-black/80 tabular-nums sm:w-24 sm:text-xs">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>

        <input
          type="range"
          min={0}
          max={duration || 1}
          step={0.05}
          value={currentTime}
          onChange={(e) => {
            const t = Number(e.target.value)
            setCurrentTime(t)
            if (videoRef.current) videoRef.current.currentTime = t
          }}
          style={{ '--pct': `${pct}%` }}
          className="scrubber w-full"
          aria-label="Seek video"
        />

        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-black hover:bg-white"
          aria-label={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>
    </div>
  )
}
