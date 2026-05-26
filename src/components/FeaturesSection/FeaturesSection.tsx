import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import './FeaturesSection.css'

const FEATURES = [
  {
    num: '01',
    icon: '◈',
    tag: 'TIER 1–6',
    title: 'RARE PULLS',
    sub: 'Calibrated for the long hunt',
    desc: 'Six tiers, deterministic rarity seeds, and a mythic pull rate at 1%. Each centrifuge is a fresh sequence — no two openings are alike.',
    accent: '#c8dc44',
    stat: { val: '1%', label: 'Mythic Rate' },
  },
  {
    num: '02',
    icon: '⬡',
    tag: 'ON-CHAIN',
    title: 'SECURE OWNERSHIP',
    sub: 'Immutable provenance',
    desc: 'True card ownership via on-chain signing. Every genesis card is minted, signed, and infinitely portable across the Asosa stack.',
    accent: '#4a90e2',
    stat: { val: '100%', label: 'On-Chain' },
  },
  {
    num: '03',
    icon: '⟳',
    tag: 'MARKETPLACE',
    title: 'OPEN TRADING',
    sub: 'Liquidity baked in',
    desc: 'Buy, sell, trade, or auction. Native marketplace liquidity with instant settlement and creator royalties embedded at the protocol level.',
    accent: '#9b5de5',
    stat: { val: '0s', label: 'Settlement' },
  },
  {
    num: '04',
    icon: '◉',
    tag: 'SEASONS',
    title: 'COMPETE',
    sub: 'Weekly leagues, live streamed',
    desc: 'Asosa league play with weekly cycles, seasonal resets, and live tournaments broadcast from the centrifuge chamber. Rank matters.',
    accent: '#f4a021',
    stat: { val: '52', label: 'Seasons / yr' },
  },
]

function FeatureCard({ feature, index, inView }: {
  feature: typeof FEATURES[0]
  index: number
  inView: boolean
}) {
  const [hovered, setHovered] = useState(false)

  return (
    <motion.article
      className="fc-card"
      initial={{ opacity: 0, y: 40, scale: 0.97 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: index * 0.12 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ '--fc-accent': feature.accent } as React.CSSProperties}
    >
      {/* Animated SVG border trace */}
      <svg className="fc-border" viewBox="0 0 100 100" preserveAspectRatio="none">
        <rect
          x="0.5" y="0.5" width="99" height="99"
          fill="none"
          stroke={feature.accent}
          strokeWidth="0.5"
          strokeOpacity={hovered ? 0.7 : 0.15}
          strokeDasharray="400"
          strokeDashoffset={hovered ? 0 : 200}
          style={{ transition: 'stroke-dashoffset 0.8s ease, stroke-opacity 0.3s ease' }}
        />
      </svg>

      {/* Number + tag */}
      <div className="fc-top">
        <span className="fc-num">{feature.num}</span>
        <span className="fc-tag">{feature.tag}</span>
      </div>

      {/* Icon — glitches on hover */}
      <div className={`fc-icon-wrap ${hovered ? 'fc-icon--glitch' : ''}`}>
        <span className="fc-icon" data-text={feature.icon}>{feature.icon}</span>
      </div>

      {/* Content */}
      <div className="fc-body">
        <h3 className="fc-title">{feature.title}</h3>
        <p className="fc-sub">{feature.sub}</p>
        <p className="fc-desc">{feature.desc}</p>
      </div>

      {/* Stat + CTA */}
      <div className="fc-footer">
        <div className="fc-stat">
          <span className="fc-stat-val">{feature.stat.val}</span>
          <span className="fc-stat-label">{feature.stat.label}</span>
        </div>
        <div className="fc-arrow">→</div>
      </div>

      {/* Corner dot */}
      <div className="fc-corner-dot" />
    </motion.article>
  )
}

export default function FeaturesSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section className="features perspective-grid-bg" ref={ref}>
      <div className="features-wrapper">

        {/* Header */}
        <div className="features-header">
          <div className="features-header-left">
            <div className="section-label">COLLECTOR GRADE</div>
            <h2 className="features-heading">
              Built for the{' '}
              <span className="text-glitch neon-lime" data-text="obsessive">
                obsessive
              </span>
              <br />collector.
            </h2>
          </div>
          <div className="features-header-right">
            <p className="features-sub">
              AN OPEN CARD ECONOMY WITH SECURE OWNERSHIP,
              DEEP PLAY, AND INFINITE REMIX.
            </p>
            <div className="features-hex-row">
              {['OPEN ECONOMY', 'LIVE PLAY', 'ON-CHAIN', 'SEALED GENESIS'].map(tag => (
                <span key={tag} className="features-hex-tag">{tag}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Feature grid */}
        <div className="features-grid">
          {FEATURES.map((f, i) => (
            <FeatureCard key={f.title} feature={f} index={i} inView={inView} />
          ))}
        </div>

        {/* Bottom bar */}
        <motion.div
          className="features-bottom-bar"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.7, duration: 0.6 }}
        >
          <div className="features-bottom-line" />
          <div className="features-bottom-tags">
            {['ASOSA · ETTAVERSE ECOSYSTEM', 'GENESIS SERIES I', '10,000 PACKS ONLY'].map(t => (
              <span key={t} className="features-btag">{t}</span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
