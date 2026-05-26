import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './GenesisScreen.css'

/* ─── Phase machine ─── */
type Phase = 'IDLE' | 'SHAKING' | 'OPENING' | 'REVEALED'

/* ─── Card roster with real artwork ─── */
const CARDS = [
  { id: 1, name: 'BRINEKIN',  subtitle: 'DEEP LEVIATHAN', level: 10, atk: 78, def: 91, sp: 65, rarity: 'EPIC',      color: '#9b5de5', bg: 'linear-gradient(160deg,#080012 0%,#18003a 55%,#0e0022 100%)', image: '/cards/char_brinekin.png',  abilities: ['DEPTH CHARGE','CORAL ARMOR','ABYSSAL PULL']   },
  { id: 2, name: 'ETTAVERSE', subtitle: 'VOID WEAVER',    level: 10, atk: 99, def: 54, sp: 88, rarity: 'MYTHIC',    color: '#c8dc44', bg: 'linear-gradient(160deg,#0a0c00 0%,#1c2a00 55%,#0d1400 100%)', image: '/cards/char_ettaverse.png', abilities: ['VOID TEAR','PHASE SHIFT','ENTROPY FIELD']    },
  { id: 3, name: 'MYTHGUARD', subtitle: 'EARTH SENTINEL', level: 10, atk: 87, def: 72, sp: 99, rarity: 'LEGENDARY', color: '#f4a021', bg: 'linear-gradient(160deg,#1a1000 0%,#3d2200 55%,#1f1400 100%)', image: '/cards/char_mythguard.png', abilities: ['GROUND LOCK','TREMOR SURGE','TITAN FORM']    },
  { id: 4, name: 'PEARLSHOT', subtitle: 'STAR HERALD',    level: 10, atk: 95, def: 63, sp: 77, rarity: 'RARE',      color: '#4a90e2', bg: 'linear-gradient(160deg,#000812 0%,#001535 55%,#000d22 100%)', image: '/cards/char_pearlshot.png', abilities: ['SOLAR FLARE','CORONA SHIELD','NOVA BURST']  },
  { id: 5, name: 'VOIDKIN',   subtitle: 'SHADOW RUNNER',  level: 10, atk: 76, def: 68, sp: 88, rarity: 'UNCOMMON',  color: '#5ab872', bg: 'linear-gradient(160deg,#001405 0%,#002812 55%,#001a08 100%)', image: '/cards/char_voidkin.png',   abilities: ['SHADOW STEP','DARK SHROUD','NIGHTFALL']      },
]

/* Fan layout for 5 cards */
const FAN = [
  { x: -235, y: 55,  rotate: -17 },
  { x: -117, y: 18,  rotate:  -9 },
  { x:    0, y:  0,  rotate:   0 },
  { x:  117, y: 18,  rotate:   9 },
  { x:  235, y: 55,  rotate:  17 },
]

interface Props { isOpen: boolean; onClose: () => void }

