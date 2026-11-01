import { useEffect, useRef, useState } from 'react'
import { Application, Container, Sprite, Texture } from 'pixi.js'

type Star = {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  life: number
  color: number
  width: number
  drag: number
  gravity: number
  head: Sprite
  lines: Sprite[]
  points: number[]
}

type Rocket = {
  x: number
  y: number
  tx: number
  ty: number
  color: number
  style: number
  head: Sprite
}

const PALETTE = [
  0xffbf67,
  0xffd891,
  0xff5378,
  0x92bdff,
  0xd3a0ff,
  0x95ffe0,
]

export default function Fireworks({ auto }: { auto: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const autoRef = useRef(auto)
  const [error, setError] = useState(false)

  useEffect(() => {
    autoRef.current = auto
  }, [auto])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const app = new Application()
    let disposed = false
    let cleanup: (() => void) | undefined

    async function start() {
      await app.init({
        resizeTo: host!,
        backgroundAlpha: 0,
        preference: 'webgl',
        resolution: Math.min(devicePixelRatio || 1, 1.25),
        antialias: false,
        autoDensity: true,
        autoStart: false,
      })

      if (disposed) {
        app.destroy(true, { children: true })
        return
      }

      host!.appendChild(app.canvas)
      app.ticker.maxFPS = 60

      const source = document.createElement('canvas')
      source.width = source.height = 32
      const ctx = source.getContext('2d')

      if (!ctx) {
        app.destroy(true, { children: true })
        throw new Error('Unable to create texture')
      }

      const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
      gradient.addColorStop(0, '#fff')
      gradient.addColorStop(0.15, '#fff')
      gradient.addColorStop(0.4, 'rgba(255,255,255,.35)')
      gradient.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, 32, 32)

      const glow = Texture.from(source)
      const layer = new Container()
      layer.eventMode = 'none'
      app.stage.addChild(layer)

      const mobile = innerWidth < 700
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      const maxStars = reduced ? 100 : mobile ? 650 : 1500
      const trailLength = reduced ? 5 : mobile ? 8 : 12
      const stars: Star[] = []
      const rockets: Rocket[] = []
      const heads: Sprite[] = []
      const lines: Sprite[] = []

      // Reuse all graphics. No blur filters or new sprites during animation.
      for (let i = 0; i < maxStars + 8; i++) {
        const sprite = new Sprite(glow)
        sprite.anchor.set(0.5)
        sprite.blendMode = 'add'
        sprite.visible = false
        layer.addChild(sprite)
        heads.push(sprite)
      }

      for (let i = 0; i < maxStars * trailLength; i++) {
        const sprite = new Sprite(Texture.WHITE)
        sprite.anchor.set(0, 0.5)
        sprite.blendMode = 'add'
        sprite.visible = false
        layer.addChild(sprite)
        lines.push(sprite)
      }

      function addStar(
        x: number, y: number,
        vx: number, vy: number,
        color: number, life: number,
        width: number, willow = false,
      ) {
        if (stars.length >= maxStars || !heads.length ||
          lines.length < trailLength) return

        const head = heads.pop()!
        head.visible = true
        head.tint = color

        const segments: Sprite[] = []
        for (let i = 0; i < trailLength; i++) {
          const line = lines.pop()!
          line.tint = color
          segments.push(line)
        }

        stars.push({
          x, y, vx, vy, color, life, width,
          age: 0,
          drag: willow ? 0.27 : 0.46,
          gravity: willow ? 52 : 38,
          head,
          lines: segments,
          points: new Array((trailLength + 1) * 2).fill(0).map(
            (_, i) => i % 2 === 0 ? x : y,
          ),
        })
      }

      function explode(x: number, y: number, color: number, style: number) {
        // HANABI_AUDIO_EVENT
        window.dispatchEvent(
          new CustomEvent('hanabi-explosion', {
            detail: { x: x / app.screen.width },
          }),
        );

        // SAKURA_FLASH: illuminate the background at each explosion.
        const scene = host!.closest('.hanabi')
        const light = scene?.querySelector<HTMLElement>('.sakura-light')
        const tint = scene?.querySelector<HTMLElement>('.sakura-tint')

        if (light && tint) {
          const px = x / app.screen.width * 100
          const py = y / app.screen.height * 100
          const hex = '#' + color.toString(16).padStart(6, '0')

          const mask = `radial-gradient(ellipse at ${px}% ${py}%, black 5%, rgba(0,0,0,.75) 40%, transparent 90%)`

          light.style.maskImage = mask
          light.style.webkitMaskImage = mask

          tint.style.background = `radial-gradient(ellipse at ${px}% ${py}%, ${hex}88, ${hex}33 48%, transparent 88%)`

          for (const element of [light, tint]) {
            for (const animation of element.getAnimations()) {
              animation.cancel()
            }

            element.animate(
              [
                { opacity: 0, offset: 0 },
                { opacity: reduced ? 0.35 : 0.85, offset: 0.06 },
                { opacity: 0.25, offset: 0.28 },
                { opacity: 0, offset: 1 },
              ],
              {
                duration: reduced ? 1400 : 1050,
                easing: 'ease-out',
              },
            )
          }
        }

        // HANABI_SHAPES_V1
        if (style >= 3) {
          const kind = style - 3
          const scale = Math.max(
            0.5,
            Math.min(1.2, Math.min(app.screen.width, app.screen.height) / 720),
          )

          const count = reduced ? 48 : mobile ? 100 : 170
          const speed = 225 * scale * (1 + Math.random() * 0.25)
          const shapeColor =
            kind === 0 ? 0xff638f :
            kind === 1 ? 0xa8baff :
            0xffd34e

          function shapePoint(t: number): [number, number] {
            if (kind === 0) {
              // Heart silhouette, with its point facing down.
              const sx = 16 * Math.pow(Math.sin(t), 3)
              const sy =
                13 * Math.cos(t) -
                5 * Math.cos(2 * t) -
                2 * Math.cos(3 * t) -
                Math.cos(4 * t)

              return [sx / 17, -sy / 17]
            }

            if (kind === 1) {
              // Four butterfly wings, using a smooth parametric outline.
              const radius =
                Math.exp(Math.cos(t)) -
                2 * Math.cos(4 * t) -
                Math.pow(Math.sin(t / 12), 5)

              return [
                Math.sin(t) * radius / 3.7,
                -Math.cos(t) * radius / 3.7,
              ]
            }

            // Rose fireworks: layered petal silhouette.
            const petals = 6
            const radius =
              0.69 +
              0.17 * Math.cos(petals * t - Math.PI / 2) +
              0.025 * Math.cos(petals * 2 * t)
            
            return [Math.cos(t) * radius, -Math.sin(t) * radius]
          }

          const startIndex = stars.length

          // A clear outline with a second inner outline for depth.
          for (let ring = 0; ring < 2; ring++) {
            const ringScale = ring === 0 ? 1 : 0.91
            const ringCount = ring === 0 ? count : Math.floor(count * 0.65)

            for (let i = 0; i < ringCount; i++) {
              const t = i / ringCount * Math.PI * 2
              const [sx, sy] = shapePoint(t)

              emitShapeStar(
                sx * speed * ringScale,
                sy * speed * ringScale,
                ring === 0 ? (kind === 2 ? 0xff3d64 : shapeColor) : (kind === 2 ? 0xffffd8 : 0xffefcf),
              )
            }
          }

          if (kind === 2) {
            // Bright inner curl for the rose center.
            const spiralCount = Math.max(24, Math.floor(count * 0.42))
            for (let i = 0; i < spiralCount; i++) {
              const progress = i / Math.max(1, spiralCount - 1)
              const angle = progress * Math.PI * 5
              const radius = 0.035 + progress * 0.36
              emitShapeStar(
                Math.cos(angle) * radius * speed,
                Math.sin(angle) * radius * speed,
                i % 4 === 0 ? 0xffc9d8 : 0xff6688,
              )
            }
          }
                    function emitShapeStar(vx: number, vy: number, tint: number) {
            addStar(
              x, y, vx, vy,
              tint,
              2.8 + Math.random() * 0.25,
              1.15,
            )
          }

          // Keep the outline recognizable before it gently falls.
          for (let i = startIndex; i < stars.length; i++) {
            stars[i].gravity = 13
            stars[i].drag = 0.48
          }

          // Butterfly body and antennae.
          if (kind === 1) {
            for (let i = 0; i < 18; i++) {
              const v = i / 17
              emitShapeStar(0, (v - 0.5) * speed * 1.2, 0xffefda)
            }

            for (const side of [-1, 1]) {
              for (let i = 0; i < 9; i++) {
                const v = i / 8
                emitShapeStar(
                  side * v * speed * 0.22,
                  -speed * (0.55 + v * 0.25),
                  0xffefda,
                )
              }
            }

            for (let i = startIndex; i < stars.length; i++) {
              stars[i].gravity = 13
              stars[i].drag = 0.48
            }
          }

          // A brief white-gold explosion at the center.
          for (let i = 0; i < 8; i++) {
            addStar(
              x, y,
              (Math.random() - 0.5) * 45,
              (Math.random() - 0.5) * 45,
              0xfff3d7,
              0.3,
              2.3,
            )
          }

          return
        }

        const scale = Math.max(
          0.48,
          Math.min(1.15, Math.min(app.screen.width, app.screen.height) / 720),
        )
        const count = reduced ? 34 : mobile ? 95 : 175
        const willow = style === 1
                // HANABI_LARGE_BURSTS_V1
        const burstSize = 1.25 + Math.random() * 0.5
        const speed = (willow ? 265 : 310) * scale * burstSize

        // Outer shell: evenly spaced rays with slight natural variation.
        for (let i = 0; i < count; i++) {
          const angle = i / count * Math.PI * 2 + Math.random() * 0.025
          const velocity = speed * (0.82 + Math.random() * 0.22)
          const tint = willow ? 0xffc478 : color

          addStar(
            x, y,
            Math.cos(angle) * velocity,
            Math.sin(angle) * velocity,
            tint,
            willow ? 3.8 + Math.random() * 0.8 : 2.8 + Math.random() * 0.8,
            0.9 + Math.random() * 0.7,
            willow,
          )
        }

        // Inner shell in a different color.
        const innerColor = style === 2 ? 0xff6689 : 0xffe5ad
        for (let i = 0; i < count * 0.4; i++) {
          const angle = Math.random() * Math.PI * 2
          const velocity = speed * (0.28 + Math.random() * 0.35)

          addStar(
            x, y,
            Math.cos(angle) * velocity,
            Math.sin(angle) * velocity,
            innerColor,
            1.5 + Math.random() * 0.8,
            1.1,
          )
        }

                // Bright central flare that fades quickly.
        addStar(x, y, 0, 0, 0xfff4df, 0.22, mobile ? 11 : 17);

        // Brief white-hot core.
        for (let i = 0; i < 10; i++) {
          addStar(
            x, y,
            (Math.random() - 0.5) * 65,
            (Math.random() - 0.5) * 65,
            0xfff4d5,
            0.25 + Math.random() * 0.25,
            2.8,
          )
        }
      }

      let launchTime = -Infinity
      let sequence = 0

      function launch(x: number, y: number) {
        // Wait for space instead of cutting off a shaped explosion.
        if (stars.length > maxStars * 0.72 || rockets.length >= 4) return;
        if (rockets.length >= 5 || !heads.length) return
        if (performance.now() - launchTime < 140) return

        launchTime = performance.now()
        const head = heads.pop()!
        head.visible = true
        head.tint = 0xffe8bd
        head.alpha = 1
        head.width = 7
        head.height = 17

        rockets.push({
          x: app.screen.width * (0.18 + Math.random() * 0.64),
          y: app.screen.height + 10,
          tx: x,
          ty: Math.max(60, Math.min(y, app.screen.height * 0.65)),
          color: PALETTE[sequence % PALETTE.length],
          style: sequence++ % 6,
          head,
        })
      }

      function randomLaunch() {
        launch(
          app.screen.width * (0.18 + Math.random() * 0.64),
          app.screen.height * (0.22 + Math.random() * 0.24),
        )
      }

      function pointer(event: PointerEvent) {
        const rect = app.canvas.getBoundingClientRect()
        launch(
          (event.clientX - rect.left) / rect.width * app.screen.width,
          (event.clientY - rect.top) / rect.height * app.screen.height,
        )
      }

      function key(event: KeyboardEvent) {
        if (event.code === 'Space' || event.code === 'Enter') {
          event.preventDefault()
          randomLaunch()
        }
      }

      function visibility() {
        if (document.hidden) app.stop()
        else app.start()
      }

      app.canvas.tabIndex = 0
      app.canvas.setAttribute('role', 'img')
      app.canvas.setAttribute('aria-label',
        'Automatic fireworks show. Click or press Space for an extra firework.')
      app.canvas.addEventListener('pointerdown', pointer)
      app.canvas.addEventListener('keydown', key)
      document.addEventListener('visibilitychange', visibility)

      let elapsed = 0
      let interval = 0.25
      let sampleElapsed = 0

      app.ticker.add(ticker => {
        const dt = Math.min(ticker.deltaMS / 1000, 0.033)
        elapsed += dt
        sampleElapsed += dt

        // Sample trails at a fixed rate, independent of display refresh rate.
        const sample = sampleElapsed >= 1 / 30
        if (sample) sampleElapsed %= 1 / 30

        if (autoRef.current && elapsed >= interval) {
          elapsed = 0
          interval = reduced ? 3 : mobile ? 0.7 + Math.random() * 0.25 : 0.4 + Math.random() * 0.3
          randomLaunch()
        }

        for (let i = rockets.length - 1; i >= 0; i--) {
          const rocket = rockets[i]
          const dx = rocket.tx - rocket.x
          const dy = rocket.ty - rocket.y
          const distance = Math.hypot(dx, dy)
          const step = 650 * dt

          if (distance <= step) {
            rocket.head.visible = false
            heads.push(rocket.head)
            rockets.splice(i, 1)
            explode(rocket.tx, rocket.ty, rocket.color, rocket.style)
            continue
          }

          rocket.x += dx / distance * step
          rocket.y += dy / distance * step
          rocket.head.position.set(rocket.x, rocket.y)
          rocket.head.rotation = Math.atan2(dy, dx) + Math.PI / 2

          if (sample) {
            addStar(
              rocket.x, rocket.y,
              (Math.random() - 0.5) * 15, 22,
              0xffc578, 0.45, 0.7,
            )
          }
        }

        for (let i = stars.length - 1; i >= 0; i--) {
          const star = stars[i]
          star.age += dt

          if (star.age >= star.life) {
            star.head.visible = false
            heads.push(star.head)
            for (const line of star.lines) {
              line.visible = false
              lines.push(line)
            }
            stars[i] = stars[stars.length - 1]
            stars.pop()
            continue
          }

          const drag = Math.exp(-star.drag * dt)
          star.vx *= drag
          star.vy = star.vy * drag + star.gravity * dt
          star.x += star.vx * dt
          star.y += star.vy * dt

          if (sample) {
            for (let j = star.points.length - 1; j >= 2; j--) {
              star.points[j] = star.points[j - 2]
            }
            star.points[0] = star.x
            star.points[1] = star.y
          }

          const fade = Math.min(1, (star.life - star.age) / 1.2)
          const brightness = fade * (0.8 + Math.sin(star.age * 27) * 0.2)
          star.head.position.set(star.x, star.y)
          star.head.width = star.head.height = star.width * 5
          star.head.alpha = brightness
          star.head.tint = star.age < 0.18 ? 0xffffff : star.color

          for (let j = 0; j < star.lines.length; j++) {
            const line = star.lines[j]
            const x1 = j === 0 ? star.x : star.points[j * 2]
            const y1 = j === 0 ? star.y : star.points[j * 2 + 1]
            const x2 = star.points[(j + 1) * 2]
            const y2 = star.points[(j + 1) * 2 + 1]
            const dx = x2 - x1
            const dy = y2 - y1

            line.visible = true
            line.position.set(x1, y1)
            line.width = Math.hypot(dx, dy) + 0.3
            line.height = star.width * (1 - j / trailLength * 0.65)
            line.rotation = Math.atan2(dy, dx)
            line.alpha = brightness * (1 - j / trailLength) * 0.75
          }
        }
      })

      cleanup = () => {
        app.canvas.removeEventListener('pointerdown', pointer)
        app.canvas.removeEventListener('keydown', key)
        document.removeEventListener('visibilitychange', visibility)
        app.destroy(true, { children: true })
        glow.destroy(true)
      }

      if (!document.hidden) app.start()
      if (!reduced && autoRef.current) {
        launch(app.screen.width * 0.65, app.screen.height * 0.3)
      }
    }

    void start().catch((cause: unknown) => {
      console.error(cause)
      if (!disposed) setError(true)
    })

    return () => {
      disposed = true
      cleanup?.()
    }
  }, [])

  return (
    <div className="fireworks-layer" ref={hostRef}>
      {error && <p className="render-error">
        Fireworks could not start. Check browser hardware acceleration.
      </p>}
    </div>
  )
}