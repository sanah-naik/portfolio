import { beat } from '../lib/ecg'
import { scroll } from '../lib/scroll'

// One clock for the whole system. Rate follows how fast the visitor scrolls:
// resting around 58 bpm, up to ~150 when they fling the page, easing back when they stop.
export const heart = {
  bpm: 58,
  prev: 0, // cumulative beats at the previous frame
  total: 0, // cumulative beats now (integer part = beat count)
  sinceBeat: 99, // seconds since the last R peak
  beats: 0,

  tick(dt) {
    const target = 58 + Math.min(92, scroll.velocity / 22)
    this.bpm += (target - this.bpm) * Math.min(1, dt * 1.5)
    this.prev = this.total
    this.total += (this.bpm / 60) * dt
    // the R peak sits at phase 0.3 of each beat
    const crossed = Math.floor(this.prev - 0.3) !== Math.floor(this.total - 0.3)
    if (crossed) {
      this.beats++
      this.sinceBeat = 0
    } else this.sinceBeat += dt
  },

  /** Trace value at a fraction of the way through the current frame. */
  sample(frac) {
    return beat(this.prev + (this.total - this.prev) * frac)
  },
}
