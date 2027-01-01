import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { AlertTriangle, ArrowLeft, RefreshCw, Replace, SlidersHorizontal, Sparkles, Trash2 } from 'lucide-react'
import VideoUpload from '../components/VideoUpload.jsx'
import WatermarkEditor from '../components/WatermarkEditor.jsx'
import ProcessingPanel from '../components/ProcessingPanel.jsx'
import ComparisonView from '../components/ComparisonView.jsx'
import {
  cancelJob,
  createJob,
  deleteUpload,
  errorMessage,
  getJob,
  getVideoOptions,
  outputUrl,
  sourceUrl,
  uploadVideo,
} from '../services/api.js'
import { cn, formatBytes, formatTime } from '../lib/utils.js'

export default function Studio() {
  const [options, setOptions] = useState(null)
  const [optionsError, setOptionsError] = useState('')

  const [upload, setUpload] = useState(null)
  const [localPreviewUrl, setLocalPreviewUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(null)
  const uploadAbortRef = useRef(null)

  const [regions, setRegions] = useState([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [method, setMethod] = useState('delogo')
  const [quality, setQuality] = useState('balanced')
  const [stripMetadata, setStripMetadata] = useState(true)
  const [keepNonAi, setKeepNonAi] = useState(false)
  const [removePixel, setRemovePixel] = useState('')

  const [job, setJob] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function loadOptions() {
    setOptionsError('')
    try {
      const data = await getVideoOptions()
      setOptions(data)
      if (data.defaults) {
        setMethod(data.defaults.method || 'delogo')
        setQuality(data.defaults.quality || 'balanced')
        setStripMetadata(data.defaults.strip_metadata ?? true)
        setKeepNonAi(data.defaults.keep_non_ai_metadata ?? false)
      }
    } catch (err) {
      setOptionsError(errorMessage(err))
    }
  }

  useEffect(() => {
    loadOptions()
  }, [])

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl)
    }
  }, [localPreviewUrl])

  useEffect(() => {
    if (!job || !['queued', 'processing'].includes(job.status)) return
    let active = true
    const timer = setInterval(async () => {
      try {
        const next = await getJob(job.id)
        if (!active) return
        setJob(next)
        if (next.status === 'completed') toast.success('Watermark removed!')
        else if (next.status === 'failed') toast.error(next.error || 'Processing failed')
      } catch (err) {
        if (!active) return
        toast.error(errorMessage(err))
      }
    }, 350)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [job?.id, job?.status])

  async function handleSelectFile(file) {
    const controller = new AbortController()
    uploadAbortRef.current = controller
    setUploading(true)
    setUploadProgress({ loaded: 0, total: file.size })
    const preview = URL.createObjectURL(file)
    try {
      const uploaded = await uploadVideo(file, {
        signal: controller.signal,
        onProgress: setUploadProgress,
      })
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl)
      setLocalPreviewUrl(preview)
      setUpload(uploaded)
      setJob(null)
      const w = uploaded.probe?.width || 1280
      const h = uploaded.probe?.height || 720
      const bw = Math.max(40, Math.round(w * 0.18))
      const bh = Math.max(24, Math.round(h * 0.1))
      setRegions([{ x: Math.max(1, w - bw - 24), y: Math.max(1, h - bh - 24), width: bw, height: bh }])
      setSelectedIndex(0)
      toast.success('Video ready')
    } catch (err) {
      URL.revokeObjectURL(preview)
      if (!err?.name?.includes('Canceled') && err?.code !== 'ERR_CANCELED') {
        toast.error(errorMessage(err))
      }
    } finally {
      setUploading(false)
      setUploadProgress(null)
      uploadAbortRef.current = null
    }
  }

  function handleCancelUpload() {
    uploadAbortRef.current?.abort()
    toast('Upload cancelled')
  }

  async function handleReplaceVideo() {
    if (upload?.id) deleteUpload(upload.id).catch(() => {})
    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl)
    setLocalPreviewUrl('')
    setUpload(null)
    setRegions([])
    setJob(null)
  }

  function updateCoord(idx, key, rawVal) {
    const val = Number(rawVal)
    if (Number.isNaN(val)) return
    const vw = upload?.probe?.width || 1280
    const vh = upload?.probe?.height || 720
    setRegions((prev) =>
      prev.map((r, i) => {
        if (i !== idx) return r
        const next = { ...r, [key]: Math.round(val) }
        next.width = Math.max(8, Math.min(next.width, vw - 2))
        next.height = Math.max(8, Math.min(next.height, vh - 2))
        next.x = Math.max(1, Math.min(next.x, vw - next.width - 1))
        next.y = Math.max(1, Math.min(next.y, vh - next.height - 1))
        return next
      }),
    )
  }

  async function handleProcess() {
    if (!upload || regions.length === 0) {
      toast.error('Select a watermark region first.')
      return
    }
    setSubmitting(true)
    try {
      const created = await createJob({
        upload_id: upload.id,
        regions,
        method,
        quality,
        strip_metadata: stripMetadata,
        keep_non_ai_metadata: keepNonAi,
        remove_pixel: removePixel || null,
      })
      setJob(created)
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleCancelJob() {
    if (!job) return
    try {
      const updated = await cancelJob(job.id)
      setJob(updated)
      toast('Cancellation requested')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const isProcessing = job && ['queued', 'processing'].includes(job.status)
  const isCompleted = job?.status === 'completed'
  const activeRegion = regions[selectedIndex]
  const videoSrc = localPreviewUrl || (upload ? sourceUrl(upload.id) : '')

  return (
    <section className="container-x py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/" className="btn-ghost px-3 py-1.5 text-xs">
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
          <h1 className="text-2xl font-bold text-black">Studio</h1>
        </div>
        {upload && !isProcessing && (
          <button type="button" onClick={handleReplaceVideo} className="btn-ghost text-xs">
            <Replace className="h-4 w-4" /> Replace Video
          </button>
        )}
      </div>

      {optionsError && (
        <div className="card flex flex-wrap items-center justify-between gap-4 border-[#EB3E1B]/35 bg-white p-4">
          <div className="flex items-center gap-3 text-sm text-black">
            <AlertTriangle className="h-5 w-5 shrink-0 text-[#EB3E1B]" />
            <span>{optionsError}</span>
          </div>
          <button type="button" onClick={loadOptions} className="btn-ghost text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </button>
        </div>
      )}

      {options && !options.ffmpeg?.available && (
        <div className="card flex items-center gap-3 border-[#EB3E1B]/35 bg-white p-4 text-sm text-black">
          <AlertTriangle className="h-5 w-5 shrink-0 text-[#EB3E1B]" />
          <span>Video processing engine is currently unavailable on the server.</span>
        </div>
      )}

      {!upload && (
        <VideoUpload
          options={options}
          uploading={uploading}
          uploadProgress={uploadProgress}
          onSelectFile={handleSelectFile}
          onCancelUpload={handleCancelUpload}
        />
      )}

      {upload && isCompleted && (
        <ComparisonView
          originalSrc={videoSrc}
          processedSrc={outputUrl(job.id, { v: job.finished })}
          downloadUrl={outputUrl(job.id, { download: true, v: job.finished })}
          upload={upload}
          job={job}
          onReset={() => setJob(null)}
        />
      )}

      {upload && !isCompleted && (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-4">
            <div className="card p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-3 text-xs text-black/70">
                <span className="max-w-full truncate font-semibold text-black sm:max-w-md">
                  {upload.name}
                </span>
                <div className="flex flex-wrap items-center gap-3 font-mono">
                  <span>{formatBytes(upload.size)}</span>
                  <span>
                    {upload.probe?.width}×{upload.probe?.height}
                  </span>
                  {upload.probe?.duration && <span>{formatTime(upload.probe.duration)}</span>}
                  {upload.probe?.fps && <span>{upload.probe.fps.toFixed(1)} fps</span>}
                </div>
              </div>

              <WatermarkEditor
                videoSrc={videoSrc}
                probe={upload.probe}
                regions={regions}
                selectedIndex={selectedIndex}
                onSelectIndex={setSelectedIndex}
                onChangeRegions={setRegions}
                maxRegions={options?.max_regions || 8}
                disabled={Boolean(isProcessing)}
              />
            </div>

            {job && <ProcessingPanel job={job} onCancel={handleCancelJob} />}
          </div>

          <aside className="grid gap-4 md:grid-cols-2 lg:grid-cols-1 lg:content-start">
            <div className="card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-black">
                  Coordinates {regions.length > 0 ? `(#${selectedIndex + 1})` : ''}
                </h2>
                {regions.length > 1 && (
                  <div className="flex gap-1">
                    {regions.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSelectedIndex(i)}
                        className={cn(
                          'h-6 w-6 rounded font-mono text-xs font-semibold',
                          i === selectedIndex
                            ? 'bg-[#EB3E1B] text-white'
                            : 'bg-[#FAEBAA]/60 text-black hover:bg-[#FAEBAA]',
                        )}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {activeRegion ? (
                <div className="grid grid-cols-2 gap-3">
                  {[
                    ['x', 'X'],
                    ['y', 'Y'],
                    ['width', 'Width'],
                    ['height', 'Height'],
                  ].map(([k, label]) => (
                    <label key={k} className="space-y-1">
                      <span className="label block">{label}</span>
                      <input
                        type="number"
                        value={activeRegion[k]}
                        disabled={Boolean(isProcessing)}
                        onChange={(e) => updateCoord(selectedIndex, k, e.target.value)}
                        className="input"
                      />
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-black/70">Drag on the video to draw a box.</p>
              )}

              {regions.length > 0 && !isProcessing && (
                <button
                  type="button"
                  onClick={() => {
                    setRegions([])
                    setSelectedIndex(0)
                  }}
                  className="btn-ghost w-full py-1.5 text-xs"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Clear boxes
                </button>
              )}
            </div>

            <div className="card p-5 space-y-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#EB3E1B]" />
                <h2 className="text-sm font-semibold text-black">Options</h2>
              </div>

              <div className="space-y-2">
                <span className="label block">Method</span>
                <div className="grid grid-cols-2 gap-2">
                  {(options?.methods || [
                    { id: 'delogo', label: 'Smart fill' },
                    { id: 'blur', label: 'Blur' },
                  ]).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      disabled={Boolean(isProcessing)}
                      onClick={() => setMethod(m.id)}
                      className={cn(
                        'rounded-xl border px-3 py-2 text-xs font-semibold transition',
                        method === m.id
                          ? 'border-[#EB3E1B] bg-[#EB3E1B]/10 text-black'
                          : 'border-black/15 bg-white text-black/75 hover:bg-[#FAEBAA]/35',
                      )}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="label block">Quality</span>
                <div className="grid grid-cols-3 gap-2">
                  {(options?.quality_presets || [
                    { id: 'high', label: 'High' },
                    { id: 'balanced', label: 'Balanced' },
                    { id: 'fast', label: 'Fast' },
                  ]).map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      disabled={Boolean(isProcessing)}
                      onClick={() => setQuality(q.id)}
                      className={cn(
                        'rounded-lg border px-2 py-2 text-xs font-semibold transition',
                        quality === q.id
                          ? 'border-[#EB3E1B] bg-[#EB3E1B]/10 text-black'
                          : 'border-black/15 bg-white text-black/75 hover:bg-[#FAEBAA]/35',
                      )}
                    >
                      {q.label.replace(' quality', '')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 border-t border-black/10 pt-3">
                <label className="flex items-center gap-2 text-xs text-black cursor-pointer">
                  <input
                    type="checkbox"
                    checked={stripMetadata}
                    disabled={Boolean(isProcessing)}
                    onChange={(e) => setStripMetadata(e.target.checked)}
                    className="accent-[#EB3E1B]"
                  />
                  <span>Strip AI metadata</span>
                </label>

                {stripMetadata && (
                  <label className="flex items-center gap-2 pl-5 text-xs text-black/70 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={keepNonAi}
                      disabled={Boolean(isProcessing)}
                      onChange={(e) => setKeepNonAi(e.target.checked)}
                      className="accent-[#EB3E1B]"
                    />
                    <span>Keep camera metadata</span>
                  </label>
                )}

                {(options?.pixel_backends?.ctrlregen || options?.pixel_backends?.diffusion) && (
                  <label className="block space-y-1 pt-1">
                    <span className="label block">Pixel purification</span>
                    <select
                      value={removePixel}
                      disabled={Boolean(isProcessing)}
                      onChange={(e) => setRemovePixel(e.target.value)}
                      className="input"
                    >
                      <option value="">Disabled</option>
                      {options.pixel_backends.ctrlregen && (
                        <option value="ctrlregen">CtrlRegen</option>
                      )}
                      {options.pixel_backends.diffusion && (
                        <option value="diffusion">DiffusionPurification</option>
                      )}
                    </select>
                  </label>
                )}
              </div>

              <button
                type="button"
                disabled={Boolean(isProcessing) || submitting || regions.length === 0}
                onClick={handleProcess}
                className="btn-primary w-full py-3"
              >
                <Sparkles className="h-4 w-4" />
                {isProcessing ? 'Processing…' : 'Remove Watermark'}
              </button>
            </div>
          </aside>
        </div>
      )}
    </section>
  )
}
