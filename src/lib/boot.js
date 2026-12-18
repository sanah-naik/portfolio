// Real boot progress for the loading screen. Each step is marked done by the code that does it.
const state = { done: new Set(), failed: null }
const listeners = new Set()

export function mark(id) {
  if (state.done.has(id)) return
  state.done.add(id)
  listeners.forEach((l) => l())
}

export function fail(reason) {
  state.failed = reason
  listeners.forEach((l) => l())
}

export function subscribe(l) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const bootState = state
