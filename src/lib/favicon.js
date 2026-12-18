// The tab icon is "sn" and a terminal cursor. The cursor blinks like a live
// prompt: the code is written, and it is still running.
// Browsers do not animate SVG favicons, so swap between two files.
export function blinkFavicon() {
  const link = document.querySelector('link[rel="icon"][type="image/svg+xml"]')
  if (!link || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const on = link.href
  const off = on.replace('favicon.svg', 'favicon-blink.svg')
  new Image().src = off // load it before the first swap
  let lit = true
  setInterval(() => {
    lit = !lit
    link.href = lit ? on : off
  }, 530)
}
