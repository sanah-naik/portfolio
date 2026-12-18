import { useRef, useState } from 'react'

// Fluent Notes' own theme colours (from its styles.css).
const COLOURS = [
  { id: 'yellow', label: 'Yellow', bg: '#FFF1B8', edge: '#E8D07F', ink: '#3C3014' },
  { id: 'rose', label: 'Rose', bg: '#FDDDE6', edge: '#EFAFC1', ink: '#491728' },
  { id: 'lavender', label: 'Lavender', bg: '#E8E0F8', edge: '#C4B3EA', ink: '#2D2047' },
  { id: 'blue', label: 'Blue', bg: '#D7EDFC', edge: '#A6D2F4', ink: '#12324A' },
]

// A taste of the app: type on it, change its colour. Nothing is saved.
export default function StickyNote({ downloadHref }) {
  const [colour, setColour] = useState(COLOURS[0])
  const wrap = useRef(null)

  // a small wobble confirms the change, like a note being re-stuck
  const pick = (c) => {
    if (c.id === colour.id) return
    setColour(c)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    wrap.current?.animate(
      [
        { transform: 'rotate(-1.8deg)' },
        { transform: 'rotate(-3.4deg)', offset: 0.3 },
        { transform: 'rotate(-0.9deg)', offset: 0.65 },
        { transform: 'rotate(-1.8deg)' },
      ],
      { duration: 340, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
  }

  return (
    <div className="note-stage">
      <div className="note-wrap" ref={wrap}>
      <div className="note" style={{ '--note-bg': colour.bg, '--note-ink': colour.ink }}>
        <label className="visually-hidden" htmlFor="note-text">
          Sticky note. Type anything; it is not saved.
        </label>
        <textarea
          id="note-text"
          className="note-text"
          placeholder="Type something. It disappears when you refresh."
          spellCheck="false"
        />
      </div>
      </div>
      <div className="note-colours" role="group" aria-label="Note colour">
        {COLOURS.map((c) => (
          <button
            key={c.id}
            type="button"
            className="note-swatch"
            aria-label={c.label}
            aria-pressed={c.id === colour.id}
            style={{ '--swatch': c.bg, '--swatch-edge': c.edge }}
            onClick={() => pick(c)}
          />
        ))}
      </div>
      <a className="text-link" href={downloadHref}>
        Download the real thing
      </a>
    </div>
  )
}
