import { lazy, Suspense, useEffect, useRef } from 'react'
import { register, startScrollTracking, measure } from '../lib/scroll'
import { Hero, NotesBlock, VaultBlock, ToolsBlock, ResearchBlock, DeployIntro, Mission, AliveBlock, ContactBlock } from './Blocks'

const Scene = lazy(() => import('../three/Scene'))

// Each section registers itself so the 3D scene knows where the visitor is.
function Section({ id, className = '', children, label }) {
  const ref = useRef()
  useEffect(() => register(id, ref.current), [id])
  return (
    <section ref={ref} id={id} className={`chapter chapter--${id} ${className}`} aria-label={label}>
      {children}
    </section>
  )
}

export default function Immersive({ onSceneError }) {
  useEffect(() => {
    const stop = startScrollTracking()
    // fonts change text heights; remeasure once they land
    document.fonts?.ready.then(measure)
    return stop
  }, [])

  const goToMission = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' })

  return (
    <>
      <Suspense fallback={null}>
        <SceneBoundary onError={onSceneError}>
          <Scene onRackClick={goToMission} />
        </SceneBoundary>
      </Suspense>
      <main className="immersive">
        <Section id="hero" label="Introduction">
          <Hero />
          <ScrollCue />
        </Section>
        <p className="act" aria-hidden="true">
          Build
        </p>
        <Section id="notes">
          <NotesBlock />
        </Section>
        <Section id="vault">
          <VaultBlock interactive />
        </Section>
        <Section id="tools">
          <ToolsBlock />
        </Section>
        <Section id="ecg">
          <ResearchBlock />
        </Section>
        <p className="act" aria-hidden="true">
          Deploy
        </p>
        <Section id="deploy" label="Client work">
          <DeployIntro />
        </Section>
        <Section id="maritime" className="chapter--mission">
          <Mission id="maritime" />
        </Section>
        <Section id="automotive" className="chapter--mission">
          <Mission id="automotive" />
        </Section>
        <Section id="platform" className="chapter--mission">
          <Mission id="platform" />
        </Section>
        <p className="act" aria-hidden="true">
          Alive
        </p>
        <Section id="alive" label="Background">
          <AliveBlock />
        </Section>
        <Section id="contact" label="Contact">
          <ContactBlock />
        </Section>
      </main>
    </>
  )
}

// A flat trace across the bottom of the opening screen. It beats once, then waits for you.
function ScrollCue() {
  const d = 'M0 40 H140 l6 -5 l6 5 H170 l4 4 l6 -38 l6 46 l5 -12 H220 q10 -10 20 0 H1200'
  return (
    <div className="scroll-cue">
      <svg className="cue-trace" viewBox="0 0 1200 56" preserveAspectRatio="none" aria-hidden="true">
        <path d={d} pathLength="1" />
      </svg>
      <p>Scroll to compile</p>
    </div>
  )
}

import { Component } from 'react'
class SceneBoundary extends Component {
  state = { broken: false }
  static getDerivedStateFromError() {
    return { broken: true }
  }
  componentDidCatch(err) {
    this.props.onError?.(err)
  }
  render() {
    return this.state.broken ? null : this.props.children
  }
}
