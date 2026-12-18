import { Hero, NotesBlock, VaultBlock, ToolsBlock, ResearchBlock, DeployIntro, Mission, AliveBlock, ContactBlock } from './Blocks'
import { beat } from '../lib/ecg'

// The classic view: same words, no WebGL. One drawn ECG trace runs down the left as the page's spine,
// and each act is marked where the trace beats.
function Trace() {
  const h = 2400
  const pts = []
  for (let y = 0; y <= h; y += 4) {
    const x = 14 + beat(y / 600) * -22
    pts.push(`${x.toFixed(1)},${y}`)
  }
  return (
    <svg className="classic-trace" viewBox={`0 0 40 ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <polyline points={pts.join(' ')} />
    </svg>
  )
}

function Act({ name, children }) {
  return (
    <section className="classic-act" aria-labelledby={`act-${name}`}>
      <h2 className="classic-act-name" id={`act-${name}`}>
        {name}
      </h2>
      <div className="classic-act-body">{children}</div>
    </section>
  )
}

export default function Classic() {
  return (
    <main className="classic">
      <Trace />
      <header className="classic-hero">
        <Hero />
      </header>
      <Act name="Build">
        <NotesBlock />
        <VaultBlock />
        <ToolsBlock />
        <ResearchBlock />
      </Act>
      <Act name="Deploy">
        <DeployIntro />
        <Mission id="maritime" />
        <Mission id="automotive" />
        <Mission id="platform" />
      </Act>
      <Act name="Alive">
        <AliveBlock />
        <ContactBlock />
      </Act>
    </main>
  )
}
