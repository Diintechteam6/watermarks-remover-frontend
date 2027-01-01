import { useRef, useState } from 'react'
import { FileVideo, Loader2, Upload, X } from 'lucide-react'
import { FALLBACK_FORMATS, cn, extOf, formatBytes } from '../lib/utils.js'

export default function VideoUpload({
  options,
  uploading,
  uploadProgress,
  onSelectFile,
  onCancelUpload,
}) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [localError, setLocalError] = useState('')

  const allowedExts = options?.formats?.map((f) => f.extension) || FALLBACK_FORMATS
  const maxBytes = options?.max_upload_bytes || 1024 * 1024 * 1024

  function validateAndSend(file) {
    setLocalError('')
    if (!file) return
    const ext = extOf(file.name)
    if (!allowedExts.includes(ext)) {
      setLocalError(`Unsupported format "${ext || 'unknown'}". Allowed: ${allowedExts.join(', ')}`)
      return
    }
    if (file.size <= 0) {
      setLocalError('The selected file is empty.')
      return
    }
    if (file.size > maxBytes) {
      setLocalError(`File exceeds the ${formatBytes(maxBytes)} limit.`)
      return
    }
    onSelectFile(file)
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    validateAndSend(e.dataTransfer?.files?.[0])
  }

  const pct =
    uploadProgress && uploadProgress.total > 0
      ? Math.min(100, Math.round((uploadProgress.loaded / uploadProgress.total) * 100))
      : 0

  return (
    <div className="mx-auto max-w-2xl">
      <div
        onDragOver={(e) => {
          e.preventDefault()
          if (!uploading) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'card flex flex-col items-center justify-center border-2 border-dashed p-10 text-center transition-all sm:p-14',
          dragging ? 'border-[#EB3E1B] bg-[#EB3E1B]/5' : 'border-black/25 hover:border-black/45',
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={allowedExts.join(',')}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            validateAndSend(file)
          }}
          disabled={uploading}
        />

        {uploading ? (
          <div className="w-full max-w-sm space-y-4">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#EB3E1B] text-white">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
            <div>
              <p className="text-sm font-semibold text-black">Uploading video…</p>
              <p className="mt-1 text-xs text-black/70">
                {uploadProgress
                  ? `${formatBytes(uploadProgress.loaded)} / ${formatBytes(uploadProgress.total)} (${pct}%)`
                  : 'Starting…'}
              </p>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-black/15">
              <div
                className="h-full rounded-full bg-[#EB3E1B] transition-all duration-150"
                style={{ width: `${pct}%` }}
              />
            </div>
            <button type="button" onClick={onCancelUpload} className="btn-ghost text-xs">
              <X className="h-3.5 w-3.5" /> Cancel
            </button>
          </div>
        ) : (
          <>
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#EB3E1B] text-white">
              <Upload className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-black">Drop your video here</h2>
            <p className="mt-1 text-xs text-black/70">
              {allowedExts.map((e) => e.replace('.', '').toUpperCase()).join(', ')} · Max {formatBytes(maxBytes)}
            </p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="btn-primary mt-5 px-5 py-2.5"
            >
              <FileVideo className="h-4 w-4" /> Browse File
            </button>
          </>
        )}

        {localError && (
          <p className="mt-4 rounded-xl border border-[#EB3E1B]/30 bg-[#EB3E1B]/10 px-4 py-2 text-xs text-black">
            {localError}
          </p>
        )}
      </div>
    </div>
  )
}
