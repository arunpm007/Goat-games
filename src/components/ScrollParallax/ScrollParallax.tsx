import { useEffect, useRef } from 'react'

/* ─── Atmospheric parallax — volumetric fog orbs + fine dust motes ─── */

interface FogOrb {
  x: number
  baseY: number
  rx: number       // x-radius of ellipse
  ry: number       // y-radius
  opacity: number
  parallaxFactor: number
  driftX: number   // drift speed X
  driftY: number   // drift speed Y
  phase: number    // oscillation phase
  r: number; g: number; b: number
}

interface DustMote {
  x: number
  baseY: number
  size: number
  opacity: number
  parallaxFactor: number
  twinkle: number
  vy: number
  vx: number
  r: number; g: number; b: number
}

export default function ScrollParallax() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let W = window.innerWidth
    let H = window.innerHeight
    let scrollY = window.scrollY
    let animId = 0
    let t = 0

    const rnd = Math.random

    /* ── 14 large volumetric fog orbs — radial gradients ── */
    const FOG_DEFS = [
      // green-tinted
      { r: 30, g: 60, b: 20 },
      { r: 20, g: 50, b: 15 },
      { r: 40, g: 65, b: 25 },
      { r: 15, g: 45, b: 18 },
      // dark blue-gray
      { r: 12, g: 18, b: 32 },
      { r: 8,  g: 14, b: 28 },
      { r: 16, g: 22, b: 38 },
      // neutral dark mist
      { r: 18, g: 22, b: 18 },
      { r: 22, g: 26, b: 22 },
      // faint lime haze
      { r: 55, g: 70, b: 12 },
      { r: 35, g: 55, b: 10 },
      // deep teal
      { r: 8,  g: 30, b: 30 },
      { r: 10, g: 35, b: 32 },
      // near-black mist
      { r: 10, g: 12, b: 16 },
    ]

    const orbs: FogOrb[] = FOG_DEFS.map((col) => ({
      x:              rnd() * W,
      baseY:          rnd() * H * 3,
      rx:             180 + rnd() * 320,
      ry:             140 + rnd() * 200,
      opacity:        0.008 + rnd() * 0.020,
      parallaxFactor: 0.02  + rnd() * 0.08,
      driftX:         (rnd() - 0.5) * 0.12,
      driftY:         (rnd() - 0.5) * 0.06,
      phase:          rnd() * Math.PI * 2,
      ...col,
    }))

    /* ── 55 fine atmospheric dust motes ── */
    const motes: DustMote[] = Array.from({ length: 55 }, () => {
      // Mostly near-black with a hint of green or gray
      const roll = rnd()
      let r, g, b
      if (roll < 0.45)      { r = 55;  g = 80;  b = 30  }   // faint lime
      else if (roll < 0.72) { r = 100; g = 110; b = 90  }   // grey-green
      else                  { r = 60;  g = 70;  b = 90  }   // blue-gray

      return {
        x:              rnd() * W,
        baseY:          rnd() * H * 3,
        size:           rnd() * 1.2 + 0.3,
        opacity:        rnd() * 0.18 + 0.04,
        parallaxFactor: rnd() * 0.18 + 0.03,
        twinkle:        rnd() * Math.PI * 2,
        vy:             (rnd() - 0.5) * 0.008,
        vx:             (rnd() - 0.5) * 0.004,
        r, g, b,
      }
    })

    const resize = () => {
      W = window.innerWidth
      H = window.innerHeight
      canvas.width  = W
      canvas.height = H
    }

    const draw = () => {
      t += 0.004  // very slow tick — atmospheric, not jittery

      ctx.clearRect(0, 0, W, H)

      /* ── Fog orbs — large soft ellipses ── */
      orbs.forEach(orb => {
        // Parallax + drift
        const shift = scrollY * orb.parallaxFactor
        orb.x      += orb.driftX
        orb.baseY  += orb.driftY

        // Gentle slow oscillation
        const oscX = Math.sin(t * 0.18 + orb.phase) * 18
        const oscY = Math.cos(t * 0.12 + orb.phase) * 10

        const drawY = ((orb.baseY + oscY - shift) % (H * 3) + H * 3) % (H * 3) - H

        // Wrap X
        if (orb.x < -orb.rx * 1.5) orb.x = W + orb.rx
        if (orb.x > W + orb.rx * 1.5) orb.x = -orb.rx

        if (drawY < -orb.ry * 2 || drawY > H + orb.ry * 2) return

        // Slow opacity pulse
        const pulse = 0.8 + Math.sin(t * 0.22 + orb.phase) * 0.2
        const alpha = orb.opacity * pulse

        const grd = ctx.createRadialGradient(
          orb.x + oscX, drawY, 0,
          orb.x + oscX, drawY, Math.max(orb.rx, orb.ry),
        )
        grd.addColorStop(0,    `rgba(${orb.r},${orb.g},${orb.b},${alpha.toFixed(3)})`)
        grd.addColorStop(0.55, `rgba(${orb.r},${orb.g},${orb.b},${(alpha * 0.4).toFixed(3)})`)
        grd.addColorStop(1,    `rgba(${orb.r},${orb.g},${orb.b},0)`)

        ctx.save()
        ctx.translate(orb.x + oscX, drawY)
        ctx.scale(1, orb.ry / orb.rx)
        ctx.translate(-(orb.x + oscX), -drawY)

        ctx.beginPath()
        ctx.arc(orb.x + oscX, drawY, orb.rx, 0, Math.PI * 2)
        ctx.fillStyle = grd
        ctx.fill()
        ctx.restore()
      })

      /* ── Dust motes — fine individual points ── */
      motes.forEach(m => {
        m.baseY += m.vy
        m.x     += m.vx

        // Wrap
        if (m.x < 0)  m.x = W
        if (m.x > W)  m.x = 0

        const shift = scrollY * m.parallaxFactor
        const drawY = ((m.baseY - shift) % (H * 3) + H * 3) % (H * 3) - H

        if (drawY < -4 || drawY > H + 4) return

        const osc   = Math.sin(t * 0.7 + m.twinkle) * 0.06
        const alpha = Math.max(0.02, Math.min(0.28, m.opacity + osc))

        ctx.beginPath()
        ctx.arc(m.x, drawY, m.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${m.r},${m.g},${m.b},${alpha.toFixed(2)})`
        ctx.fill()
      })

      animId = requestAnimationFrame(draw)
    }

    const onScroll = () => { scrollY = window.scrollY }

    resize()
    canvas.width  = W
    canvas.height = H
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', onScroll, { passive: true })
    draw()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position:      'fixed',
        inset:          0,
        pointerEvents: 'none',
        zIndex:         0,
        opacity:        1,
      }}
    />
  )
}
