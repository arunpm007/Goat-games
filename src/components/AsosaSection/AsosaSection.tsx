import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import './AsosaSection.css'

/* ── Typewriter hook ── */
function useTypewriter(text: string, speed = 22, startDelay = 500, trigger = true) {
  const [displayed, setDisplayed] = useState('')
  useEffect(() => {
    if (!trigger) return
    let i = 0
    setDisplayed('')
    const delay = setTimeout(() => {
      const iv = setInterval(() => {
        i++
        setDisplayed(text.slice(0, i))
        if (i >= text.length) clearInterval(iv)
      }, speed)
      return () => clearInterval(iv)
    }, startDelay)
    return () => clearTimeout(delay)
  }, [text, speed, startDelay, trigger])
  return displayed
}

/* ── Cyberpunk canvas ── */
function CyberpunkCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    let t = 0
    let raf: number

    const CHARS = 'ABCDEF0123456789◈⬡◉✦⬟◇◆GOAT'
    type Stream = { x: number; chars: string[]; y: number; speed: number; opacity: number }
    const streams: Stream[] = Array.from({ length: 28 }, () => ({
      x: Math.random() * 700,
      y: Math.random() * 400 - 200,
      chars: Array.from({ length: 8 + Math.floor(Math.random() * 14) }, () =>
        CHARS[Math.floor(Math.random() * CHARS.length)],
      ),
      speed: 0.35 + Math.random() * 1.0,
      opacity: 0.12 + Math.random() * 0.28,
    }))

    const buildings = [
      [0, 0.72, 0.06, 0.28], [0.06, 0.60, 0.04, 0.40], [0.10, 0.68, 0.07, 0.32],
      [0.17, 0.53, 0.03, 0.47], [0.20, 0.64, 0.05, 0.36], [0.25, 0.59, 0.06, 0.41],
      [0.31, 0.49, 0.04, 0.51], [0.35, 0.65, 0.05, 0.35], [0.40, 0.57, 0.06, 0.43],
      [0.46, 0.44, 0.03, 0.56], [0.49, 0.62, 0.04, 0.38], [0.53, 0.55, 0.07, 0.45],
      [0.60, 0.67, 0.05, 0.33], [0.65, 0.51, 0.04, 0.49], [0.69, 0.59, 0.06, 0.41],
      [0.75, 0.57, 0.05, 0.43], [0.80, 0.64, 0.07, 0.36], [0.87, 0.54, 0.04, 0.46],
      [0.91, 0.70, 0.05, 0.30], [0.96, 0.59, 0.04, 0.41],
    ]

    function draw() {
      t += 0.012
      const { width: w, height: h } = canvas!

      /* Dark base */
      ctx.fillStyle = 'rgba(3,5,3,0.94)'
      ctx.fillRect(0, 0, w, h)

      /* Perspective grid */
      ctx.save()
      const VP = { x: w / 2, y: h * 0.54 }
      ctx.strokeStyle = `rgba(200,220,68,${0.04 + Math.sin(t * 0.3) * 0.015})`
      ctx.lineWidth = 1
      for (let i = 0; i <= 18; i++) {
        const x = (i / 18) * w
        ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(VP.x, VP.y); ctx.stroke()
      }
      for (let j = 1; j <= 7; j++) {
        const p = j / 7
        const yt = VP.y + (h - VP.y) * (1 - Math.pow(1 - p, 1.6))
        const xl = VP.x - (VP.x) * p
        const xr = VP.x + (w - VP.x) * p
        ctx.beginPath(); ctx.moveTo(xl, yt); ctx.lineTo(xr, yt); ctx.stroke()
      }
      ctx.restore()

      /* Building silhouettes */
      ctx.fillStyle = '#050a05'
      buildings.forEach(([bx, by, bw, bh]) => {
        ctx.fillRect(bx * w, by * h, bw * w, bh * h)
      })

      /* Window lights */
      buildings.forEach(([bx, by, bw, bh], bi) => {
        const cols = Math.max(2, Math.floor(bw * w / 9))
        const rows = Math.max(3, Math.floor(bh * h / 11))
        for (let wr = 0; wr < rows; wr++) {
          for (let wc = 0; wc < cols; wc++) {
            const wx = bx * w + (wc + 0.5) * (bw * w / cols)
            const wy = by * h + (wr + 0.8) * (bh * h / rows)
            const flicker = Math.sin(t * 2.8 + bi * 7 + wr * 3.3 + wc * 5.1) > 0.38
            if (!flicker) continue
            const isBlue = Math.sin(bi * 3.7 + wr * 1.3) > 0.3
            ctx.fillStyle = isBlue ? '#4a90e2' : '#c8dc44'
            ctx.globalAlpha = 0.25 + Math.sin(t * 4 + bi + wr) * 0.1
            ctx.fillRect(wx - 1.5, wy - 1.5, 3, 2)
            ctx.globalAlpha = 1
          }
        }
      })

      /* Neon edge lines on tallest buildings */
      buildings.forEach(([bx, by, bw, bh], bi) => {
        if (bh < 0.38) return
        const pulse = Math.sin(t * 1.4 + bi * 1.9) * 0.5 + 0.5
        ctx.strokeStyle = `rgba(200,220,68,${0.06 + pulse * 0.1})`
        ctx.lineWidth = 1
        ctx.strokeRect(bx * w, by * h, bw * w, bh * h)
      })

      /* Horizon haze */
      const haze = ctx.createLinearGradient(0, h * 0.48, 0, h * 0.72)
      haze.addColorStop(0, 'rgba(100,180,68,0.00)')
      haze.addColorStop(0.5, 'rgba(60,100,20,0.04)')
      haze.addColorStop(1, 'rgba(0,0,0,0.5)')
      ctx.fillStyle = haze
      ctx.fillRect(0, h * 0.48, w, h * 0.52)

      /* Matrix data streams */
      ctx.font = '9px monospace'
      streams.forEach(s => {
        s.y += s.speed
        if (s.y > h + s.chars.length * 12) s.y = -s.chars.length * 12
        s.chars.forEach((ch, ci) => {
          const cy = s.y + ci * 11
          if (cy < 0 || cy > h * 0.56) return
          const fade = Math.max(0, 1 - cy / (h * 0.56) * 0.7)
          ctx.fillStyle = ci === 0
            ? `rgba(255,255,255,${s.opacity * fade})`
            : `rgba(200,220,68,${s.opacity * 0.5 * fade})`
          ctx.fillText(ch, s.x, cy)
          if (Math.random() < 0.008) s.chars[ci] = CHARS[Math.floor(Math.random() * CHARS.length)]
        })
      })

      /* HUD reticle */
      const cx = w * 0.5, cy = h * 0.34
      ctx.save()
      for (const r of [80, 48]) {
        ctx.strokeStyle = `rgba(200,220,68,${0.06 + Math.sin(t * 0.7) * 0.025})`
        ctx.lineWidth = 1
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke()
      }
      /* Crosshair lines */
      ctx.strokeStyle = 'rgba(200,220,68,0.1)'
      ctx.beginPath()
      ctx.moveTo(cx - 110, cy); ctx.lineTo(cx + 110, cy)
      ctx.moveTo(cx, cy - 110); ctx.lineTo(cx, cy + 110)
      ctx.stroke()
      /* Rotating sweep arm */
      const sa = t * 1.15
      ctx.strokeStyle = 'rgba(200,220,68,0.65)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(sa) * 47, cy + Math.sin(sa) * 47)
      ctx.lineTo(cx + Math.cos(sa) * 82, cy + Math.sin(sa) * 82)
      ctx.stroke()
      /* Corner brackets on reticle */
      const RB = 14
      ;([[-1,-1],[1,-1],[1,1],[-1,1]] as [number, number][]).forEach(([sx, sy]) => {
        const bx = cx + sx * 85, by = cy + sy * 85
        ctx.strokeStyle = `rgba(200,220,68,${0.3 + Math.sin(t * 2) * 0.1})`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(bx, by + sy * RB); ctx.lineTo(bx, by); ctx.lineTo(bx + sx * RB, by)
        ctx.stroke()
      })
      ctx.restore()

      /* HUD readout top-right */
      ctx.font = '8px monospace'
      const readouts = [
        ['FRAME', String(Math.floor(t * 60)).padStart(6, '0'), 'rgba(200,220,68,0.3)'],
        ['PACKS', `${(10000 - Math.floor(t * 0.25)).toString().padStart(5,'0')} LEFT`, 'rgba(244,160,33,0.65)'],
        ['NODE ', 'GOAT-09', 'rgba(200,220,68,0.3)'],
        ['STATUS', 'ONLINE', 'rgba(90,184,114,0.7)'],
      ]
      readouts.forEach(([key, val, col], li) => {
        ctx.fillStyle = 'rgba(200,220,68,0.2)'
        ctx.fillText(key, w - 148, 18 + li * 13)
        ctx.fillStyle = col
        ctx.fillText(val, w - 100, 18 + li * 13)
      })

      raf = requestAnimationFrame(draw)
    }

    draw()
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="video-placeholder">
      <canvas ref={canvasRef} width={700} height={400} className="video-canvas" />
      <div className="video-overlay">
        <button className="video-play-btn" aria-label="Play trailer">
          <div className="video-play-icon">▶</div>
        </button>
        <div className="video-meta">
          <span className="video-live-dot">●</span>
          OFFICIAL TRAILER — 2:14
        </div>
        <a href="#" className="video-watch-link">WATCH ON ASOSA →</a>
      </div>
    </div>
  )
}

