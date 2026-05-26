import './Footer.css'

const SOCIAL_LINKS = [
  { label: 'X (TWITTER)', href: '#' },
  { label: 'DISCORD', href: '#' },
  { label: 'TELEGRAM', href: '#' },
  { label: 'YOUTUBE', href: '#' },
]

const LEGAL_LINKS = [
  { label: 'Terms of Service', href: '#' },
  { label: 'Privacy Policy', href: '#' },
  { label: 'Refund Policy', href: '#' },
]

export default function Footer() {
  return (
    <footer className="footer">

      <div className="footer-hairline" />
      <div className="footer-inner">
        {/* Left */}
        <div className="footer-left">
          <div className="footer-logo">
            <div className="footer-logo-icon"><span>G</span></div>
            <span className="footer-logo-word">GOAT<span className="footer-logo-dot">.</span>GAMES</span>
          </div>
          <div className="footer-tagline neon-flicker">THE GOAT CENTRIFUGE</div>
          <p className="footer-desc">
            Limited-edition packs. Authenticated. Built to last forever.
          </p>
          <a href="mailto:hello@goat.games" className="footer-email">hello@goat.games</a>
          <a href="#" className="footer-etta">PART OF THE ETTAVERSE →</a>

          {/* Status line */}
          <div className="footer-status">
            <span className="footer-status-dot" />
            ALL SYSTEMS OPERATIONAL
          </div>
        </div>

        {/* Centre — companion app */}
        <div className="footer-centre">
          <div className="footer-section-label">COMPANION APP</div>
          <div className="footer-app-card">
            <div className="footer-app-icon">⬡</div>
            <div className="footer-app-info">
              <div className="footer-app-title">Install 4IR Chrome Extension</div>
              <div className="footer-app-sub">Track packs, verify cards, and access your collection from any browser tab.</div>
            </div>
            <button className="footer-app-arrow">→</button>
          </div>

          {/* Terminal block */}
          <div className="footer-terminal">
            <div className="footer-terminal-bar">
              <span className="ft-dot ft-dot--red" />
              <span className="ft-dot ft-dot--yellow" />
              <span className="ft-dot ft-dot--green" />
              <span className="ft-title">goat-node</span>
            </div>
            <div className="footer-terminal-body">
              <div className="ft-line"><span className="ft-prompt">$</span> goat pull genesis --pack 9,441</div>
              <div className="ft-line ft-out">✓ Pack verified · TIER: RARE · ON-CHAIN</div>
              <div className="ft-line ft-out">✓ Card: ASUMO-087 · 4.2% pull rate</div>
              <div className="ft-line ft-cursor"><span className="ft-prompt">$</span> <span className="terminal-cursor" /></div>
            </div>
          </div>
        </div>

        {/* Right */}
        <div className="footer-right">
          <div className="footer-section-label">FOLLOW</div>
          <div className="footer-social">
            {SOCIAL_LINKS.map(l => (
              <a key={l.label} href={l.href} className="footer-social-link">{l.label}</a>
            ))}
          </div>
          <div className="footer-section-label" style={{ marginTop: 28 }}>LEGAL</div>
          <div className="footer-legal">
            {LEGAL_LINKS.map(l => (
              <a key={l.label} href={l.href} className="footer-legal-link">{l.label}</a>
            ))}
          </div>

          {/* Build hash */}
          <div className="footer-build-hash">
            <span className="footer-hash-label">BUILD</span>
            <span className="footer-hash-val">GNS-I · #c8dc44</span>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span className="footer-copy">© 2025 GOAT.GAMES. ALL RIGHTS RESERVED.</span>
        <span className="footer-build">OBSIDIAN LINE / GENESIS SERIES I</span>
      </div>
    </footer>
  )
}
