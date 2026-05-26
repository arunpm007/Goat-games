import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Card } from '../data/cards'

interface CardMeshProps {
  card: Card
  position: [number, number, number]
  rotation: [number, number, number]
  isHovered?: boolean
  onHover?: (card: Card | null) => void
  index: number
}

function makeCardTexture(card: Card): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 360
  const ctx = canvas.getContext('2d')!

  // Background
  const bg = ctx.createLinearGradient(0, 0, 0, 360)
  bg.addColorStop(0, card.color)
  bg.addColorStop(1, '#0A0A0A')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 256, 360)

  // Gold border
  ctx.strokeStyle = '#C8A34D'
  ctx.lineWidth = 4
  ctx.strokeRect(6, 6, 244, 348)

  // Inner border
  ctx.strokeStyle = 'rgba(200,163,77,0.3)'
  ctx.lineWidth = 1
  ctx.strokeRect(12, 12, 232, 336)

  // Artwork area
  const art = ctx.createLinearGradient(20, 60, 236, 200)
  art.addColorStop(0, card.accentColor)
  art.addColorStop(0.5, card.color)
  art.addColorStop(1, '#050505')
  ctx.fillStyle = art
  ctx.fillRect(20, 56, 216, 150)

  // Artwork pattern — geometric lines
  ctx.strokeStyle = 'rgba(200,163,77,0.2)'
  ctx.lineWidth = 1
  for (let i = 0; i < 6; i++) {
    ctx.beginPath()
    ctx.moveTo(20 + i * 36, 56)
    ctx.lineTo(20 + i * 36 + 72, 206)
    ctx.stroke()
  }

  // Card name bg
  ctx.fillStyle = 'rgba(0,0,0,0.6)'
  ctx.fillRect(20, 214, 216, 30)

  // Card name
  ctx.font = 'bold 12px "Space Grotesk", sans-serif'
  ctx.fillStyle = '#FFFFFF'
  ctx.textAlign = 'center'
  ctx.fillText(card.name, 128, 234)

  // Faction
  ctx.font = '9px "Space Mono", monospace'
  ctx.fillStyle = '#C8DC44'
  ctx.textAlign = 'center'
  ctx.fillText(card.faction, 128, 254)

  // Rarity bar
  const rarityColors: Record<string, string> = {
    COMMON: '#888780',
    RARE: '#3A7A5A',
    EPIC: '#6A5A2A',
    LEGENDARY: '#C8A34D',
    MYTHIC: '#C8DC44',
    SPECIAL: '#E4C679',
  }
  ctx.fillStyle = rarityColors[card.rarity] || '#888780'
  ctx.fillRect(20, 262, 216, 3)

  // Stats
  const stats = [
    { label: 'ATK', val: card.atk },
    { label: 'SHLD', val: card.shld },
    { label: 'HP', val: card.hp },
    { label: 'SPD', val: card.spd },
  ]
  ctx.font = '9px "Space Mono", monospace'
  stats.forEach((s, i) => {
    const x = 30 + (i % 2) * 110
    const y = 286 + Math.floor(i / 2) * 22
    ctx.fillStyle = '#888780'
    ctx.textAlign = 'left'
    ctx.fillText(s.label, x, y)
    ctx.fillStyle = '#C8DC44'
    ctx.textAlign = 'right'
    ctx.fillText(String(s.val), x + 80, y)
  })

  // Level badge top-left
  ctx.fillStyle = '#C8DC44'
  ctx.fillRect(16, 16, 28, 28)
  ctx.font = 'bold 14px "Space Grotesk", sans-serif'
  ctx.fillStyle = '#0A0A0A'
  ctx.textAlign = 'center'
  ctx.fillText(String(card.level), 30, 35)

  // Mana badge top-right
  ctx.fillStyle = '#C8A34D'
  ctx.beginPath()
  ctx.arc(226, 30, 14, 0, Math.PI * 2)
  ctx.fill()
  ctx.font = 'bold 12px "Space Grotesk", sans-serif'
  ctx.fillStyle = '#0A0A0A'
  ctx.textAlign = 'center'
  ctx.fillText(String(card.mana), 226, 35)

  return new THREE.CanvasTexture(canvas)
}

export default function CardMesh({ card, position, rotation, isHovered, onHover, index }: CardMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const texture = useMemo(() => makeCardTexture(card), [card])
  const t = useRef(0)
  const hoverProgress = useRef(0)

  useFrame((_, delta) => {
    t.current += delta
    const target = isHovered ? 1 : 0
    hoverProgress.current += (target - hoverProgress.current) * 0.12
    if (meshRef.current) {
      const hp = hoverProgress.current
      meshRef.current.position.set(
        position[0],
        position[1] + hp * 0.08 + Math.sin(t.current * 0.5 + index) * 0.01,
        position[2] + hp * 0.35,
      )
      meshRef.current.scale.setScalar(1 + hp * 0.12)
    }
  })

  return (
    <mesh
      ref={meshRef}
      rotation={rotation}
      onPointerEnter={() => onHover?.(card)}
      onPointerLeave={() => onHover?.(null)}
    >
      <planeGeometry args={[0.5, 0.7]} />
      <meshStandardMaterial
        map={texture}
        metalness={0.2}
        roughness={0.5}
        emissive={isHovered ? new THREE.Color('#C8DC44') : new THREE.Color('#000000')}
        emissiveIntensity={isHovered ? 0.08 : 0}
      />
    </mesh>
  )
}
