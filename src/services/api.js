import axios from 'axios'

export const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8765').replace(/\/+$/, '')
const API_KEY = (import.meta.env.VITE_API_KEY || '').trim()

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: API_KEY ? { Authorization: `Bearer ${API_KEY}` } : {},
})

/** Turn any axios failure into a readable message from the Python service. */
export function errorMessage(err, fallback = 'Something went wrong') {
  if (axios.isCancel(err)) return 'Request cancelled'
  const data = err?.response?.data
  if (data && typeof data === 'object' && data.error) return data.error
  if (err?.response?.status === 413) return 'The video is larger than the server upload limit'
  if (err?.code === 'ECONNABORTED') return 'The server took too long to respond'
  if (err?.message === 'Network Error' || !err?.response) {
    return `Cannot reach the Python backend at ${API_URL}. Is the service running?`
  }
  return err?.message || fallback
}

// --- existing service endpoints -------------------------------------------
export const getHealth = () => api.get('/health', { timeout: 5000 }).then((r) => r.data)
export const getCapabilities = () => api.get('/capabilities').then((r) => r.data)

// --- visible-watermark video endpoints (service/scripts/video_jobs.py) ----
export const getVideoOptions = () => api.get('/video/options').then((r) => r.data)

export function uploadVideo(file, { onProgress, signal } = {}) {
  return api
    .post('/video/upload', file, {
      signal,
      timeout: 0,
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-File-Name': encodeURIComponent(file.name),
      },
      onUploadProgress: (e) => {
        if (onProgress) onProgress({ loaded: e.loaded, total: e.total || file.size })
      },
    })
    .then((r) => r.data.upload)
}

export const deleteUpload = (id) => api.delete(`/video/uploads/${id}`).then((r) => r.data)

export const createJob = (payload) => api.post('/video/jobs', payload).then((r) => r.data)
export const getJob = (id) => api.get(`/video/jobs/${id}`, { timeout: 10000 }).then((r) => r.data)
export const cancelJob = (id) => api.post(`/video/jobs/${id}/cancel`).then((r) => r.data)

function mediaUrl(path, params = {}) {
  const q = new URLSearchParams(params)
  if (API_KEY) q.set('token', API_KEY)
  const qs = q.toString()
  return `${API_URL}${path}${qs ? `?${qs}` : ''}`
}

export const outputUrl = (jobId, { download = false, v } = {}) =>
  mediaUrl(`/video/jobs/${jobId}/output`, { ...(download ? { download: '1' } : {}), ...(v ? { v } : {}) })
export const sourceUrl = (uploadId) => mediaUrl(`/video/uploads/${uploadId}/source`)

export default api
