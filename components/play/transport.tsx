import { useEffect, useRef, useState } from 'react'
const melody = [
  220, 330, 440, 494, 392, 330, 294, 247, 220, 294, 330, 440, 392, 294, 247,
  165,
]
export function Transport({ sound }: { sound: boolean }) {
  const [running, play] = useState(false)
  const [beat, seek] = useState(0)
  const beatRef = useRef(0)
  useEffect(() => {
    if (!running) return
    const ctx =
      sound && typeof window !== 'undefined' && window.AudioContext
        ? new window.AudioContext()
        : null
    function tick(i: number) {
      if (!ctx) return
      const voice = ctx.createOscillator(),
        amp = ctx.createGain()
      voice.type = 'triangle'
      voice.frequency.value = melody[i]
      amp.gain.setValueAtTime(0.075, ctx.currentTime)
      amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28)
      voice.connect(amp).connect(ctx.destination)
      voice.start()
      voice.stop(ctx.currentTime + 0.29)
    }
    let i = beatRef.current
    tick(i)
    const timer = setInterval(() => {
      i = (i + 1) % melody.length
      beatRef.current = i
      seek(i)
      tick(i)
    }, 300)
    return () => {
      clearInterval(timer)
      void ctx?.close()
    }
  }, [running, sound])
  return (
    <div className="transport">
      <small>
        01 / Harbor lights · {sound ? 'Stereo' : 'Muted · enable Sound above'}
      </small>
      <div className="bars" aria-hidden>
        {melody.map((freq, i) => (
          <i
            key={i}
            style={{
              height: freq / 5 + '%',
              background: i === beat ? '#fadd8d' : '#438673',
            }}
          />
        ))}
      </div>
      <button onClick={() => play(!running)}>
        {running ? 'Pause' : 'Play'}
      </button>
      <button
        onClick={() => {
          play(false)
          beatRef.current = 0
          seek(0)
        }}
      >
        Stop
      </button>
      <button
        onClick={() => {
          play(false)
          const next = (beat + 4) % 16
          beatRef.current = next
          seek(next)
        }}
      >
        Seek +4
      </button>
    </div>
  )
}
