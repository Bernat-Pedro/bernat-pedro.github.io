import { Pause, Play, RotateCcw, Timer } from 'lucide-react'
import { formatClock, useTimer } from '@/hooks/useTimer'
import { cn } from '@/lib/utils'

export function StepTimer({ minutes, size = 'sm' }: { minutes: number; size?: 'sm' | 'lg' }) {
  const { remaining, running, done, start, pause, reset } = useTimer(minutes * 60)
  const started = remaining !== minutes * 60

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-full border transition',
        done ? 'border-terracotta-300 bg-terracotta-50' : running ? 'border-forest-300 bg-forest-50' : 'border-cream-300 bg-white',
        size === 'lg' ? 'p-1.5 pl-5' : 'p-1 pl-3',
      )}
    >
      <Timer className={cn(size === 'lg' ? 'h-5 w-5' : 'h-4 w-4', done ? 'text-terracotta-600' : 'text-forest-700')} aria-hidden />
      <span
        className={cn('px-1.5 font-semibold tabular-nums', size === 'lg' ? 'text-2xl' : 'text-sm', done && 'text-terracotta-700')}
        aria-live={done ? 'assertive' : 'off'}
      >
        {done ? "Time's up!" : formatClock(remaining)}
      </span>
      <button
        type="button"
        onClick={running ? pause : start}
        className={cn(
          'flex items-center justify-center rounded-full bg-forest-700 text-cream-50 transition hover:bg-forest-800',
          size === 'lg' ? 'h-11 w-11' : 'h-7 w-7',
        )}
        aria-label={running ? 'Pause timer' : done ? 'Restart timer' : 'Start timer'}
      >
        {running ? <Pause className="h-3.5 w-3.5" fill="currentColor" /> : <Play className="h-3.5 w-3.5 translate-x-px" fill="currentColor" />}
      </button>
      {started && (
        <button
          type="button"
          onClick={reset}
          className={cn(
            'flex items-center justify-center rounded-full text-stone-warm transition hover:bg-cream-200 hover:text-charcoal',
            size === 'lg' ? 'h-11 w-11' : 'h-7 w-7',
          )}
          aria-label="Reset timer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}
