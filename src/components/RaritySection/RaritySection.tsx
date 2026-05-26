import { useRef, useEffect, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import './RaritySection.css'

const TIERS = [
  {
    name: 'COMMON',
    code: 'CMN',
    prob: 45,
    count: 38,
    color: '#8a8880',
    glow: 'rgba(138,136,128,0.4)',
    icon: '◇',
    desc: 'The backbone. Common but never ordinary — forms the core strategy layer of every deck.',
  },
  {
    name: 'UNCOMMON',
    code: 'UNC',
    prob: 25,
    count: 21,
    color: '#5ab872',
    glow: 'rgba(90,184,114,0.4)',
    icon: '◆',
    desc: 'Above the fray. Uncommon cards carry synergy tags that unlock combo potential.',
  },
  {
    name: 'RARE',
    code: 'RAR',
    prob: 18,
    count: 15,
    color: '#4a90e2',
    glow: 'rgba(74,144,226,0.4)',
    icon: '⬡',
    desc: 'Prized by veterans. Rare pulls carry class-specific traits and dual-type bonuses.',
  },
  {
    name: 'EPIC',
    code: 'EPC',
    prob: 8,
    count: 7,
    color: '#9b5de5',
    glow: 'rgba(155,93,229,0.4)',
    icon: '◉',
    desc: 'A tournament-level asset. Epic cards shift the board state with single-activation abilities.',
  },
  {
    name: 'LEGENDARY',
    code: 'LEG',
    prob: 3,
    count: 2,
    color: '#f4a021',
    glow: 'rgba(244,160,33,0.5)',
    icon: '✦',
    desc: 'Near-mythic. Only 2 in the pool. Legendary cards carry lore and unique on-field presence.',
  },
  {
    name: 'MYTHIC',
    code: 'MYT',
    prob: 1,
    count: 1,
    color: '#c8dc44',
    glow: 'rgba(200,220,68,0.6)',
    icon: '⬟',
    desc: 'One of one. The Mythic Genesis card rewrites what a card can do. You either have it or you chase it.',
  },
]

function RarityCard({ tier, index, inView }: {
  tier: typeof TIERS[0]
  index: number
  inView: boolean
}) {
  const [hovered, setHovered] = useState(false)
  const [barWidth, setBarWidth] = useState(0)

  useEffect(() => {
    if (inView) {
      const timer = setTimeout(() => setBarWidth(tier.prob), 200 + index * 150)
      return () => clearTimeout(timer)
    }
  }, [inView, tier.prob, index])

  return (
    <motion.div
      className="rarity-card"
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: index * 0.08 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        '--tier-color': tier.color,
        '--tier-glow': tier.glow,
      } as React.CSSProperties}
    >
      {/* Animated corner brackets */}
      <div className="rarity-corner rarity-corner--tl" />
      <div className="rarity-corner rarity-corner--tr" />
      <div className="rarity-corner rarity-corner--bl" />
      <div className="rarity-corner rarity-corner--br" />

      {/* Holographic shimmer on hover */}
      {hovered && <div className="rarity-holo" />}

      {/* Card art placeholder */}
      <div className="rarity-art">
        <div className="rarity-art-bg" />
        <div className="rarity-art-icon">{tier.icon}</div>
        <div className="rarity-art-code">{tier.code}</div>
        {/* Animated scan line */}
        {hovered && <div className="rarity-scan" />}
      </div>

      {/* Content */}
      <div className="rarity-content">
        <div className="rarity-header">
          <div className="rarity-badge" style={{ color: tier.color, borderColor: tier.color }}>
            {tier.name}
          </div>
          <div className="rarity-count">{tier.count} IN POOL</div>
        </div>

        {/* Probability bar */}
        <div className="rarity-prob-row">
          <span className="rarity-prob-label">PULL RATE</span>
          <span className="rarity-prob-value">{tier.prob}%</span>
        </div>
        <div className="rarity-bar-track">
          <div
            className="rarity-bar-fill"
            style={{
              width: `${barWidth}%`,
              background: `linear-gradient(90deg, ${tier.color}88 0%, ${tier.color} 100%)`,
              boxShadow: `0 0 12px ${tier.glow}`,
            }}
          />
          {/* Tick marks */}
          {[25, 50, 75].map(tick => (
            <div key={tick} className="rarity-bar-tick" style={{ left: `${tick}%` }} />
          ))}
        </div>

        <p className="rarity-desc">{tier.desc}</p>
      </div>
    </motion.div>
  )
}

export default function RaritySection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section className="rarity-section perspective-grid-bg" ref={ref}>
      <div className="rarity-wrapper">

        {/* Header */}
        <div className="rarity-header-row">
          <div>
            <div className="section-label">GENESIS POOL — 84 CARDS TOTAL</div>
            <h2 className="rarity-heading">
              Six tiers.{' '}
              <span
                className="text-glitch neon-lime"
                data-text="One mythic."
              >
                One mythic.
              </span>
            </h2>
          </div>
          <div className="rarity-header-stats">
            <div className="rarity-stat-pill">
              <span className="rarity-stat-n">84</span>
              <span>TOTAL CARDS</span>
            </div>
            <div className="rarity-stat-pill">
              <span className="rarity-stat-n">6</span>
              <span>RARITY TIERS</span>
            </div>
            <div className="rarity-stat-pill">
              <span className="rarity-stat-n">1%</span>
              <span>MYTHIC RATE</span>
            </div>
          </div>
        </div>

        {/* Tier grid */}
        <div className="rarity-grid">
          {TIERS.map((tier, i) => (
            <RarityCard key={tier.name} tier={tier} index={i} inView={inView} />
          ))}
        </div>

        {/* Bottom note */}
        <motion.div
          className="rarity-footnote"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.8 }}
        >
          <span className="rarity-fn-dot" />
          Pull rates are deterministic per centrifuge seed. Genesis pool is sealed. Zero remints.
          <span className="rarity-fn-dot" />
        </motion.div>
      </div>
    </section>
  )
}
