import { useRef, useEffect } from 'react'
import { motion, useInView } from 'framer-motion'
import './EcosystemSection.css'

const ETTA_TAGS = ['ASOSA', 'GOAT', '4IR', '4ID', 'FULLNFT', 'ETTA TOKEN', 'STAKECLAIM', 'ULP', 'FLEXDEX']
const ASOSA_PILLS = ['LIVE BATTLES', 'WEEKLY SEASONS', 'INSTANT TRADES']

/* ── Animated network SVG ── */
function NetworkDiagram() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    let t = 0
    let raf: number

    type Node = { x: number; y: number; vx: number; vy: number; r: number; pulse: number }
    const W = canvas.width, H = canvas.height
    const nodes: Node[] = Array.from({ length: 14 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 2 + Math.random() * 3,
      pulse: Math.random() * Math.PI * 2,
    }))

    function draw() {
      t += 0.016
      ctx.clearRect(0, 0, W, H)

      /* Move nodes */
      nodes.forEach(n => {
        n.x += n.vx; n.y += n.vy
        if (n.x < 0 || n.x > W) n.vx *= -1
        if (n.y < 0 || n.y > H) n.vy *= -1
      })

      /* Draw edges */
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x
          const dy = nodes[i].y - nodes[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist > 120) continue
          const alpha = (1 - dist / 120) * 0.18
          ctx.strokeStyle = `rgba(200,220,68,${alpha})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(nodes[i].x, nodes[i].y)
          ctx.lineTo(nodes[j].x, nodes[j].y)
          ctx.stroke()

          /* Travelling dot on edge */
          if (dist < 90) {
            const progress = (Math.sin(t * 1.5 + i * 0.8 + j * 0.4) * 0.5 + 0.5)
            const tx2 = nodes[i].x + (nodes[j].x - nodes[i].x) * progress
            const ty2 = nodes[i].y + (nodes[j].y - nodes[i].y) * progress
            ctx.fillStyle = `rgba(200,220,68,${alpha * 3})`
            ctx.beginPath()
            ctx.arc(tx2, ty2, 1.5, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }

      /* Draw nodes */
      nodes.forEach((n, i) => {
        const p = Math.sin(t * 2 + n.pulse) * 0.5 + 0.5
        /* Outer glow ring */
        ctx.strokeStyle = `rgba(200,220,68,${0.08 + p * 0.12})`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r + 4 + p * 3, 0, Math.PI * 2)
        ctx.stroke()
        /* Core dot */
        ctx.fillStyle = `rgba(200,220,68,${0.4 + p * 0.4})`
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx.fill()
        /* Label every 4th node */
        if (i % 4 === 0) {
          ctx.fillStyle = `rgba(200,220,68,${0.2 + p * 0.15})`
          ctx.font = '7px monospace'
          ctx.fillText(['ASOSA', 'GOAT', 'ETTA', '4IR'][i / 4 | 0] ?? 'NODE', n.x + 6, n.y - 4)
        }
      })

      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [])

  return <canvas ref={canvasRef} width={480} height={220} className="eco-network" />
}

function HexIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="eco-icon">
      <polygon points="24,4 42,14 42,34 24,44 6,34 6,14"
        stroke="var(--lime)" strokeWidth="1.5" fill="rgba(200,220,68,0.06)" />
      <circle cx="24" cy="24" r="3" fill="var(--lime)" />
      {[0,1,2,3,4,5].map(i => {
        const a = (i * 60 - 30) * Math.PI / 180
        return <circle key={i} cx={24 + 10 * Math.cos(a)} cy={24 + 10 * Math.sin(a)} r="1.5" fill="var(--lime-deep)" />
      })}
    </svg>
  )
}

function ControllerIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="eco-icon">
      <rect x="6" y="14" width="36" height="20" rx="6"
        stroke="var(--lime)" strokeWidth="1.5" fill="rgba(200,220,68,0.06)" />
      <line x1="16" y1="24" x2="20" y2="24" stroke="var(--lime)" strokeWidth="1.5" />
      <line x1="18" y1="22" x2="18" y2="26" stroke="var(--lime)" strokeWidth="1.5" />
      <circle cx="30" cy="22" r="1.5" fill="var(--lime)" />
      <circle cx="34" cy="25" r="1.5" fill="var(--lime)" />
    </svg>
  )
}

export default function EcosystemSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section className="ecosystem" ref={ref}>
      <div className="ecosystem-wrapper">

        {/* Network diagram — full-width decoration */}
        <div className="eco-network-wrap">
          <NetworkDiagram />
          <div className="eco-network-fade-l" />
          <div className="eco-network-fade-r" />
        </div>

        <div className="ecosystem-super">
          DISCOVER THE BROADER STACK — OR SKIP THE TOUR AND START OPENING PACKS.
        </div>

        <div className="section-label">THE STACK</div>
        <h2 className="ecosystem-heading">
          One ecosystem.{' '}
          <span className="text-glitch neon-lime" data-text="Two ways in.">Two ways in.</span>
        </h2>

        <div className="ecosystem-cards">
          {/* Left — Ettaverse */}
          <motion.div
            className="eco-card eco-card--left"
            initial={{ opacity: 0, x: -32 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="eco-card-inner">
              <div className="eco-card-num">01</div>
              <HexIcon />
              <h3 className="eco-card-title">Discover the Ettaverse</h3>
              <p className="eco-card-desc">
                The full product stack powering next-generation digital ownership, gaming, and commerce. Every product talks to every other.
              </p>
              <div className="eco-tags">
                {ETTA_TAGS.map((tag, i) => (
                  <motion.span
                    key={tag}
                    className="eco-tag"
                    initial={{ opacity: 0, y: 8 }}
                    animate={inView ? { opacity: 1, y: 0 } : {}}
                    transition={{ delay: 0.3 + i * 0.06, duration: 0.4 }}
                  >
                    {tag}
                  </motion.span>
                ))}
              </div>
              <a href="#" className="btn-outline eco-btn">VISIT ETTAVERSE →</a>
            </div>
            {/* Corner indicators */}
            <div className="eco-corner eco-corner--tl" />
            <div className="eco-corner eco-corner--tr" />
            <div className="eco-corner eco-corner--bl" />
            <div className="eco-corner eco-corner--br" />
          </motion.div>

          {/* Right — Asosa */}
          <motion.div
            className="eco-card eco-card--right"
            initial={{ opacity: 0, x: 32 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          >
            <div className="eco-card-inner">
              <div className="eco-card-num">02</div>
              <ControllerIcon />
              <h3 className="eco-card-title">Open packs &amp; play on Asosa</h3>
              <p className="eco-card-desc">
                The card game at the heart of the Ettaverse. Open genesis packs, build your deck, and compete in live weekly seasons.
              </p>
              <div className="eco-pills">
                {ASOSA_PILLS.map((pill, i) => (
                  <motion.span
                    key={pill}
                    className="eco-pill"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={inView ? { opacity: 1, scale: 1 } : {}}
                    transition={{ delay: 0.4 + i * 0.1, duration: 0.4 }}
                  >
                    {pill}
                  </motion.span>
                ))}
              </div>

              {/* Live indicator */}
              <div className="eco-live">
                <span className="eco-live-dot" />
                LIVE NOW — SEASON 12 IN PROGRESS
              </div>

              <a href="#" className="btn-lime eco-btn">PLAY ON ASOSA →</a>
            </div>
            {/* Corner indicators */}
            <div className="eco-corner eco-corner--tl" />
            <div className="eco-corner eco-corner--tr" />
            <div className="eco-corner eco-corner--bl" />
            <div className="eco-corner eco-corner--br" />
          </motion.div>
        </div>

        {/* Bottom footnote */}
        <motion.div
          className="eco-footnote"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.8 }}
        >
          <span className="eco-fn-dot" />
          ETTAVERSE ECOSYSTEM — INTERCONNECTED BY DESIGN
          <span className="eco-fn-dot" />
        </motion.div>
      </div>
    </section>
  )
}
