import { useEffect, useRef, Suspense, Fragment } from 'react'
import { motion } from 'framer-motion'
import CharacterViewer from '../../three/CharacterViewer'
import './Hero.css'

interface HeroProps { onBuyClick: () => void }

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (d = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: d },
  }),
}

export default function Hero({ onBuyClick }: HeroProps) {
  const liveRef = useRef<HTMLSpanElement>(null)
  const heroRef = useRef<HTMLElement>(null)

  /* Simulated live counter */
  useEffect(() => {
    let count = 7418
    const id = setInterval(() => {
      count += Math.floor(Math.random() * 3) - 1
      if (liveRef.current) liveRef.current.textContent = count.toLocaleString()
    }, 2200)
    return () => clearInterval(id)
  }, [])

  /* Bg mouse parallax — tuned to MATCH the canvas-pixel rate at which the
     3D camera's mouse-induced parallax shifts the pack. Both bg image and
     pack drift together as a single coupled world layer.
     Scroll is intentionally NOT used here — that was breaking the spatial
     relationship between the CSS-image platform and the 3D pack. */
  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    let rafId = 0
    const onMove = (e: MouseEvent) => {
      const mx = (e.clientX / window.innerWidth)  * 2 - 1   // -1..1
      const my = (e.clientY / window.innerHeight) * 2 - 1
      // ~8px shift per unit mouse — matches camera lookAt 0.05 × pack-depth
      // canvas projection (computed analytically).
      const bgX = mx * 8
      const bgY = my * 5
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          hero.style.backgroundPosition =
            `calc(50% + ${bgX.toFixed(1)}px) calc(60% + ${bgY.toFixed(1)}px)`
          rafId = 0
        })
      }
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMove)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <section className="hero" ref={heroRef}>

      {/* ── 3D Scene ── */}
      <div className="hero-scene">
        <Suspense fallback={null}>
          <CharacterViewer cameraPosition={[0, -1.4, 8.0]} cameraFov={40} />
        </Suspense>
      </div>

      {/* ── Atmospheric gradient overlay ── */}
      <div className="hero-atmo" aria-hidden />

      {/* ── HUD corners — minimal ── */}
      <div className="hero-corner hero-corner--tl" aria-hidden />
      <div className="hero-corner hero-corner--tr" aria-hidden />
      <div className="hero-corner hero-corner--bl" aria-hidden />
      <div className="hero-corner hero-corner--br" aria-hidden />

      {/* ── Left content overlay ── */}
      <div className="hero-content">

        {/* Minimal status line */}
        <motion.div
          className="hero-status"
          initial="hidden" animate="visible" custom={0.05} variants={fadeUp}
          aria-hidden
        >
          <span className="hero-status-dot" />
          GENESIS PACK · SERIES I · AUTHENTICATED
        </motion.div>

        {/* Cycle indicator */}
        <motion.div
          className="hero-cycle"
          initial="hidden" animate="visible" custom={0.12} variants={fadeUp}
        >
          CYCLE I NOW OPEN
        </motion.div>

        {/* Headline */}
        <div className="hero-headline">
          <motion.span
            className="hero-hl-white"
            initial="hidden" animate="visible" custom={0.24} variants={fadeUp}
          >
            Collect.
          </motion.span>
          <motion.span
            className="hero-hl-white"
            initial="hidden" animate="visible" custom={0.38} variants={fadeUp}
          >
            Trade.
          </motion.span>
          <motion.span
            className="hero-hl-lime"
            initial="hidden" animate="visible" custom={0.52} variants={fadeUp}
          >
            Dominate.
          </motion.span>
        </div>

        <motion.p
          className="hero-sub"
          initial="hidden" animate="visible" custom={0.64} variants={fadeUp}
        >
          Limited-edition. Authenticated. Built to last forever.
          The first and only Genesis cycle — once sealed, it's sealed.
        </motion.p>

        {/* CTAs */}
        <motion.div
          className="hero-ctas"
          initial="hidden" animate="visible" custom={0.76} variants={fadeUp}
        >
          <button className="btn-lime hero-cta-primary" onClick={onBuyClick}>
            BUY GENESIS PACK →
          </button>
          <button className="btn-outline">READ THE LORE</button>
        </motion.div>

        {/* Live counter */}
        <motion.div
          className="hero-live"
          initial="hidden" animate="visible" custom={0.86} variants={fadeUp}
        >
          <span className="live-dot" />
          LIVE · <span ref={liveRef}>7,412</span> OPENING NOW
        </motion.div>

        {/* Stats row */}
        <motion.div
          className="hero-stats"
          initial="hidden" animate="visible" custom={0.96} variants={fadeUp}
        >
          {[
            { val: '$49',  label: 'GENESIS PRICE' },
            { val: '5',    label: 'CARDS / PACK'  },
            { val: '10K',  label: 'MAX SUPPLY'     },
          ].map(({ val, label }, i, arr) => (
            <Fragment key={label}>
              <div className="hero-stat">
                <span className="hero-stat-val">{val}</span>
                <span className="hero-stat-label">{label}</span>
              </div>
              {i < arr.length - 1 && <div className="hero-stat-div" />}
            </Fragment>
          ))}
        </motion.div>
      </div>

      {/* ── Bottom data terminal ── */}
      <div className="hero-terminal" aria-hidden>
        <span className="hero-terminal-prompt">▶</span>
        <span className="hero-terminal-text terminal-cursor">
          GENESIS_PACK[SERIES_I].authenticate() → VALID · RARITY=MYTHIC · CHAIN=ETT-01
        </span>
      </div>

      {/* ── Bottom-right supply tag ── */}
      <div className="hero-supply">
        <span className="hero-supply-dot" />
        SERIES I · 10,000 SUPPLY
      </div>

      {/* Hairline bottom edge */}
      <div className="hero-hairline" />
    </section>
  )
}
