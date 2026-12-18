import { useCallback, useEffect, useState } from 'react'
import Immersive from './components/Immersive'
import Classic from './components/Classic'
import Loader from './components/Loader'
import { person } from './content'
import { mark, fail } from './lib/boot'

function webglAvailable() {
  try {
    const c = document.createElement('canvas')
    return !!c.getContext('webgl2')
  } catch {
    return false
  }
}

// Phones, reduced motion and machines without WebGL 2 start in the classic view.
function initialView() {
  const saved = localStorage.getItem('view')
  if (saved === 'classic' || saved === 'immersive') return saved
  const small = window.matchMedia('(max-width: 760px)').matches
  const coarse = window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(pointer: fine)').matches
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return small || coarse || still || !webglAvailable() ? 'classic' : 'immersive'
}

export default function App() {
  const [view, setView] = useState(initialView)
  const [booting, setBooting] = useState(() => view === 'immersive' && !sessionStorage.getItem('booted'))

  useEffect(() => {
    document.fonts?.ready.then(() => mark('fonts'))
  }, [])

  const toggle = () => {
    const next = view === 'immersive' ? 'classic' : 'immersive'
    localStorage.setItem('view', next)
    setView(next)
    window.scrollTo(0, 0)
  }

  const done = useCallback(() => {
    sessionStorage.setItem('booted', '1')
    setBooting(false)
  }, [])

  const onSceneError = useCallback(() => {
    fail('scene')
    setView('classic')
  }, [])

  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="topbar">
        <a className="wordmark" href="#content">
          {person.name}
        </a>
        <div className="topbar-actions">
          <a className="topbar-email" href={`mailto:${person.email}`}>
            {person.email}
          </a>
          <button className="view-toggle" type="button" aria-pressed={view === 'classic'} onClick={toggle}>
            <span className="view-toggle-track" aria-hidden="true" />
            Classic view
          </button>
        </div>
      </header>
      <div id="content">{view === 'immersive' ? <Immersive onSceneError={onSceneError} /> : <Classic />}</div>
      {booting && view === 'immersive' && <Loader onDone={done} />}
    </>
  )
}
