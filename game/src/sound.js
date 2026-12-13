export function createSound() {
  let audio
  function unlock() {
    if (!window.AudioContext) return
    audio ??= new AudioContext()
    if (audio.state === 'suspended') audio.resume()
  }
  function play(name) {
    if (!audio) return
    const notes = { move: [420], hit: [154, 86], miss: [660, 490], victory: [392, 494, 587, 784], defeat: [294, 220, 147] }
    notes[name]?.forEach((hz, i) => {
      const tone = audio.createOscillator(), volume = audio.createGain()
      const start = audio.currentTime + i * 0.075
      const length = name === 'victory' ? 0.42 : 0.14
      tone.type = name === 'hit' ? 'triangle' : 'sine'
      tone.frequency.setValueAtTime(hz, start)
      tone.frequency.exponentialRampToValueAtTime(hz * (name === 'miss' ? 0.48 : 0.96), start + length)
      volume.gain.setValueAtTime(0.08, start)
      volume.gain.exponentialRampToValueAtTime(0.0001, start + length)
      tone.connect(volume).connect(audio.destination)
      tone.start(start)
      tone.stop(start + length)
    })
  }
  return { unlock, play }
}
