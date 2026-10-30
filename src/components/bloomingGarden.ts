// A lightweight Canvas garden. Stems stay still; the petal surfaces unfurl in 3D.
type Point = { x: number; y: number; z: number }
type RGB = [number, number, number]
type Petal = {
  closed: Point[]; open: Point[]; rimClosed: Point[]; rimOpen: Point[]
  base: Point; tipClosed: Point; tipOpen: Point; color: RGB
  delay: number; duration: number; light: number; depth0: number; depth1: number; ring: number; flower: number
}
type Bell = { x: number; y: number; size: number; lean: number; delay: number }
const TAU = Math.PI * 2
const P = (x = 0, y = 0, z = 0): Point => ({ x, y, z })
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t) }
const color = (c: RGB, amount = 1, alpha = 1) => `rgba(${c.map(v => Math.round(Math.min(255, v * amount))).join(',')},${alpha})`
const blend = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]

export function mountGarden(host: HTMLDivElement) {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d', { alpha: true })
  if (!ctx) throw new Error('Canvas is unavailable')
  let c: CanvasRenderingContext2D = ctx
  const still = document.createElement('canvas')
  const back = still.getContext('2d')!
  const full = document.createElement('canvas')
  const fullContext = full.getContext('2d')!
  let cacheReady = false, ready = false
  host.appendChild(canvas)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const petals: Petal[] = [], bells: Bell[] = []
  const stems: Array<{ points: number[]; width: number }> = []
  const leaves: Array<{ base: Point; tip: Point; width: number; tone: number }> = []
  let width = 1, height = 1, dpr = 1, scale = 1, ox = 0, oy = 0
  const root = P(0, -4.65)
  const leaf = (base: Point, tip: Point, w: number, tone = 0) => leaves.push({ base, tip, width: w, tone })
  const stem = (points: number[], w = .025) => stems.push({ points, width: w })

  function rose(center: Point, size: number, shade: RGB, tiltX: number, tiltY: number,
      delay: number, seed: number) {
    const transform = (v: Point): Point => {
      const y = v.y * Math.cos(tiltX) - v.z * Math.sin(tiltX)
      const z = v.y * Math.sin(tiltX) + v.z * Math.cos(tiltX)
      return P(center.x + size * (v.x * Math.cos(tiltY) + z * Math.sin(tiltY)),
        center.y + y * size, center.z + size * (z * Math.cos(tiltY) - v.x * Math.sin(tiltY)))
    }
    ;[10, 9, 8, 7, 6, 5, 4, 3, 3].forEach((count, ring) => {
      for (let n = 0; n < count; n++) {
        const a = n / count * TAU + ring * .57 + seed + Math.sin(n * 7.31 + ring * 3.9) * .13
        const variation = Math.sin(n * 13.13 + ring * 7.71 + seed)
        const length = [1.69, 1.43, 1.19, .94, .70, .50, .34, .22, .14][ring] * (1 + variation * .1)
        const surface = (s: number, u: number, opened: boolean): Point => {
          const ss = s * (1 - .10 * u * u - .10 * Math.pow(u, 4) + .04 * Math.sin(u * 5 + variation) * s * s)
          const angle = a + u * ((5.1 + variation * .38) / count) * (.12 + .88 * Math.sin(s * Math.PI / 2))
          const curl = opened ? 2.65 - ring * .17 + variation * .20 : .14 + ring * .045
          const r = Math.max(.008, .15 - ring * .022) + length * (1 - Math.cos(ss * curl)) / curl
          let z = -.27 + ring * .047 + length * Math.sin(ss * curl) / curl
          z += length * .15 * u * u * Math.sin(Math.PI * s)
          if (opened) z += .043 * Math.sin(u * 8 + variation * 3) * Math.pow(s, 9)
          return transform(P(r * Math.cos(angle), r * Math.sin(angle), z))
        }
        const outline = (opened: boolean, rimOnly = false) => {
          const points: Point[] = []
          if (!rimOnly) for (let i = 0; i <= 22; i++) points.push(surface(i / 22, -1, opened))
          for (let i = 0; i <= 30; i++) points.push(surface(1, -1 + i / 15, opened))
          if (!rimOnly) for (let i = 22; i >= 0; i--) points.push(surface(i / 22, 1, opened))
          return points
        }
        const closed = outline(false), open = outline(true)
        const depth = (p: Point[]) => p.reduce((sum, v) => sum + v.z, 0) / p.length
        petals.push({ closed, open, rimClosed: outline(false, true), rimOpen: outline(true, true),
          base: surface(.05, 0, true), tipClosed: surface(1, 0, false), tipOpen: surface(1, 0, true),
          color: blend(shade, [255, 221, 218], .03 + (8 - ring) * .012),
          delay: delay + ring * .38 + n * .03, duration: 11.5 + ring * .28,
          light: .83 + .15 * Math.sin(a + .8) + variation * .035,
          depth0: depth(closed), depth1: depth(open), ring, flower: center.z })
      }
    })
    const end = transform(P(0, 0, -.4))
    stem([root.x, root.y, center.x * .25, -.9, center.x * .85, center.y - 1.5, end.x, end.y], .036 * size)
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU
      const base = transform(P(0, 0, -.35))
      const tip = transform(P(.62 * Math.cos(a), .62 * Math.sin(a), -.52))
      leaf(base, tip, .11 * size, -.2)
    }
  }

  leaf(root, P(-2.8, 1.0, -.9), .61)
  leaf(root, P(2.8, 1.4, -.9), .66)
  leaf(root, P(.8, 2.4, -1.5), .5, -.1)
  leaf(P(-.5, -2.4), P(-3.35, -.55), .48)
  leaf(P(.3, -2.5), P(3.3, -.75), .49)
  leaf(P(-.1, -3.4, .6), P(-2.55, -2.0, 1), .5, .15)
  leaf(P(.2, -3.5, .7), P(2.5, -2.35, 1), .52, .15)
  leaf(P(-1.1, -.1), P(-2.9, 1.6), .34)
  leaf(P(1.1, -.5), P(2.9, .8), .33)
  leaf(P(-.3, -1.3), P(-2.5, .3, 1), .38, .1)
  leaf(P(.2, -1.5), P(2.25, -.3, 1), .38, .1)

  rose(P(-.18, 2.35, .35), 1.12, [236, 162, 183], -.30, -.12, .3, 1)
  rose(P(-1.96, .66, 1.0), .81, [243, 180, 191], -.15, -.35, 1.8, 4)
  rose(P(1.96, 1.03, .45), .94, [234, 158, 174], -.38, .30, 1.1, 8)
  rose(P(-2.15, 2.8, -.65), .53, [244, 229, 203], -.22, -.4, 3.4, 2)
  rose(P(.4, -.98, 1.55), .64, [242, 228, 207], -.38, .12, 2.9, 6)

  function bezier(p: number[], t: number) {
    const b = 1 - t
    return P(b * b * b * p[0] + 3 * b * b * t * p[2] + 3 * b * t * t * p[4] + t * t * t * p[6],
      b * b * b * p[1] + 3 * b * b * t * p[3] + 3 * b * t * t * p[5] + t * t * t * p[7])
  }
  function spray(x: number, y: number, side: number, seed: number) {
    const branch = [x * .08, -4.65, x * .8, -.4, x - side * .7, y + .8, x + side * .7, y]
    stem(branch, .024)
    for (let i = 0; i < 9; i++) {
      const p = bezier(branch, .35 + i * .075)
      const reach = (i % 2 === 0 ? 1 : -.7) * side
      const x2 = p.x + reach * (.43 - i * .014), y2 = p.y - .09
      stem([p.x, p.y, p.x + reach * .22, p.y + .20,
        x2, p.y + .18, x2, y2], .013)
      bells.push({ x: x2, y: y2, size: .8 - i * .023, lean: reach * .14,
        delay: .8 + seed * .25 + i * .17 })
    }
    const p = bezier(branch, 1)
    bells.push({ x: p.x, y: p.y - .03, size: .59, lean: -.12 * side, delay: 2.5 })
  }
  spray(-2.45, 4.25, -1, 0)
  spray(1.65, 4.45, 1, 2)
  spray(-3.1, 1.9, -1, 4)
  spray(3.0, 2.8, 1, 1)

  function drawLeaf(l: typeof leaves[number]) {
    const { base, tip } = l
    const dx = tip.x - base.x, dy = tip.y - base.y, length = Math.hypot(dx, dy)
    back.save(); back.translate(base.x, -base.y); back.rotate(Math.atan2(-dy, dx))
    const g = back.createLinearGradient(0, -l.width, length * .1, l.width)
    g.addColorStop(0, color([49, 88, 65], .85 + l.tone))
    g.addColorStop(.48, color([77, 119, 83], .9 + l.tone))
    g.addColorStop(.52, color([47, 89, 62], .9 + l.tone))
    g.addColorStop(1, '#123c2d')
    back.beginPath(); back.moveTo(0, 0)
    back.bezierCurveTo(length * .18, -l.width * 1.1, length * .68, -l.width * 1.13, length, 0)
    back.bezierCurveTo(length * .57, l.width, length * .12, l.width * .95, 0, 0)
    back.fillStyle = g; back.fill()
    back.strokeStyle = '#a5c18d38'; back.lineWidth = .009
    back.beginPath(); back.moveTo(length * .06, 0)
    back.quadraticCurveTo(length * .55, -.045, length * .95, 0); back.stroke()
    for (let k = 1; k < 8; k++) {
      const t = k / 9, x = length * t, w = Math.sin(t * Math.PI) * l.width * .72
      back.strokeStyle = '#bdd19d12'; back.lineWidth = .004
      for (const sign of [-1, 1]) {
        back.beginPath(); back.moveTo(x * .7, 0)
        back.quadraticCurveTo(x * .94, sign * w * .7, x + length * .1, sign * w); back.stroke()
      }
    }
    back.restore()
  }

  function drawStill() {
    back.setTransform(1, 0, 0, 1, 0, 0); back.clearRect(0, 0, still.width, still.height)
    back.setTransform(scale * dpr, 0, 0, scale * dpr, ox * dpr, oy * dpr)
    for (const s of stems) {
      const p = s.points
      back.beginPath(); back.moveTo(p[0], -p[1]); back.bezierCurveTo(p[2], -p[3], p[4], -p[5], p[6], -p[7])
      back.strokeStyle = '#355b3c'; back.lineCap = 'round'; back.lineWidth = s.width * 1.7; back.stroke()
      back.strokeStyle = '#89a16b99'; back.lineWidth = s.width * .6; back.stroke()
    }
    leaves.sort((a, b) => a.tip.z - b.tip.z).forEach(drawLeaf)
  }

  function drawBell(b: Bell, time: number) {
    const opening = ease((time - b.delay) / 10), w = lerp(.125, .225, opening)
    c.save(); c.translate(b.x, -b.y); c.rotate(b.lean); c.scale(b.size, b.size)
    // The flower is full height from the first frame; only its mouth opens.
    const g = c.createLinearGradient(-w, 0, w, .25)
    g.addColorStop(0, '#9dbab2'); g.addColorStop(.23, '#e6f1e5')
    g.addColorStop(.53, '#fffbed'); g.addColorStop(.83, '#c5d9cb'); g.addColorStop(1, '#86a9a5')
    if (opening > .03) {
      c.beginPath(); c.ellipse(0, .43, w * .88, .055 * opening, 0, 0, TAU)
      c.fillStyle = '#5b7060'; c.fill()
      c.beginPath(); c.moveTo(-.025, .35); c.lineTo(-.023, .45)
      c.moveTo(.026, .35); c.lineTo(.025, .455)
      c.strokeStyle = '#d9c785'; c.lineWidth = .016 * opening; c.stroke()
    }
    c.beginPath(); c.moveTo(-.022, -.01)
    c.bezierCurveTo(-.035, .06, -w * .8, .07, -w * .89, .24)
    c.bezierCurveTo(-w, .33, -w * .75, .36, -w * 1.06, .45)
    const mouth = .42 + .018 * opening
    c.quadraticCurveTo(-w * .85, .50 + .018 * opening, -w * .64, mouth)
    c.quadraticCurveTo(-w * .36, .51 + .015 * opening, -w * .15, mouth + .01)
    c.quadraticCurveTo(w * .12, .51 + .02 * opening, w * .34, mouth)
    c.quadraticCurveTo(w * .7, .50 + .02 * opening, w * .83, mouth - .01)
    c.quadraticCurveTo(w * 1.15, .48, w * .9, .36)
    c.bezierCurveTo(w * 1.02, .16, w * .7, .075, .025, .01)
    c.closePath(); c.fillStyle = g; c.fill()
    c.strokeStyle = '#f8ffeb66'; c.lineWidth = .008; c.stroke()
    c.beginPath(); c.moveTo(-w * .43, .12); c.quadraticCurveTo(-w * .7, .24, -w * .45, .35)
    c.strokeStyle = '#ffffff88'; c.lineWidth = .013; c.stroke()
    c.beginPath(); c.ellipse(0, .015, .04, .018, 0, 0, TAU)
    c.fillStyle = '#719272'; c.fill(); c.restore()
  }

  function path(a: Point[], b: Point[], t: number) {
    c.beginPath()
    for (let i = 0; i < a.length; i++) {
      const x = lerp(a[i].x, b[i].x, t), y = -lerp(a[i].y, b[i].y, t)
      if (i === 0) c.moveTo(x, y); else c.lineTo(x, y)
    }
  }
  function drawPetal(p: Petal, t: number) {
    const tx = lerp(p.tipClosed.x, p.tipOpen.x, t)
    const ty = -lerp(p.tipClosed.y, p.tipOpen.y, t)
    const g = c.createLinearGradient(p.base.x, -p.base.y, tx, ty)
    const cream = p.color[0] - p.color[2] > 25
    const shadow: RGB = cream ? [117, 107, 78] : [112, 48, 77]
    g.addColorStop(0, color(blend(shadow, p.color, .18), p.light))
    g.addColorStop(.30, color(blend(shadow, p.color, .69), p.light))
    g.addColorStop(.69, color(p.color, p.light))
    g.addColorStop(.9, color(blend(p.color, [255, 229, 215], .22), p.light))
    g.addColorStop(1, color(blend(p.color, [255, 237, 216], .48), p.light))
    path(p.closed, p.open, t); c.closePath(); c.fillStyle = g; c.fill()
    c.save(); c.clip()
    const dx = tx - p.base.x, dy = ty + p.base.y, len = Math.max(.01, Math.hypot(dx, dy))
    const midX = (p.base.x + tx) * .5, midY = (-p.base.y + ty) * .5
    const span = len * .46
    const fold = c.createLinearGradient(midX - dy / len * span, midY + dx / len * span,
      midX + dy / len * span, midY - dx / len * span)
    fold.addColorStop(0, 'rgba(73,23,44,.15)'); fold.addColorStop(.42, 'rgba(255,245,227,.11)')
    fold.addColorStop(.66, 'rgba(255,238,219,.04)'); fold.addColorStop(1, 'rgba(73,23,44,.12)')
    c.fillStyle = fold; c.fillRect(-6, -7, 12, 14); c.restore()
    // A fine illuminated rolled edge, rather than a ring around the whole flower.
    path(p.rimClosed, p.rimOpen, t)
    c.lineWidth = .004; c.strokeStyle = color(blend(p.color, [255, 240, 221], .60), 1, .20)
    c.stroke()
  }

  function resize() {
    const box = host.getBoundingClientRect(); width = box.width; height = box.height
    if (!width || !height) return
    const portrait = width / height <= 1.05
    dpr = Math.min(window.devicePixelRatio || 1, 1.75)
    for (const target of [canvas, still, full]) { target.width = Math.round(width * dpr); target.height = Math.round(height * dpr) }
    if (portrait) {
      const top = Math.min(235, height * .32), bottom = height - 120
      scale = Math.min(width / 8.6, (bottom - top) / 10)
      ox = width * .5; oy = (top + bottom) * .5 + .1 * scale
    } else {
      scale = Math.min(width * .57 / 8.6, height / 11.4)
      ox = width * .69; oy = height * .51
    }
    drawStill(); cacheReady = false
    if (ready) draw()
  }
  const observer = new ResizeObserver(resize); observer.observe(host); resize()
  let elapsed = reduced ? 40 : 0, last = 0, lastPaint = 0, raf = 0, disposed = false
  const frames = petals.map(p => ({ p, t: 0, depth: 0 }))
  const dust = Array.from({ length: 35 }, (_, i) => {
    const noise = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) }
    return { x: noise(i + 1), y: noise(i + 90), size: .45 + noise(i + 200) * 1.1, phase: noise(i + 50) * TAU }
  })
  function draw() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, width, height)
    for (const dot of dust) {
      const a = .13 + (Math.sin(elapsed * .4 + dot.phase) + 1) * .16
      c.fillStyle = `rgba(215,213,155,${a})`; c.beginPath()
      c.arc(dot.x * width + Math.sin(elapsed * .12 + dot.phase) * 5,
        dot.y * height - Math.sin(elapsed * .15 + dot.phase) * 9, dot.size, 0, TAU); c.fill()
    }
    c.save()
    c.translate(ox, oy)
    if (!reduced) c.rotate(Math.sin(elapsed * .22) * .008)
    c.translate(-ox, -oy)
    if (elapsed >= 20) {
      if (!cacheReady) {
        const front = c; c = fullContext
        c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, width, height)
        paintBouquet(); c = front; cacheReady = true
      }
      c.drawImage(full, 0, 0, width, height)
    } else paintBouquet()
    c.restore()
  }
  function paintBouquet() {
    c.save(); c.drawImage(still, 0, 0, width, height)
    c.translate(ox, oy); c.scale(scale, scale)
    for (const bell of bells) drawBell(bell, elapsed)
    for (const f of frames) {
      f.t = ease((elapsed - f.p.delay) / f.p.duration)
      f.depth = lerp(f.p.depth0, f.p.depth1, f.t)
    }
    frames.sort((a, b) => a.p.flower - b.p.flower || a.p.ring - b.p.ring || a.depth - b.depth)
    for (const f of frames) drawPetal(f.p, f.t)
    c.restore()
  }
  function frame(now: number) {
    if (disposed) return
    if (!document.hidden) {
      if (last) elapsed += Math.max(0, (now - last) / 1000)
      last = now
      if (now - lastPaint >= 1000 / 30) { lastPaint = now - (now - lastPaint) % (1000 / 30); draw() }
    }
    raf = requestAnimationFrame(frame)
  }
  function visibility() {
    last = 0; cancelAnimationFrame(raf)
    if (!document.hidden && !disposed && !reduced) raf = requestAnimationFrame(frame)
  }
  document.addEventListener('visibilitychange', visibility)
  ready = true; draw(); if (!reduced) raf = requestAnimationFrame(frame)
  return {
    replay() { elapsed = reduced ? 40 : 0; last = 0; draw() },
    dispose() {
      disposed = true; cancelAnimationFrame(raf); observer.disconnect()
      document.removeEventListener('visibilitychange', visibility)
      canvas.remove(); canvas.width = canvas.height = still.width = still.height = full.width = full.height = 1
    },
  }
}