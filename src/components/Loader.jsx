import { useEffect, useState, useSyncExternalStore } from 'react'
import { bootLog } from '../content'
import { subscribe, bootState } from '../lib/boot'

// A deploy log that only prints a line when the thing it names has actually finished.
export default function Loader({ onDone }) {
  const snap = useSyncExternalStore(subscribe, () => bootState.done.size + (bootState.failed ? 100 : 0))
  const [start] = useState(() => performance.now())
  const [elapsed, setElapsed] = useState({})
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    // record when each step landed, for the timings column
    setElapsed((prev) => {
      const next = { ...prev }
      for (const id of bootState.done) if (!(id in next)) next[id] = Math.round(performance.now() - start)
      return next
    })
  }, [snap, start])

  const all = bootLog.every((s) => bootState.done.has(s.id))
  useEffect(() => {
    if (!all && !bootState.failed) return
    const t1 = setTimeout(() => setLeaving(true), 420)
    const t2 = setTimeout(onDone, 900)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [all, onDone])

  return (
    <div className={`loader${leaving ? ' loader--leaving' : ''}`} role="status" aria-live="polite">
      <ol className="loader-log">
        <li className="loader-line">
          <span>deploy sanah-naik/portfolio</span>
        </li>
        {bootLog.map((s) => {
          const done = bootState.done.has(s.id)
          return (
            <li key={s.id} className={`loader-line${done ? ' is-done' : ''}`}>
              <span>{s.text}</span>
              <span className="loader-dots" aria-hidden="true" />
              <span className="loader-status">{done ? `ok  ${elapsed[s.id] ?? ''}ms` : 'running'}</span>
            </li>
          )
        })}
        {all && (
          <li className="loader-line is-done loader-alive">
            <span>health check</span>
            <span className="loader-dots" aria-hidden="true" />
            <span className="loader-status">200, alive</span>
          </li>
        )}
        {bootState.failed && (
          <li className="loader-line">
            <span>3D view unavailable, opening the classic view</span>
          </li>
        )}
      </ol>
    </div>
  )
}
