import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { prefersReducedMotion } from '../lib/motion'

/* Full-size view of a tool screenshot. A native <dialog>, so focus is trapped and Esc closes it.
   It fades and scales in over 200ms; closing plays the same in reverse before the dialog shuts. */

const CLOSE_MS = 160

const Lightbox = forwardRef(function Lightbox(_, ref) {
  const dialog = useRef(null)
  const [shot, setShot] = useState(null)

  const close = () => {
    const d = dialog.current
    if (!d?.open) return
    if (prefersReducedMotion()) return d.close()
    d.classList.add('is-closing')
    setTimeout(() => {
      d.classList.remove('is-closing')
      d.close()
    }, CLOSE_MS)
  }

  useImperativeHandle(ref, () => ({
    open(s) {
      setShot(s)
      dialog.current?.showModal()
    },
  }))

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label={shot ? shot.alt : 'Screenshot'}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        // a click on the dim backdrop (the dialog itself, not its contents) closes it
        if (e.target === dialog.current) close()
      }}
    >
      {shot && (
        <div className="lightbox-inner">
          <img src={shot.url} width={shot.w} height={shot.h} alt={shot.alt} />
          <button type="button" className="button button--small lightbox-close" onClick={close} autoFocus>
            Close
          </button>
        </div>
      )}
    </dialog>
  )
})

export default Lightbox
