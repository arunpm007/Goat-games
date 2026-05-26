import { useState } from 'react'
import { motion } from 'framer-motion'
import Nav from './components/Nav/Nav'
import Hero from './components/Hero/Hero'
import TickerBar from './components/TickerBar/TickerBar'
import AsosaSection from './components/AsosaSection/AsosaSection'
import EcosystemSection from './components/EcosystemSection/EcosystemSection'
import FeaturesSection from './components/FeaturesSection/FeaturesSection'
import Footer from './components/Footer/Footer'
import GenesisScreen from './components/GenesisScreen/GenesisScreen'
import ScrollParallax from './components/ScrollParallax/ScrollParallax'

export default function App() {
  const [genesisOpen, setGenesisOpen] = useState(false)

  const openGenesis  = () => setGenesisOpen(true)
  const closeGenesis = () => setGenesisOpen(false)

  return (
    <>
      {/* Scroll-reactive parallax star field — fixed, behind everything */}
      {!genesisOpen && <ScrollParallax />}

      {/* Main page — scales back slightly when Genesis screen opens */}
      <motion.div
        className="app-root"
        animate={{
          scale:   genesisOpen ? 0.96 : 1,
          opacity: genesisOpen ? 0.35 : 1,
        }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'center bottom', pointerEvents: genesisOpen ? 'none' : 'auto' }}
      >
        <Nav onBuyClick={openGenesis} />

        <main>
          <Hero onBuyClick={openGenesis} />

          {/* Live data ticker */}
          <TickerBar />

          {/* Animated section divider */}
          <div className="data-divider" />

          <AsosaSection />

          <div className="data-divider" />

          <EcosystemSection />

          <div className="data-divider" />

          <FeaturesSection />
        </main>

        <Footer />

        {/* Persistent OBSIDIAN LINE watermark */}
        <div className="obsidian-badge" aria-hidden="true">
          <div className="obsidian-badge-sq" />
          OBSIDIAN LINE
        </div>
      </motion.div>

      {/* Genesis Pack screen — full viewport, not a modal */}
      <GenesisScreen isOpen={genesisOpen} onClose={closeGenesis} />
    </>
  )
}
