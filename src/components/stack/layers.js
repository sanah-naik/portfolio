// The four layers of the hero stack, top to bottom, and the work each one leads to.
export const LAYERS = [
  { name: 'Interface', icon: 'window', target: 'fluent-notes', dest: 'Fluent Notes' },
  { name: 'API', icon: 'brackets', target: 'case-sap', dest: 'Automotive integration' },
  { name: 'Database', icon: 'cylinder', target: 'case-survey', dest: 'Maritime web app' },
  { name: 'Server', icon: 'rack', target: 'case-install', dest: 'Infrastructure work' },
]

export function goToLayer(i) {
  const id = LAYERS[i].target
  const el = document.getElementById(id)
  if (!el) return
  if (location.hash === '#' + id) el.scrollIntoView()
  else location.hash = id
}
