import { useState, Suspense } from 'react'
import { motion } from 'framer-motion'
import ShelfScene from '../../three/ShelfScene'
import { Card, RARITY_COLORS } from '../../data/cards'
import './PackShelf.css'

const STAT_ICONS = ['◆', '▣', '❤', '⚡']
const STAT_KEYS = ['atk', 'shld', 'hp', 'spd'] as const

export default function PackShelf() {
  const [hoveredCard, setHoveredCard] = useState<Card | null>(null)
  const [qty, setQty] = useState(1)

  return (
    <section className="shelf" id="shop">
      <div className="shelf-wrapper">
        <div className="section-label">
          GENESIS SHOP / PURCHASE GATEWAY
        </div>

        {/* Header bar */}
        <div className="shelf-header">
          <div className="shelf-header-left">
            <h2 className="shelf-title">Genesis Pack</h2>
            <span className="shelf-live-badge">+LIVE</span>
          </div>
          <div className="shelf-header-right">
            <div className="shelf-qty">
              <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(qty + 1)}>+</button>
            </div>
            <span className="shelf-price">${49 * qty}</span>
            <button className="btn-lime shelf-buy">PURCHASE PACK →</button>
          </div>
        </div>

        {/* Main 3-column layout */}
        <div className="shelf-main">
          {/* Left card panel */}
          <div className="shelf-card-panel">
            {hoveredCard ? (
              <motion.div
                className="card-detail"
                key={hoveredCard.id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="card-detail-art" style={{ background: `linear-gradient(160deg, ${hoveredCard.accentColor}, #0A0A0A)` }}>
                  <div className="card-art-grid" />
                  <span className="card-detail-level">{hoveredCard.level}</span>
                </div>
                <div className="card-detail-info">
                  <div
                    className="card-detail-rarity"
                    style={{ color: RARITY_COLORS[hoveredCard.rarity] || '#888780' }}
                  >
                    {hoveredCard.rarity}
                  </div>
                  <div className="card-detail-name">{hoveredCard.name}</div>
                  <div className="card-detail-faction">{hoveredCard.faction}</div>
                  <div className="card-detail-stats">
                    {STAT_KEYS.map((k, i) => (
                      <div className="card-stat-row" key={k}>
                        <span className="card-stat-icon">{STAT_ICONS[i]}</span>
                        <span className="card-stat-key">{k.toUpperCase()}</span>
                        <div className="card-stat-bar">
                          <div
                            className="card-stat-fill"
                            style={{ width: `${(hoveredCard[k] / 150) * 100}%` }}
                          />
                        </div>
                        <span className="card-stat-val">{hoveredCard[k]}</span>
                      </div>
                    ))}
                    <div className="card-stat-row">
                      <span className="card-stat-icon">✦</span>
                      <span className="card-stat-key">MANA</span>
                      <div className="card-stat-bar">
                        <div className="card-stat-fill mana" style={{ width: `${(hoveredCard.mana / 10) * 100}%` }} />
                      </div>
                      <span className="card-stat-val">{hoveredCard.mana}</span>
                    </div>
                  </div>
                  <div className="card-detail-abilities">
                    {hoveredCard.abilities.map((ab, i) => (
                      <div className="ability-pill" key={ab}>
                        <span className="ability-name">{ab}</span>
                        <span className="ability-desc">{hoveredCard.abilityDesc[i]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="card-panel-empty">
                <div className="card-panel-empty-icon">◈</div>
                <p>HOVER A CARD<br />TO INSPECT</p>
              </div>
            )}
          </div>

          {/* 3D canvas */}
          <div className="shelf-canvas-wrap">
            <Suspense fallback={<div className="canvas-loading" />}>
              <ShelfScene onCardHover={setHoveredCard} hoveredCard={hoveredCard} />
            </Suspense>
          </div>

          {/* Right info panel */}
          <div className="shelf-info-panel">
            <div className="shelf-info-card" style={{ borderColor: hoveredCard ? RARITY_COLORS[hoveredCard.rarity] : 'var(--lime-hairline)' }}>
              {hoveredCard ? (
                <>
                  <div className="sip-rarity" style={{ color: RARITY_COLORS[hoveredCard.rarity] }}>
                    {hoveredCard.rarity}
                  </div>
                  <div className="sip-name">{hoveredCard.name}</div>
                  <div className="sip-faction-badge">{hoveredCard.faction}</div>
                  <div className="sip-divider" />
                  <div className="sip-stats">
                    <div className="sip-stat"><span>ATK</span><strong>{hoveredCard.atk}</strong></div>
                    <div className="sip-stat"><span>SHLD</span><strong>{hoveredCard.shld}</strong></div>
                    <div className="sip-stat"><span>HP</span><strong>{hoveredCard.hp}</strong></div>
                    <div className="sip-stat"><span>SPD</span><strong>{hoveredCard.spd}</strong></div>
                    <div className="sip-stat"><span>MANA</span><strong>{hoveredCard.mana}</strong></div>
                  </div>
                </>
              ) : (
                <div className="sip-idle">
                  <div className="sip-idle-icon">⬡</div>
                  <div className="sip-idle-text">HOVER PACK<br />TO RESHUFFLE</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom stats */}
        <div className="shelf-bottom">
          <span>84 CARDS / PACK</span>
          <span className="shelf-bottom-dot">·</span>
          <span>84 TOTAL POOL</span>
          <span className="shelf-bottom-dot">·</span>
          <span>HOVER PACK TO RESHUFFLE</span>
        </div>

        {/* Callout cards */}
        <div className="shelf-callouts">
          {[
            { icon: '◈', label: '10K LIMITED', sub: 'Only 10,000 genesis packs will ever be minted.' },
            { icon: '∞', label: 'NEVER MINTED AGAIN', sub: 'Genesis series is sealed forever after the drop.' },
            { icon: '⬡', label: '84 ONLY IN THIS PACK', sub: 'Unique cards exclusive to the genesis pool.' },
          ].map((c) => (
            <div className="shelf-callout" key={c.label}>
              <div className="shelf-callout-icon">{c.icon}</div>
              <div className="shelf-callout-label">{c.label}</div>
              <div className="shelf-callout-sub">{c.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
