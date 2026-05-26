import { useEffect, useState } from 'react'
import './Nav.css'

interface NavProps {
  onBuyClick: () => void
}

export default function Nav({ onBuyClick }: NavProps) {
  const [scrolled, setScrolled] = useState(false)
  const [hudData, setHudData] = useState({
    pos: '0441.8 / -0012.3',
    vel: '0.004 m/s',
    chrono: '00:00:00',
  })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    let frame = 0
    const interval = setInterval(() => {
      frame++
      const posX = (441.8 + Math.sin(frame * 0.1) * 0.3).toFixed(1).padStart(7, '0')
      const posY = (-12.3 + Math.cos(frame * 0.07) * 0.1).toFixed(1)
      const vel = (0.004 + Math.random() * 0.0005).toFixed(4)
      const s = Math.floor(frame / 2) % 60
      const m = Math.floor(frame / 120) % 60
      const h = Math.floor(frame / 7200) % 24
      setHudData({
        pos: `${posX} / ${posY.padStart(8, '0')}`,
        vel: `${vel} m/s`,
        chrono: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`,
      })
    }, 500)
    return () => clearInterval(interval)
  }, [])

  return (
    <nav className={`nav${scrolled ? ' nav--scrolled' : ''}`}>
      {/* Top-left HUD */}
      <div className="nav-hud-left">
        <span className="nav-hud-line">NODE <em>GOAT-09</em></span>
        <span className="nav-hud-line">UPLINK <em className="lime-text">SECURE</em></span>
        <span className="nav-hud-line">CHRONO <em>{hudData.chrono}</em></span>
      </div>

      {/* Top-right HUD */}
      <div className="nav-hud-right">
        <span className="nav-hud-line">POS <em>{hudData.pos}</em></span>
        <span className="nav-hud-line">VEL <em className="lime-text">{hudData.vel}</em></span>
      </div>

      <div className="nav-inner">
        {/* Logo */}
        <div className="nav-logo">
          <div className="nav-logo-icon">
            <span>G</span>
          </div>
          <span className="nav-logo-word" data-text="GOAT.GAMES">GOAT<span className="nav-logo-dot">.</span>GAMES</span>
        </div>

        {/* Centre links */}
        <div className="nav-links">
          <button className="nav-link">
            PLAY <span className="nav-chevron">▾</span>
          </button>
          <button className="nav-link">
            OPEN PACKS <span className="nav-chevron">▾</span>
          </button>
        </div>

        {/* Right side */}
        <div className="nav-right">
          <a href="#" className="nav-link">ASOSA NET</a>
          <a href="#" className="nav-link">SIGN UP</a>
          <button className="btn-lime nav-cta" onClick={onBuyClick}>
            BUY GENESIS
          </button>
        </div>
      </div>

      {/* Bottom hairline */}
      <div className="nav-hairline" />
    </nav>
  )
}
