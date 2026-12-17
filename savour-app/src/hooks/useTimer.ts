import { useCallback, useEffect, useRef, useState } from 'react'

/** A simple countdown that rings softly when it reaches zero. */
export function useTimer(totalSeconds: number) {
  const [remaining, setRemaining] = useState(totalSeconds)
  const [running, setRunning] = useState(false)
  const endsAt = useRef<number | null>(null)

  useEffect(() => {
    setRemaining(totalSeconds)
    setRunning(false)
    endsAt.current = null
  }, [totalSeconds])

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.round(((endsAt.current ?? Date.now()) - Date.now()) / 1000))
      setRemaining(left)
      if (left === 0) {
        setRunning(false)
        chime()
      }
    }, 250)
    return () => window.clearInterval(id)
  }, [running])

  const start = useCallback(() => {
    setRemaining((r) => {
      const secs = r === 0 ? totalSeconds : r
      endsAt.current = Date.now() + secs * 1000
      return secs
    })
    setRunning(true)
  }, [totalSeconds])

  const pause = useCallback(() => setRunning(false), [])
  const reset = useCallback(() => {
    setRunning(false)
    setRemaining(totalSeconds)
  }, [totalSeconds])

  return { remaining, running, done: remaining === 0, start, pause, reset }
}

export function formatClock(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`
}

function chime() {
  try {
    const AudioCtx = window.AudioContext
    const ctx = new AudioCtx()
    ;[0, 0.35, 0.7].forEach((offset) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = 880
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + offset)
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + offset + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + offset + 0.3)
      osc.connect(gain).connect(ctx.destination)
      osc.start(ctx.currentTime + offset)
      osc.stop(ctx.currentTime + offset + 0.32)
    })
    window.setTimeout(() => ctx.close(), 1500)
  } catch {
    /* audio not available */
  }
  if ('vibrate' in navigator) navigator.vibrate?.([200, 100, 200])
}
