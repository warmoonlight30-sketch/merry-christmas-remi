let context: AudioContext | null = null
let master: GainNode | null = null
let music: GainNode | null = null
let effects: GainNode | null = null
let noise: AudioBuffer | null = null
let timer: ReturnType<typeof setInterval> | undefined
let enabled = false
let nextNote = 0
let step = 0
let lastBoom = 0

// Original gentle melody, generated locally.
const melody = [
  76, 79, 83, 79, 74, 78, 81, 78,
  72, 76, 79, 76, 74, 78, 83, 81,
  76, 79, 84, 83, 79, 76, 74, 71,
  72, 76, 79, 76, 74, 71, 69, 71,
]
const chords = [
  [48, 55, 60, 64],
  [43, 50, 55, 59],
  [45, 52, 57, 60],
  [41, 48, 53, 57],
]

function frequency(note: number) {
  return 440 * 2 ** ((note - 69) / 12)
}

function tone(
  note: number,
  time: number,
  duration: number,
  volume: number,
  soft = false,
) {
  if (!context || !music) return

  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = 'sine'
  oscillator.frequency.value = frequency(note)

  gain.gain.setValueAtTime(0, time)
  gain.gain.linearRampToValueAtTime(volume, time + (soft ? 0.55 : 0.015))
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration)

  oscillator.connect(gain)
  gain.connect(music)
  oscillator.start(time)
  oscillator.stop(time + duration + 0.05)
  oscillator.onended = () => {
    oscillator.disconnect()
    gain.disconnect()
  }
}

function schedule() {
  if (!context || !enabled || context.state !== 'running') return

  while (nextNote < context.currentTime + 0.2) {
    const index = step % melody.length
    tone(melody[index], nextNote, 2.1, 0.065)

    if (step % 8 === 0) {
      const chord = chords[Math.floor(step / 8) % chords.length]
      for (const note of chord) {
        tone(note, nextNote, 5.2, 0.018, true)
      }
    }

    step++
    nextNote += 0.62
  }
}

function initialize() {
  if (context) return

  context = new AudioContext()
  master = context.createGain()
  music = context.createGain()
  effects = context.createGain()

  master.gain.value = 0
  music.gain.value = 0.65
  effects.gain.value = 0.45

  const compressor = context.createDynamicsCompressor()
  compressor.threshold.value = -18
  compressor.ratio.value = 5

  music.connect(master)
  effects.connect(master)
  master.connect(compressor)
  compressor.connect(context.destination)

  noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) {
    samples[i] = Math.random() * 2 - 1
  }
}

export async function setSoundEnabled(value: boolean) {
  if (!value) {
    enabled = false
    if (timer) clearInterval(timer)
    timer = undefined

    if (context && master) {
      master.gain.cancelScheduledValues(context.currentTime)
      master.gain.setTargetAtTime(0, context.currentTime, 0.08)
    }
    return
  }

  initialize()
  if (!context || !master) return

  await context.resume()
  enabled = true
  master.gain.cancelScheduledValues(context.currentTime)
  master.gain.setTargetAtTime(0.7, context.currentTime, 0.15)

  nextNote = context.currentTime + 0.08
  step = 0

  if (timer) clearInterval(timer)
  schedule()
  timer = setInterval(schedule, 100)
}

export function playExplosion(horizontal: number, strength = 1) {
  if (!enabled || !context || !effects || !noise) return
  if (context.state !== 'running') return

  const now = context.currentTime
  if (now - lastBoom < 0.12) return
  lastBoom = now

  const start = now + 0.06 + Math.random() * 0.09

  // Soft low boom.
  const bass = context.createOscillator()
  const bassGain = context.createGain()

  bass.frequency.setValueAtTime(82 + Math.random() * 20, start)
  bass.frequency.exponentialRampToValueAtTime(30, start + 0.5)
  bassGain.gain.setValueAtTime(0.0001, start)
  bassGain.gain.exponentialRampToValueAtTime(0.25 * strength, start + 0.015)
  bassGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.8)

  bass.connect(bassGain)
  bassGain.connect(effects)
  bass.start(start)
  bass.stop(start + 0.85)
  bass.onended = () => {
    bass.disconnect()
    bassGain.disconnect()
  }

  // Fading air and crackle.
  const source = context.createBufferSource()
  const filter = context.createBiquadFilter()
  const gain = context.createGain()
  const pan = context.createStereoPanner()

  source.buffer = noise
  source.playbackRate.value = 0.8 + Math.random() * 0.3
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(1900, start)
  filter.frequency.exponentialRampToValueAtTime(180, start + 1.2)

  pan.pan.value = Math.max(-0.7, Math.min(0.7, horizontal * 1.4 - 0.7))
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(0.18 * strength, start + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.4)

  source.connect(filter)
  filter.connect(gain)
  gain.connect(pan)
  pan.connect(effects)

  source.start(start)
  source.stop(start + 1.5)
  source.onended = () => {
    source.disconnect()
    filter.disconnect()
    gain.disconnect()
    pan.disconnect()
  }
}

export async function pauseSound() {
  if (context?.state === 'running') await context.suspend()
}

export async function resumeSound() {
  if (!context || !enabled) return
  await context.resume()
  nextNote = context.currentTime + 0.1
}