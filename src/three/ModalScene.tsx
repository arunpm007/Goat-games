import { Canvas } from '@react-three/fiber'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { OrbitControls } from '@react-three/drei'
import PackMesh from './PackMesh'
import CardMesh from './CardMesh'
import { DUMMY_CARDS, Card } from '../data/cards'

interface ModalPackSceneProps {
  mode: 'pack' | 'gambit'
  onCardHover?: (card: Card | null) => void
  hoveredCard?: Card | null
}

function GambitFan({ onCardHover, hoveredCard }: { onCardHover?: (c: Card | null) => void; hoveredCard?: Card | null }) {
  const count = DUMMY_CARDS.length
  return (
    <>
      {DUMMY_CARDS.map((card, i) => {
        const angle = (Math.PI / (count - 1)) * i - Math.PI / 2
        const radius = 2.6
        const x = Math.cos(angle) * radius
        const y = Math.sin(angle) * radius * 0.3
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

export default function ModalScene({ mode, onCardHover, hoveredCard }: ModalPackSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0.5, 5], fov: 48 }}
      gl={{ antialias: true, alpha: true }}
      shadows
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={0.1} />
      <spotLight position={[3, 5, 4]} color="#FFD700" intensity={2.5} angle={0.4} penumbra={0.5} castShadow />
      <pointLight position={[-3, 1, 2]} color="#AACCFF" intensity={0.3} />
      <pointLight position={[0, -3, 2]} color="#C8A34D" intensity={0.6} />

      {mode === 'pack' ? (
        <>
          <PackMesh scale={1.4} autoRotate float />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 1.6}
          />
        </>
      ) : (
        <GambitFan onCardHover={onCardHover} hoveredCard={hoveredCard} />
      )}

      <EffectComposer>
        <Bloom luminanceThreshold={0.05} intensity={2} mipmapBlur />
      </EffectComposer>
    </Canvas>
  )
}
