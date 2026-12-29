import { lines } from './lines.js'

// The subtitle and the clip share one clock. Pausing or switching languages
// cannot replay an earlier line or advance to the next one in the queue.
export function advanceDialogue(track, dt, started) {
  if (track.locked) return false
  track.voiceD -= dt
  if (track.voiceD > 0) return false
  if (!track.line && (!started || !track.voices.length)) return false
  track.line = started ? track.voices.shift() || 0 : 0
  track.voiceD = track.line ? lines[track.line][3] + 0.47 : 0
  return true
}
export function spokenLine(id, en) {
  const line = lines[id]
  return line ? { speaker: line[2], text: line[en ? 1 : 0] } : null
}
export function resumePosition(track, now) {
  if (!track.line) return 0
  if (track.voice) return Math.max(0, now - track.voiceAt)
  return track.voiceOffset || 0
}
