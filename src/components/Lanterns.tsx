import type { CSSProperties } from 'react'

type LanternStyle = CSSProperties & {
  '--size': string
  '--duration': string
  '--delay': string
  '--drift': string
  '--tilt': string
  '--sway': string
  '--strength': number
  '--mirror': number
}

function random(index: number, salt: number) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453
  return value - Math.floor(value)
}

export default function Lanterns() {
  return (
    <div className="lantern-field" aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => {
        const depth = random(i, 1)

        const size =
          depth < 0.45 ? 10 + random(i, 2) * 12 :
          depth < 0.8 ? 28 + random(i, 2) * 20 :
          58 + random(i, 2) * 32

        const duration = 60 - depth * 22 + random(i, 3) * 15

        const style: LanternStyle = {
          left: `${4 + random(i, 4) * 87}%`,
          '--size': `${size}px`,
          '--duration': `${duration}s`,
          '--delay': `${-duration * random(i, 5)}s`,
          '--drift': `${(random(i, 6) - 0.5) * 100}px`,
          '--tilt': `${(random(i, 7) - 0.5) * 14}deg`,
          '--sway': `${6 + random(i, 8) * 5}s`,
          '--strength': 0.58 + depth * 0.4,
          '--mirror': i % 3 === 0 ? -1 : 1,
        }

        return (
          <div
            key={i}
            className={`photo-lantern ${depth > 0.8 ? 'foreground' : ''}`}
            style={style}
          >
            <div className="photo-lantern-sway">
              <div className="photo-lantern-glow" />
              <img
                src="/paper-lantern-optimized.webp"
                alt=""
                draggable={false}
                decoding="async"
                className="photo-lantern-image"
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}