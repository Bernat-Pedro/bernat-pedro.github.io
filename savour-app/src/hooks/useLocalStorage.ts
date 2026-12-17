import { useCallback, useEffect, useState } from 'react'

function readStorage<T>(key: string, initial: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw == null ? initial : (JSON.parse(raw) as T)
  } catch {
    return initial
  }
}

/** State that survives reloads. Falls back to memory if storage is unavailable. */
export function useLocalStorage<T>(key: string, initial: T) {
  const [state, setState] = useState(() => ({ key, value: readStorage(key, initial) }))

  // When the key changes (e.g. moving between recipes), load that key's value during render
  // so we never write one key's value into another.
  let current = state
  if (state.key !== key) {
    current = { key, value: readStorage(key, initial) }
    setState(current)
  }

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      setState((prev) => {
        const value = typeof next === 'function' ? (next as (p: T) => T)(prev.value) : next
        try {
          window.localStorage.setItem(prev.key, JSON.stringify(value))
        } catch {
          /* storage full or blocked — keep working in memory */
        }
        return { key: prev.key, value }
      })
    },
    [],
  )

  return [current.value, setValue] as const
}

export function useDebounce<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(t)
  }, [value, delay])
  return debounced
}

export function useDocumentTitle(title: string | null | undefined) {
  useEffect(() => {
    document.title = title ? `${title} · Savour` : 'Savour — Discover something delicious'
  }, [title])
}
