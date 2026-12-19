// Small line icons for each layer's top face, as segment pairs in a ±0.3 box (y up).
const pairs = (pts, closed = false) => {
  const s = []
  for (let k = 0; k < pts.length - 1; k++) s.push(pts[k], pts[k + 1])
  if (closed) s.push(pts[pts.length - 1], pts[0])
  return s
}
const rect = (x0, y0, x1, y1) => pairs([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], true)
const arc = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 28) => {
  const p = []
  for (let k = 0; k <= n; k++) {
    const a = a0 + ((a1 - a0) * k) / n
    p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)])
  }
  return pairs(p)
}
export const ICONS = {
  window: [
    ...rect(-0.3, -0.2, 0.3, 0.2),
    ...pairs([[-0.3, 0.1], [0.3, 0.1]]),
    ...arc(-0.23, 0.15, 0.018, 0.018, 0, Math.PI * 2, 8),
    ...arc(-0.17, 0.15, 0.018, 0.018, 0, Math.PI * 2, 8),
  ],
  brackets: [
    ...pairs([[-0.12, 0.18], [-0.28, 0], [-0.12, -0.18]]),
    ...pairs([[0.12, 0.18], [0.28, 0], [0.12, -0.18]]),
    ...pairs([[0.06, 0.22], [-0.06, -0.22]]),
  ],
  cylinder: [
    ...arc(0, 0.14, 0.22, 0.07),
    ...pairs([[-0.22, 0.14], [-0.22, -0.14]]),
    ...pairs([[0.22, 0.14], [0.22, -0.14]]),
    ...arc(0, 0, 0.22, 0.07, Math.PI, Math.PI * 2),
    ...arc(0, -0.14, 0.22, 0.07, Math.PI, Math.PI * 2),
  ],
  rack: [
    ...rect(-0.28, 0.1, 0.28, 0.22),
    ...rect(-0.28, -0.06, 0.28, 0.06),
    ...rect(-0.28, -0.22, 0.28, -0.1),
    ...pairs([[0.15, 0.16], [0.21, 0.16]]),
    ...pairs([[0.15, 0], [0.21, 0]]),
    ...pairs([[0.15, -0.16], [0.21, -0.16]]),
  ],
}


// The same icons as one SVG path
export const iconPath = (name) => {
  const s = ICONS[name]
  let d = ''
  for (let k = 0; k < s.length; k += 2) d += `M${s[k][0]} ${s[k][1]}L${s[k + 1][0]} ${s[k + 1][1]}`
  return d
}
