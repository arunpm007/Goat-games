import { useState, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'
import PackMesh from './PackMesh'
import CardMesh from './CardMesh'
import { DUMMY_CARDS, Card } from '../data/cards'

interface ShelfSceneProps {
  onCardHover: (card: Card | null) => void
  hoveredCard: Card | null
}

function FanCards({ onCardHover, hoveredCard }: ShelfSceneProps) {
  const count = DUMMY_CARDS.length
  return (
    <>
      {DUMMY_CARDS.map((card, i) => {
        const angle = (Math.PI / (count - 1)) * i - Math.PI / 2
        const radius = 2.4
        const x = Math.cos(angle) * radius
        const y = Math.sin(angle) * radius * 0.25 - 0.2
        const rotY = -angle + Math.PI / 2
        return (
          <CardMesh
            key={card.id}
            card={card}
            position={[x, y, 0]}
            rotation={[0, rotY, 0]}
            isHovered={hoveredCard?.id === card.id}
            onHover={onCardHover}
            index={i}
          />
        )
      })}
    </>
  )
}

export default function ShelfScene({ onCardHover, hoveredCard }: ShelfSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0.2, 5.5], fov: 50 }}
      gl={{ antialias: true, alpha: true }}
      shadows
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={0.08} />
      <spotLight position={[2, 4, 3]} color="#FFD700" intensity={1.8} angle={0.5} penumbra={0.6} castShadow />
      <pointLight position={[-2, 0, 2]} color="#AACCFF" intensity={0.2} />

      <PackMesh scale={0.9} autoRotate float />
      <FanCards onCardHover={onCardHover} hoveredCard={hoveredCard} />

      <EffectComposer>
        <Bloom luminanceThreshold={0.1} intensity={1.2} mipmapBlur />
      </EffectComposer>
    </Canvas>
  )
}
