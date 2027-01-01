import { useEffect, useSyncExternalStore } from 'react'
import { getHealth } from '../services/api.js'

// One shared poller for every component that shows backend status.
let state = { status: 'checking', version: null }
const listeners = new Set()
let timer = null
let users = 0

function set(next) {
  state = next
  listeners.forEach((l) => l())
}

async function check() {
  try {
    const h = await getHealth()
    set({ status: h?.ok ? 'online' : 'offline', version: h?.version ?? null })
  } catch {
    set({ status: 'offline', version: null })
  }
}

export function useBackendHealth() {
  useEffect(() => {
    users++
    if (users === 1) {
      check()
      timer = setInterval(check, 15000)
    }
    return () => {
      users--
      if (users === 0) clearInterval(timer)
    }
  }, [])
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
  )
}

export const recheckBackend = check
