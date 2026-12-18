import { useState } from 'react'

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

  return (
    <div className="note-stage">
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
      <div className="note-colours" role="group" aria-label="Note colour">
        {COLOURS.map((c) => (
          <button
            key={c.id}
            type="button"
            className="note-swatch"
            aria-label={c.label}
            aria-pressed={c.id === colour.id}
            style={{ '--swatch': c.bg, '--swatch-edge': c.edge }}
            onClick={() => setColour(c)}
          />
        ))}
      </div>
      <a className="text-link" href={downloadHref}>
        Download the real thing
      </a>
    </div>
  )
}