const LORE = 'Asosa is a living chamber. A neon-drowned battlefield where every card is a relic, every match is a contract, and every legendary draw rewrites the standings. Step in, open your packs, and play.'

const STATS = [
  { val: '10K', label: 'GENESIS PACKS' },
  { val: '52', label: 'SEASONS / YR' },
  { val: '< 1s', label: 'SETTLEMENT' },
]

export default function AsosaSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  const loreText = useTypewriter(LORE, 22, 600, inView)

  return (
    <section className="asosa perspective-grid-bg" ref={ref}>
      <div className="asosa-wrapper">

        {/* Header */}
        <motion.div
          className="asosa-header"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <div>
            <div className="section-label">THE GAME — ASOSA</div>
            <h2 className="asosa-heading">
              Step into{' '}
              <span className="text-glitch neon-lime" data-text="Asosa.">Asosa.</span>
            </h2>
          </div>
          <div className="asosa-links">
            {['OPEN PACKS', 'PLAY LIVE', 'TRACE INSTANTLY'].map(link => (
              <a key={link} href="#" className="asosa-link">{link} →</a>
            ))}
          </div>
        </motion.div>

        {/* Main body — side by side */}
        <div className="asosa-body">

          {/* Left: video canvas + stats */}
          <motion.div
            className="asosa-left"
            initial={{ opacity: 0, x: -32 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          >
            <CyberpunkCanvas />
            <div className="asosa-stat-row">
              {STATS.map(s => (
                <div key={s.label} className="asosa-stat">
                  <span className="asosa-stat-val">{s.val}</span>
                  <span className="asosa-stat-label">{s.label}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right: typewriter lore + CTA */}
          <motion.div
            className="asosa-right"
            initial={{ opacity: 0, x: 32 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          >
            <p className="asosa-lore terminal-cursor">{loreText}</p>

            <div className="asosa-cta-card">
              <div className="asosa-cta-top">
                <div className="asosa-cta-label">PLAY NOW</div>
                <div className="asosa-cta-sub">Enter the chamber</div>
              </div>
              <div className="asosa-cta-features">
                {['Weekly Seasons', 'Real-Time Battles', 'Live Tournaments', 'On-Chain Ownership'].map(f => (
                  <div key={f} className="asosa-feature">
                    <span className="asosa-feature-dot" />
                    {f}
                  </div>
                ))}
              </div>
              <button className="btn-lime asosa-play-btn">ENTER ASOSA →</button>
            </div>

            <div className="asosa-quick-links">
              {['MARKETPLACE →', 'RANKINGS →', 'LORE →'].map(link => (
                <a key={link} href="#" className="asosa-quick-link">{link}</a>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
