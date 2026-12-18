// One heartbeat as a function of phase 0..1: P wave, QRS complex, T wave, flat between.
// Shapes are gaussians, roughly matching a lead II trace.
const g = (x, mu, sigma, amp) => amp * Math.exp(-((x - mu) ** 2) / (2 * sigma * sigma))

export function beat(phase) {
  const x = phase - Math.floor(phase)
  return (
    g(x, 0.18, 0.025, 0.12) + // P
    g(x, 0.285, 0.008, -0.12) + // Q
    g(x, 0.3, 0.01, 1.0) + // R
    g(x, 0.318, 0.009, -0.25) + // S
    g(x, 0.5, 0.045, 0.28) // T
  )
}

/** Sample n points of a strip with `beats` beats across `width`, height scaled by `amp`. */
export function strip(n, beats, width, amp) {
  const pts = []
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1)
    pts.push([t * width - width / 2, beat(t * beats) * amp, 0])
  }
  return pts
}
