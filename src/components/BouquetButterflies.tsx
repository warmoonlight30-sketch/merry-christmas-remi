import { useEffect, useId, useRef } from 'react'
import type { CSSProperties } from 'react'

function BlueButterfly() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const paint = `url(#butterfly-blue-${id})`
  function wings() {
    return <>
      <path d="M48 51C35 49 17 53 14 65C12 74 20 87 30 82C40 79 46 65 49 56Z"
        fill={paint} stroke="#123044" strokeWidth="1.2" />
      <path d="M49 52C43 29 23 9 8 8C2 8 2 17 5 29C10 48 29 59 49 57Z"
        fill={paint} stroke="#123044" strokeWidth="1.25" />
      <g fill="none" stroke="#b3f0fa" strokeWidth=".55" opacity=".57">
        <path d="M47 53Q27 29 9 13M47 54Q26 38 7 27M47 55Q25 46 15 41M47 57Q31 60 20 72M47 56Q37 67 31 78" />
        <path d="M36 41Q28 34 24 20M29 46Q19 39 14 30M35 62Q28 64 24 76" />
      </g>
      <g fill="#e0f8f6" opacity=".68">
        <ellipse cx="8" cy="17" rx="1" ry="1.6" />
        <ellipse cx="11.5" cy="28" rx=".85" ry="1.4" />
        <ellipse cx="18" cy="41" rx=".9" ry="1.2" />
        <ellipse cx="20" cy="69" rx=".8" ry="1.1" />
      </g>
    </>
  }
  return <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id={`butterfly-blue-${id}`} cx="82%" cy="65%" r="88%">
        <stop offset="0" stopColor="#a6f2f3" />
        <stop offset=".34" stopColor="#4ac8e7" />
        <stop offset=".68" stopColor="#2b80c6" />
        <stop offset=".9" stopColor="#17548e" />
        <stop offset="1" stopColor="#132f4d" />
      </radialGradient>
    </defs>
    <g className="fg-butterfly-wing fg-butterfly-wing-left">{wings()}</g>
    <g className="fg-butterfly-wing fg-butterfly-wing-right">
      <g transform="translate(100 0) scale(-1 1)">{wings()}</g>
    </g>
    <path d="M49 35Q45.8 45 48 58Q48 69 50 76Q52 69 52 58Q54.2 45 51 35Z" fill="#263342" />
    <ellipse cx="50" cy="35" rx="2.4" ry="3" fill="#263342" />
    <path d="M49 34Q44 25 42 25M51 34Q56 25 58 25" fill="none" stroke="#3f4b56" strokeWidth=".8" strokeLinecap="round" />
    <path d="M49 43L49 60" fill="none" stroke="#b2d7d8" strokeWidth=".5" opacity=".65" />
  </svg>
}

export default function BouquetButterflies() {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const flyers = Array.from(host.current?.querySelectorAll<HTMLSpanElement>('.fg-butterfly-flight') ?? [])
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let elapsed = 0, previous = 0, lastPaint = 0, raf = 0
    const settings = [
      { phase: .4, speed: .43, rx: .44, ry: .35, size: 1 },
      { phase: 2.65, speed: -.34, rx: .40, ry: .43, size: .84 },
      { phase: 4.55, speed: .28, rx: .46, ry: .31, size: .70 },
    ]
    function paint() {
      flyers.forEach((node, index) => {
        const s = settings[index], t = elapsed * s.speed + s.phase
        const x = .5 + s.rx * Math.cos(t) + .025 * Math.sin(t * 3 + index)
        const y = .49 + s.ry * Math.sin(t) + .035 * Math.cos(t * 2 + index)
        const dx = (-s.rx * Math.sin(t) + .075 * Math.cos(t * 3 + index)) * s.speed
        const dy = (s.ry * Math.cos(t) - .07 * Math.sin(t * 2 + index)) * s.speed
        const heading = Math.atan2(dy, dx) * 180 / Math.PI + 90
        const depth = Math.sin(t + .5)
        node.style.left = `${x * 100}%`
        node.style.top = `${y * 100}%`
        node.style.transform = `translate(-50%,-50%) rotate(${heading}deg) scale(${s.size * (.92 + .12 * depth)})`
        node.style.zIndex = index === 2 && depth < -.5 ? '1' : '4'
      })
    }
    function frame(now: number) {
      if (document.hidden) return
      if (previous) elapsed += Math.max(0, (now - previous) / 1000)
      previous = now
      if (now - lastPaint >= 1000 / 30) {
        lastPaint = now - (now - lastPaint) % (1000 / 30)
        paint()
      }
      raf = requestAnimationFrame(frame)
    }
    function visibility() {
      cancelAnimationFrame(raf); previous = 0
      if (!document.hidden && !reduced) raf = requestAnimationFrame(frame)
    }
    paint()
    if (!reduced) raf = requestAnimationFrame(frame)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [])
  return <div ref={host} className="fg-butterfly-layer" aria-hidden="true">
    {[0, 1, 2].map(index => <span key={index} className="fg-butterfly-flight"
      style={{ '--flap-duration': `${.28 + index * .045}s`, '--flap-delay': `${index * -.09}s` } as CSSProperties}>
      <span className="fg-butterfly-bob"><BlueButterfly /></span>
    </span>)}
  </div>
}