/* ─── Tactical HUD data feed — scrolls continuously ─── */
import './TickerBar.css'

type TagVariant = 'lime' | 'cyan' | 'amber' | 'purple' | 'green'

interface TickerItem {
  label: string
  tag: string | null
  tagVariant?: TagVariant
}

const ITEMS: TickerItem[] = [
  { label: 'GENESIS PACK · SERIES I',      tag: 'LIVE',     tagVariant: 'cyan'   },
  { label: '$49 / PACK',                   tag: null },
  { label: '10,000 SUPPLY',                tag: 'HARD CAP', tagVariant: 'lime'   },
  { label: '84 CARDS IN GENESIS POOL',     tag: null },
  { label: '7,412 OPENING NOW',            tag: 'LIVE',     tagVariant: 'cyan'   },
  { label: '5 CARDS PER PULL',             tag: null },
  { label: 'ASOSA NET · CONNECTED',        tag: 'ON',       tagVariant: 'green'  },
  { label: '6 RARITY TIERS',               tag: null },
  { label: 'MYTHIC PULL RATE · 1%',        tag: 'RARE',     tagVariant: 'amber'  },
  { label: 'GENESIS · NEVER MINTED AGAIN', tag: 'FINAL',    tagVariant: 'amber'  },
  { label: 'BLOCKCHAIN VERIFIED',          tag: 'SECURED',  tagVariant: 'green'  },
  { label: 'INSTANT SETTLEMENT',           tag: null },
  { label: 'WEEKLY SEASON CYCLES',         tag: null },
  { label: 'ASOSA LIVE TOURNAMENTS',       tag: 'COMING',   tagVariant: 'purple' },
  { label: 'CHAIN : ETT-01',               tag: 'ACTIVE',   tagVariant: 'cyan'   },
  { label: 'NODE / GOAT-09',               tag: null },
]

export default function TickerBar() {
  const doubled = [...ITEMS, ...ITEMS]

  return (
    <div className="ticker-bar" aria-hidden="true">
      {/* Left pin */}
      <div className="ticker-pin">
        <span className="ticker-pin-dot" />
        <span className="ticker-pin-label">LIVE DATA</span>
      </div>

      {/* Scrolling track */}
      <div className="ticker-track">
        <div className="ticker-content">
          {doubled.map((item, i) => (
            <span className="ticker-item" key={i}>
              {item.tag && (
                <span className={`ticker-tag${item.tagVariant && item.tagVariant !== 'lime' ? ` ticker-tag--${item.tagVariant}` : ''}`}>
                  {item.tag}
                </span>
              )}
              {item.label}
              <span className="ticker-sep">◆</span>
            </span>
          ))}
        </div>
      </div>

      {/* Right pin */}
      <div className="ticker-pin ticker-pin--right">
        <span className="ticker-pin-label">GOAT.GAMES</span>
      </div>
    </div>
  )
}
