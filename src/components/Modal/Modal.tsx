import { useState, Suspense } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ModalScene from '../../three/ModalScene'
import { Card, DUMMY_CARDS, RARITY_COLORS, RARITY_DISTRIBUTION } from '../../data/cards'
import './Modal.css'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
}

const STAT_KEYS = ['atk', 'shld', 'hp', 'spd', 'mana'] as const

export default function Modal({ isOpen, onClose }: ModalProps) {
  const [mode, setMode] = useState<'pack' | 'gambit'>('pack')
  const [qty, setQty] = useState(1)
  const [hoveredCard, setHoveredCard] = useState<Card | null>(null)

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={handleOverlayClick}
        >
          <motion.div
            className="modal-panel"
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.96 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Top bar */}
            <div className="modal-topbar">
              <div className="modal-topbar-left">
                <span className="modal-breadcrumb">GENESIS S / GENESIS SHOP</span>
                <h2 className="modal-title">Genesis Pack</h2>
                <span className="modal-live">+LIVE</span>
              </div>
              <div className="modal-topbar-right">
                <div className="modal-qty">
                  <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                  <span>{qty}</span>
                  <button onClick={() => setQty(qty + 1)}>+</button>
                </div>
                <span className="modal-price">${49 * qty}</span>
                <button className="btn-lime modal-purchase">PURCHASE PACK →</button>
                <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
              </div>
            </div>

            {/* Mode toggle */}
            <div className="modal-mode-toggle">
              <button
                className={`modal-mode-btn${mode === 'pack' ? ' active' : ''}`}
                onClick={() => setMode('pack')}
              >
                PACK VIEW
              </button>
              <button
                className={`modal-mode-btn${mode === 'gambit' ? ' active' : ''}`}
                onClick={() => setMode('gambit')}
              >
                GAMBIT VIEW
              </button>
            </div>

            {/* Body */}
            <div className="modal-body">
              {/* 3D canvas */}
              <div className="modal-canvas-area">
                <Suspense fallback={<div className="canvas-loading modal-canvas-loading" />}>
                  <ModalScene
                    mode={mode}
                    onCardHover={setHoveredCard}
                    hoveredCard={hoveredCard}
                  />
                </Suspense>
              </div>

              {/* Side panel */}
              <div className="modal-side">
                <AnimatePresence mode="wait">
                  {mode === 'pack' ? (
                    <motion.div
                      key="pack-info"
                      className="modal-pack-info"
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="mpi-row">
                        <span className="mpi-label">PACK</span>
                        <span className="mpi-val">Genesis Pack</span>
                      </div>
                      <div className="mpi-row">
                        <span className="mpi-label">SERIES</span>
                        <span className="mpi-val">Series I</span>
                      </div>
                      <div className="mpi-row">
                        <span className="mpi-label">EDITION</span>
                        <span className="mpi-val lime">001 / 10,000</span>
                      </div>
                      <div className="mpi-row">
                        <span className="mpi-label">CARDS</span>
                        <span className="mpi-val">84</span>
                      </div>
                      <div className="mpi-row">
                        <span className="mpi-label">MINT</span>
                        <span className="mpi-val lime">LIVE</span>
                      </div>

                      <div className="mpi-divider" />

                      <div className="mpi-rarity-title">RARITY DISTRIBUTION</div>
                      {RARITY_DISTRIBUTION.map(({ tier, pct }) => (
                        <div className="mpi-rarity-row" key={tier}>
                          <span className="mpi-rarity-tier">{tier}</span>
                          <div className="mpi-rarity-bar">
                            <div className="mpi-rarity-fill" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="mpi-rarity-pct">{pct}%</span>
                        </div>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="gambit-info"
                      className="modal-gambit-info"
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.3 }}
                    >
                      {hoveredCard ? (
                        <>
                          <div
                            className="mgi-art"
                            style={{ background: `linear-gradient(160deg, ${hoveredCard.accentColor}, #0A0A0A)` }}
                          >
                            <div className="mgi-art-grid" />
                          </div>
                          <div
                            className="mgi-rarity"
                            style={{ color: RARITY_COLORS[hoveredCard.rarity] }}
                          >
                            {hoveredCard.rarity}
                          </div>
                          <div className="mgi-name">{hoveredCard.name}</div>
                          <div className="mgi-faction">{hoveredCard.faction}</div>

                          <div className="mgi-divider" />

                          <div className="mgi-stats">
                            {STAT_KEYS.map(k => (
                              <div className="mgi-stat" key={k}>
                                <span className="mgi-stat-key">{k.toUpperCase()}</span>
                                <div className="mgi-stat-bar">
                                  <div
                                    className="mgi-stat-fill"
                                    style={{ width: `${(hoveredCard[k] / (k === 'mana' ? 10 : 150)) * 100}%` }}
                                  />
                                </div>
                                <span className="mgi-stat-val">{hoveredCard[k]}</span>
                              </div>
                            ))}
                          </div>

                          <div className="mgi-divider" />

                          <div className="mgi-abilities">
                            {hoveredCard.abilities.map((ab, i) => (
                              <div className="mgi-ability" key={ab}>
                                <div className="mgi-ability-name">{ab}</div>
                                <div className="mgi-ability-desc">{hoveredCard.abilityDesc[i]}</div>
                              </div>
                            ))}
                          </div>
                        </>
                      ) : (
                        <div className="mgi-idle">
                          <div className="mgi-idle-icon">◈</div>
                          <div className="mgi-idle-text">HOVER A CARD<br />TO INSPECT</div>
                        </div>
                      )}

                      <button className="btn-lime mgi-purchase">PURCHASE PACK →</button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
