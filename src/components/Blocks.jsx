import { useEffect, useState } from 'react'
import { person, build, deploy, alive, contact } from '../content'

const byId = Object.fromEntries(build.map((b) => [b.id, b]))

function Facts({ items }) {
  return (
    <ul className="facts">
      {items.map((f) => (
        <li key={f}>{f}</li>
      ))}
    </ul>
  )
}

export function Hero({ as: H = 'h1' }) {
  return (
    <div className="hero-block">
      <H className="hero-title">
        <span>{person.headline[0]}</span>
        <span>{person.headline[1]}</span>
      </H>
      <p className="hero-who">
        {person.name}. {person.role}, {person.place}.
      </p>
      <p className="hero-intro">{person.intro}</p>
    </div>
  )
}

export function NotesBlock() {
  const b = byId.notes
  return (
    <article className="block" aria-labelledby="h-notes">
      <p className="kind">{b.kind}</p>
      <h2 id="h-notes">{b.name}</h2>
      <p className="lede">{b.lede}</p>
      <div className="prose">
        {b.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <Facts items={b.facts} />
      <a className="button" href={b.action.href} target="_blank" rel="noreferrer">
        {b.action.label}
      </a>
    </article>
  )
}

export function VaultBlock({ interactive = false }) {
  const b = byId.vault
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!interactive) return
    const on = (e) => setOpen(e.detail)
    window.addEventListener('vault-state', on)
    return () => window.removeEventListener('vault-state', on)
  }, [interactive])
  return (
    <article className="block" aria-labelledby="h-vault">
      <p className="kind">{b.kind}</p>
      <h2 id="h-vault">{b.name}</h2>
      <p className="lede">{b.lede}</p>
      <div className="prose">
        {b.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <Facts items={b.facts} />
      {interactive && (
        <div className="vault-control">
          <button className="button" type="button" aria-pressed={open} onClick={() => window.dispatchEvent(new CustomEvent('vault-toggle'))}>
            {open ? 'Close the vault' : 'Turn the dial'}
          </button>
          <p className="hint" aria-live="polite">
            {open ? 'Open. The real credentials stay with the team.' : 'Or drag the dial on the door yourself.'}
          </p>
        </div>
      )}
    </article>
  )
}

export function ToolsBlock() {
  const b = byId.tools
  return (
    <article className="block block--wide" aria-labelledby="h-tools">
      <p className="kind">{b.kind}</p>
      <h2 id="h-tools">{b.name}</h2>
      <p className="lede">{b.lede}</p>
      <div className="tools">
        {b.items.map((t) => (
          <div className="tool" key={t.name}>
            <h3>{t.name}</h3>
            <p>{t.body}</p>
            <Facts items={t.facts} />
          </div>
        ))}
      </div>
      <p className="hint">{b.note}</p>
    </article>
  )
}

export function ResearchBlock() {
  const b = byId.ecg
  return (
    <article className="block" aria-labelledby="h-ecg">
      <p className="kind">{b.kind}</p>
      <h2 id="h-ecg">{b.name}</h2>
      <p className="lede">{b.lede}</p>
      <div className="prose">
        {b.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <div className="papers">
        {b.papers.map((p) => (
          <a key={p.href} href={p.href} target="_blank" rel="noreferrer">
            <span className="paper-title">{p.title}</span>
            <span className="paper-venue">Published in {p.venue}</span>
          </a>
        ))}
      </div>
    </article>
  )
}

export function DeployIntro() {
  return (
    <div className="block block--wide">
      <h2 id="h-deploy">{deploy.lede}</h2>
      <p className="lede">{deploy.intro}</p>
      <h3 className="lessons-title">What it taught me</h3>
      <ul className="lessons">
        {deploy.lessons.map((l) => (
          <li key={l.name}>
            <h4>{l.name}</h4>
            <p>{l.body}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Mission({ id }) {
  const m = deploy.missions.find((x) => x.id === id)
  return (
    <article className="block mission" aria-labelledby={`h-${id}`}>
      <h3 id={`h-${id}`} className="mission-name">
        {m.name}
      </h3>
      <dl className="mission-steps">
        <div>
          <dt>Brief</dt>
          <dd>{m.brief}</dd>
        </div>
        <div>
          <dt>Architecture</dt>
          <dd>{m.architecture}</dd>
        </div>
        <div>
          <dt>Deployed</dt>
          <dd>
            <ul className="outcomes">
              {m.outcome.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
    </article>
  )
}

export function AliveBlock() {
  return (
    <div className="block block--wide alive">
      <h2 id="h-alive">{alive.lede}</h2>
      <p className="lede">{alive.body}</p>
      <div className="alive-grid">
        <section aria-labelledby="h-timeline">
          <h3 id="h-timeline">Where I have worked and studied</h3>
          <ol className="timeline">
            {alive.timeline.map((t) => (
              <li key={t.what}>
                <span className="when">{t.when}</span>
                <span>{t.what}</span>
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="h-certs">
          <h3 id="h-certs">Certifications</h3>
          <ul className="certs">
            {alive.credentials.map((c) => (
              <li key={c.name}>
                <span>{c.name}</span>
                <span className="when">
                  {c.by}, {c.when}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="h-stack">
          <h3 id="h-stack">What I work in</h3>
          <ul className="stack">
            {alive.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

export function ContactBlock() {
  return (
    <div className="block contact">
      <h2 id="h-contact">{contact.lede}</h2>
      <p className="lede">{contact.body}</p>
      <p className="contact-email">
        <a href={`mailto:${person.email}`}>{person.email}</a>
      </p>
      <ul className="contact-links">
        {person.resume && (
          <li>
            <a className="button" href={person.resume} download>
              Download résumé
            </a>
          </li>
        )}
        <li>
          <a className="button button--quiet" href={person.links.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </li>
        <li>
          <a className="button button--quiet" href={person.links.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </li>
        <li>
          <a className="button button--quiet" href={person.links.fluentNotes} target="_blank" rel="noreferrer">
            Try Fluent Notes
          </a>
        </li>
      </ul>
    </div>
  )
}