export default function GenesisScreen({ isOpen, onClose }: Props) {
  const [qty, setQty]               = useState(1)
  const [phase, setPhase]           = useState<Phase>('IDLE')
  const [hoveredCard, setHoveredCard]   = useState<typeof CARDS[0] | null>(null)
  const [selectedCard, setSelectedCard] = useState(CARDS[2])  // MYTHGUARD default

  const active = hoveredCard ?? selectedCard

  /* Reset when the screen closes */
  useEffect(() => {
    if (!isOpen) {
      const t = setTimeout(() => {
        setPhase('IDLE')
        setSelectedCard(CARDS[2])
        setHoveredCard(null)
      }, 650)
      return () => clearTimeout(t)
    }
  }, [isOpen])

  /* Pack opening sequence */
  const openPack = useCallback(() => {
    if (phase !== 'IDLE') return
    setPhase('SHAKING')
    setTimeout(() => setPhase('OPENING'), 480)
    setTimeout(() => setPhase('REVEALED'), 1060)
  }, [phase])

  const resetPack = useCallback(() => {
    setPhase('IDLE')
    setSelectedCard(CARDS[2])
    setHoveredCard(null)
  }, [])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="gs-backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />

          {/* Slide-up panel */}
          <motion.div
            className="gs-panel"
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 34, stiffness: 320, mass: 1 }}
          >

            {/* ══════════ HEADER ══════════ */}
            <div className="gs-header">
              <div className="gs-hdr-left">
                <div className="gs-hdr-eyebrow">
                  <span className="gs-eyebrow-dot" />
                  SERIES I · GENESIS DROP
                </div>
                <div className="gs-hdr-title">
                  Genesis Pack
                  <span className="gs-live-pill">
                    <span className="gs-live-dot" />LIVE
                  </span>
                </div>
              </div>

              <div className="gs-hdr-right">
                <div className="gs-qty-group">
                  <span className="gs-qty-lbl">QTY</span>
                  <div className="gs-qty-wrap">
                    <button className="gs-qty-btn" onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                    <span className="gs-qty-val">{qty}</span>
                    <button className="gs-qty-btn" onClick={() => setQty(q => Math.min(10, q + 1))}>+</button>
                  </div>
                </div>
                <div className="gs-total-group">
                  <span className="gs-total-lbl">TOTAL · USD</span>
                  <span className="gs-total-val">${qty * 49}</span>
                </div>
                <button className="gs-purchase-btn">PURCHASE PACK ›</button>
                <button className="gs-close-btn" onClick={onClose}>✕</button>
              </div>
            </div>

            {/* ══════════ BODY — 3 columns ══════════ */}
            <div className="gs-body">

              {/* ── LEFT: card artwork preview ── */}
              <div className="gs-left-panel">
                <div className="gs-panel-eyebrow">
                  <span className="gs-preview-lv-dot" />
                  {phase === 'REVEALED' ? 'CHARACTER · SELECTED' : '3D MODEL · AWAITING'}
                </div>

                <AnimatePresence mode="wait">
                  {phase === 'REVEALED' ? (
                    <motion.div
                      key={`card-art-${active.id}`}
                      className="gs-art-card"
                      style={{ background: active.bg } as React.CSSProperties}
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.24 }}
                    >
                      <div className="gs-art-glow" style={{ background: active.color }} />
                      <img src={active.image} className="gs-art-img" alt={active.name} />
                      <div className="gs-art-scan" />
                      <div className="gs-art-level-badge">{active.level}</div>
                      <div className="gs-art-overlay">
                        <div className="gs-art-name">{active.name}</div>
                        <div className="gs-art-subtitle">{active.subtitle}</div>
                        <div className="gs-art-rarity" style={{ borderColor: active.color, color: active.color }}>
                          {active.rarity}
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="mystery"
                      className="gs-art-card gs-art-mystery"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, scale: 0.88 }}
                      transition={{ duration: 0.24 }}
                    >
                      <div className="gs-art-scan" />
                      <div className="gs-mystery-body">
                        <div className="gs-mystery-q">?</div>
                        <div className="gs-mystery-lbl">OPEN PACK</div>
                        <div className="gs-mystery-sub">TO REVEAL CARDS</div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="gs-preview-footer">
                  <span className="gs-preview-live-tag">
                    <span className="gs-preview-lv-dot" />
                    {phase === 'REVEALED' ? 'LIVE · LOOP' : 'AWAITING OPEN'}
                  </span>
                  <span className="gs-preview-timer">
                    {phase === 'REVEALED' ? `${active.atk}/${active.def}/${active.sp}` : '--/--'}
                  </span>
                </div>
              </div>

              {/* ── CENTER: pack / fan ── */}
              <div className="gs-center">
                <div className="gs-pack-wrap">

                  {/* Pack (IDLE / SHAKING / OPENING) */}
                  <AnimatePresence>
                    {phase !== 'REVEALED' && (
                      <motion.div
                        key="pack-container"
                        className="gs-pack-container"
                        exit={{ opacity: 0, scale: 0.1, transition: { duration: 0.22 } }}
                      >
                        {/* Radial burst flash on opening */}
                        {phase === 'OPENING' && (
                          <motion.div
                            className="gs-pack-flash"
                            initial={{ opacity: 1, scale: 1 }}
                            animate={{ opacity: 0, scale: 4.5 }}
                            transition={{ duration: 0.65, ease: 'easeOut' }}
                          />
                        )}

                        {/* Holographic scanner — active during SHAKING / OPENING */}
                        <AnimatePresence>
                          {(phase === 'SHAKING' || phase === 'OPENING') && (
                            <motion.div
                              className="gs-scanner-overlay"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.12 }}
                              aria-hidden
                            >
                              <span className="gs-sc gs-sc-tl" />
                              <span className="gs-sc gs-sc-tr" />
                              <span className="gs-sc gs-sc-bl" />
                              <span className="gs-sc gs-sc-br" />
                              <div className="gs-scanner-beam" />
                              <div className="gs-scanner-hud">
                                <div className="gs-sh-line">AUTH <em>VALIDATING</em></div>
                                <div className="gs-sh-line">RARITY <em>SCANNING</em></div>
                                <div className="gs-sh-line">CHAIN <em>ETT-01</em></div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* The pack itself */}
                        <motion.div
                          className={`gs-pack${phase === 'SHAKING' ? ' gs-pack--shaking' : ''}`}
                          onClick={openPack}
                          animate={phase === 'OPENING'
                            ? { scale: [1, 1.18, 0.8, 0], opacity: [1, 1, 1, 0], y: [0, -14, 10, -80] }
                            : { scale: 1, opacity: 1, y: 0 }
                          }
                          transition={phase === 'OPENING'
                            ? { duration: 0.58, ease: [0.4, 0, 0.2, 1], times: [0, 0.18, 0.55, 1] }
                            : {}
                          }
                          whileHover={phase === 'IDLE' ? { scale: 1.04, y: -5 } : {}}
                          style={{ cursor: phase === 'IDLE' ? 'pointer' : 'default' }}
                        >
                          <div className="gs-pack-body">
                            <div className="gs-pack-holo" />

                            {/* Top zone (above tear line) */}
                            <div className="gs-pack-top">
                              <span className="gs-pack-series-tag">SERIES I</span>
                            </div>

                            {/* Dashed tear line */}
                            <div className="gs-pack-tear" />

                            {/* Main zone */}
                            <div className="gs-pack-main">
                              <div className="gs-pack-icon">⬟</div>
                              <div className="gs-pack-brand-text">GENESIS</div>
                              <div className="gs-pack-tagline">COLLECTOR PACK</div>
                              <div className="gs-pack-count">5 CARDS</div>
                            </div>

                            {/* Bottom zone */}
                            <div className="gs-pack-bottom">
                              <div className="gs-pack-barcode" />
                              <div className="gs-pack-edition">OBSIDIAN LIME · FIRST EDITION</div>
                            </div>
                          </div>
                        </motion.div>

                        {/* Contextual hints */}
                        <AnimatePresence mode="wait">
                          {phase === 'IDLE' && (
                            <motion.div
                              key="hint-idle"
                              className="gs-open-hint"
                              initial={{ opacity: 0, y: 4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 2 }}
                              transition={{ delay: 0.4, duration: 0.3 }}
                            >
                              <span className="gs-hint-arrow">↑</span>
                              CLICK TO OPEN
                            </motion.div>
                          )}
                          {phase === 'SHAKING' && (
                            <motion.div
                              key="hint-opening"
                              className="gs-open-hint gs-open-hint--active"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                            >
                              OPENING...
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Energy burst — fires once on transition to REVEALED */}
                  <AnimatePresence>
                    {phase === 'REVEALED' && (
                      <motion.div
                        key="reveal-burst"
                        className="gs-reveal-burst"
                        initial={{ opacity: 0.85, scale: 0.4 }}
                        animate={{ opacity: 0, scale: 4.2 }}
                        exit={{}}
                        transition={{ duration: 0.72, ease: 'easeOut' }}
                      />
                    )}
                  </AnimatePresence>

                  {/* Cards fan (REVEALED) */}
                  <AnimatePresence>
                    {phase === 'REVEALED' && (
                      <motion.div
                        key="fan"
                        className="gs-fan-container"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        {CARDS.map((card, i) => {
                          const pos   = FAN[i]
                          const isHov = hoveredCard?.id === card.id
                          const isSel = selectedCard.id === card.id

                          return (
                            <motion.div
                              key={card.id}
                              className="gs-fan-card"
                              style={{ zIndex: isHov ? 30 : isSel ? 20 : i + 1 }}
                              initial={{ x: 0, y: 100, rotate: 0, scale: 0.15, opacity: 0 }}
                              animate={{
                                x:      pos.x,
                                y:      isHov ? pos.y - 24 : isSel ? pos.y - 10 : pos.y,
                                rotate: pos.rotate,
                                scale:  isHov ? 1.14 : isSel ? 1.07 : 1,
                                opacity: 1,
                              }}
                              transition={{
                                type: 'spring', damping: 17, stiffness: 155,
                                delay: i * 0.08 + 0.04,
                              }}
                              onMouseEnter={() => setHoveredCard(card)}
                              onMouseLeave={() => setHoveredCard(null)}
                              onClick={() => setSelectedCard(card)}
                            >
                              <div
                                className="gs-fan-inner"
                                style={{
                                  background:  card.bg,
                                  borderColor: isHov ? card.color : isSel ? `${card.color}77` : 'rgba(200,180,68,0.22)',
                                  boxShadow:   isHov
                                    ? `0 0 30px ${card.color}55, 0 14px 44px rgba(0,0,0,0.95)`
                                    : isSel
                                    ? `0 0 14px ${card.color}33, 0 8px 30px rgba(0,0,0,0.88)`
                                    : '0 6px 22px rgba(0,0,0,0.82)',
                                }}
                              >
                                <img src={card.image} className="gs-fan-img" alt={card.name} />
                                <div className="gs-fan-scan" />
                                <div className="gs-fan-info">
                                  <div className="gs-fan-rarity" style={{ color: card.color }}>
                                    {card.rarity}
                                  </div>
                                  <div className="gs-fan-name">{card.name}</div>
                                </div>
                                {(isHov || isSel) && (
                                  <motion.div
                                    className="gs-fan-glow"
                                    style={{ background: card.color }}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 0.12 }}
                                  />
                                )}
                              </div>
                            </motion.div>
                          )
                        })}

                        {/* Open another button */}
                        <motion.button
                          className="gs-reopen-btn"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.65 }}
                          onClick={resetPack}
                        >
                          ↺ OPEN ANOTHER
                        </motion.button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Bottom strip */}
                <div className="gs-center-strip">
                  <div className="gs-strip-stats">
                    <span><b>5</b> CARDS / PACK</span>
                    <span className="gs-sdiv">|</span>
                    <span><b>84</b> TOTAL POOL</span>
                    <span className="gs-sdiv">|</span>
                    <span className="gs-shint">
                      {phase === 'REVEALED' ? 'HOVER CARD TO INSPECT' : 'CLICK PACK TO OPEN'}
                    </span>
                  </div>
                  <button className="gs-show-all-btn">SHOW ALL CARDS ›</button>
                </div>
              </div>

              {/* ── RIGHT: card stats / abilities ── */}
              <div className="gs-right-panel">
                <div className="gs-rp-live">
                  <span className="gs-rp-live-dot" />LIVE
                </div>

                <AnimatePresence mode="wait">
                  {phase === 'REVEALED' ? (
                    <motion.div
                      key={`stats-${active.id}`}
                      className="gs-card-stats"
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 14 }}
                      transition={{ duration: 0.22 }}
                    >
                      <div className="gs-cs-rarity" style={{ color: active.color }}>{active.rarity}</div>
                      <div className="gs-cs-name">{active.name}</div>
                      <div className="gs-cs-sub">{active.subtitle}</div>

                      <div className="gs-stat-block">
                        {[
                          { label: 'ATK', val: active.atk },
                          { label: 'DEF', val: active.def },
                          { label: 'SP',  val: active.sp  },
                        ].map(s => (
                          <div key={s.label} className="gs-stat-row">
                            <span className="gs-stat-lbl">{s.label}</span>
                            <div className="gs-stat-track">
                              <motion.div
                                className="gs-stat-fill"
                                style={{ background: active.color }}
                                initial={{ width: 0 }}
                                animate={{ width: `${s.val}%` }}
                                transition={{ duration: 0.55, ease: 'easeOut', delay: 0.06 }}
                              />
                            </div>
                            <span className="gs-stat-num">{s.val}</span>
                          </div>
                        ))}
                      </div>

                      <div className="gs-abilities">
                        <div className="gs-ab-label">ABILITIES</div>
                        {active.abilities.map(ab => (
                          <div key={ab} className="gs-ab-row">
                            <span className="gs-ab-pip" style={{ background: active.color }} />
                            {ab}
                          </div>
                        ))}
                      </div>

                      {(active.atk >= 95 || active.def >= 95 || active.sp >= 95) && (
                        <div className="gs-max-badge" style={{ borderColor: active.color, color: active.color }}>
                          MAX STAT
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="stats-idle"
                      className="gs-stats-idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <div className="gs-si-icon">⬟</div>
                      <div className="gs-si-lbl">OPEN PACK</div>
                      <div className="gs-si-sub">Card stats will appear here</div>
                      <div className="gs-si-dots">
                        {CARDS.map(c => (
                          <div key={c.id} className="gs-si-dot" style={{ background: c.color }} />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* ══════════ FEATURE BAR ══════════ */}
            <div className="gs-feat-bar">
              {[
                { num: '10K', tag: 'LIMITED',            bold: 'Hard cap of 10,000 Genesis packs.',  rest: 'Once minted, the supply is sealed forever.'                         },
                { num: '∞',   tag: 'NEVER MINTED AGAIN', bold: 'Series I is one cycle.',             rest: 'The vault closes — no reprint, no second pressing, no expansion.' },
                { num: '84',  tag: 'ONLY IN THIS PACK',  bold: 'Originals exclusive to Genesis.',    rest: 'These characters appear nowhere else in the Asosa roster.'         },
              ].map(f => (
                <div key={f.tag} className="gs-feat-card">
                  <span className="gs-feat-num">{f.num}</span>
                  <div className="gs-feat-body">
                    <div className="gs-feat-tag"><span className="gs-feat-dot" />{f.tag}</div>
                    <p><strong>{f.bold}</strong> {f.rest}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Obsidian corner badge */}
            <div className="gs-obsidian-corner">
              <div className="gs-obsidian-swatch" />
              <div className="gs-obsidian-text">
                <span>PACK</span>
                <strong>OBSIDIAN LIME</strong>
              </div>
              <span className="gs-obsidian-caret">∧</span>
            </div>

          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
