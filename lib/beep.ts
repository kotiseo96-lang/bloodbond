let context: AudioContext | null = null

// Browsers keep sound off until the person has clicked or typed something on the site
function unlock() {
  context ??= new AudioContext()
  if (context.state !== "running") context.resume().catch(() => {})
}

/** Turns sound on now if the browser allows it, or else at the first click or key press. Returns the clean up. */
export function prepareBeep() {
  unlock()
  window.addEventListener("pointerdown", unlock)
  window.addEventListener("keydown", unlock)
  return () => {
    window.removeEventListener("pointerdown", unlock)
    window.removeEventListener("keydown", unlock)
  }
}

/** Two short tones. Stays silent if the browser has not allowed sound yet. */
export function playBeep() {
  if (context?.state !== "running") return
  for (const [index, frequency] of [880, 1175].entries()) {
    const start = context.currentTime + index * 0.18
    const tone = context.createOscillator()
    const volume = context.createGain()
    tone.frequency.value = frequency
    volume.gain.setValueAtTime(0.0001, start)
    volume.gain.exponentialRampToValueAtTime(0.3, start + 0.02)
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.16)
    tone.connect(volume).connect(context.destination)
    tone.start(start)
    tone.stop(start + 0.17)
  }
}
