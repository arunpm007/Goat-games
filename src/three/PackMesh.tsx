import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface PackMeshProps {
  scale?: number
  autoRotate?: boolean
  float?: boolean
}

export default function PackMesh({ scale = 1, autoRotate = true, float = true }: PackMeshProps) {
  const groupRef = useRef<THREE.Group>(null!)
  const particlesRef = useRef<THREE.Points>(null!)
  const ring1Ref = useRef<THREE.Mesh>(null!)
  const ring2Ref = useRef<THREE.Mesh>(null!)
  const ring3Ref = useRef<THREE.Mesh>(null!)
  const t = useRef(0)

  // Genesis text canvas texture
  const genesisTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 64
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = 'transparent'
    ctx.clearRect(0, 0, 256, 64)
    ctx.font = 'bold 22px "Space Grotesk", sans-serif'
    ctx.letterSpacing = '6px'
    ctx.fillStyle = '#C8A34D'
    ctx.textAlign = 'center'
    ctx.fillText('GENESIS', 128, 42)
    const tex = new THREE.CanvasTexture(canvas)
    return tex
  }, [])

  // Particle positions inside vial
  const particles = useMemo(() => {
    const count = 60
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 0.12
      positions[i * 3 + 1] = (Math.random() - 0.5) * 0.65
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.12
    }
    return positions
  }, [])

  useFrame((_, delta) => {
    t.current += delta
    if (groupRef.current) {
      if (autoRotate) groupRef.current.rotation.y += 0.003
      if (float) groupRef.current.position.y = Math.sin(t.current * 0.6) * 0.08
    }
    // Particle float
    if (particlesRef.current) {
      const pos = particlesRef.current.geometry.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < 60; i++) {
        pos.array[i * 3 + 1] += 0.0008
        if ((pos.array[i * 3 + 1] as number) > 0.35) {
          pos.array[i * 3 + 1] = -0.35
        }
      }
      pos.needsUpdate = true
    }
    // Platform rings
    if (ring1Ref.current) ring1Ref.current.rotation.y += 0.004
    if (ring2Ref.current) ring2Ref.current.rotation.y -= 0.002
    if (ring3Ref.current) ring3Ref.current.rotation.y += 0.001
  })

  const goldMat = new THREE.MeshStandardMaterial({
    color: '#C8A34D',
    metalness: 1,
    roughness: 0.1,
    emissive: new THREE.Color('#E4C679'),
    emissiveIntensity: 0.3,
  })

  const edgePositions: [number, number, number][] = [
    [-0.38, 0, 0.075], [0.38, 0, 0.075],
    [0, 0.58, 0.075], [0, -0.58, 0.075],
  ]
  const edgeScales: [number, number, number][] = [
    [0.02, 1.2, 0.02], [0.02, 1.2, 0.02],
    [0.8, 0.02, 0.02], [0.8, 0.02, 0.02],
  ]

  return (
    <group ref={groupRef} scale={scale}>
      {/* Lighting beam */}
      <mesh position={[0, 3, 0]}>
        <cylinderGeometry args={[0.04, 0.12, 4, 16, 1, true]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.04} side={THREE.DoubleSide} />
      </mesh>

      {/* Pack body */}
      <mesh castShadow>
        <boxGeometry args={[0.78, 1.18, 0.14, 1, 1, 1]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Inner panel */}
      <mesh position={[0, 0, 0.072]}>
        <boxGeometry args={[0.65, 1.05, 0.002]} />
        <meshStandardMaterial color="#111111" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Gold frame edges */}
      {edgePositions.map((pos, i) => (
        <mesh key={i} position={pos} material={goldMat} castShadow>
          <boxGeometry args={edgeScales[i]} />
        </mesh>
      ))}

      {/* Corner brackets — top */}
      {([-1, 1] as const).map((sx) =>
        ([-1, 1] as const).map((sy) => (
          <group key={`${sx}${sy}`} position={[sx * 0.36, sy * 0.56, 0.078]}>
            <mesh material={goldMat}>
              <boxGeometry args={[0.1, 0.015, 0.01]} />
            </mesh>
            <mesh position={[sx * -0.04, sy * -0.04, 0]} material={goldMat}>
              <boxGeometry args={[0.015, 0.09, 0.01]} />
            </mesh>
          </group>
        ))
      )}

      {/* Central vial */}
      <mesh position={[0, 0.05, 0.078]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.7, 24]} />
        <meshPhysicalMaterial
          transmission={0.85}
          roughness={0}
          color="#FFD700"
          emissive={new THREE.Color('#FFB300')}
          emissiveIntensity={2.0}
          metalness={0}
          thickness={0.5}
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Vial rim top */}
      <mesh position={[0, 0.4, 0.078]}>
        <cylinderGeometry args={[0.085, 0.085, 0.02, 24]} />
        <meshStandardMaterial color="#C8A34D" metalness={1} roughness={0.05} emissive={new THREE.Color('#E4C679')} emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, -0.3, 0.078]}>
        <cylinderGeometry args={[0.085, 0.085, 0.02, 24]} />
        <meshStandardMaterial color="#C8A34D" metalness={1} roughness={0.05} emissive={new THREE.Color('#E4C679')} emissiveIntensity={0.5} />
      </mesh>

      {/* Floating particles inside vial */}
      <points ref={particlesRef} position={[0, 0.05, 0.09]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particles, 3]}
          />
        </bufferGeometry>
        <pointsMaterial color="#FFD700" size={0.015} transparent opacity={0.9} />
      </points>

      {/* Genesis text plane */}
      <mesh position={[0, -0.55, 0.08]}>
        <planeGeometry args={[0.55, 0.12]} />
        <meshBasicMaterial map={genesisTexture} transparent />
      </mesh>

      {/* Platform disc */}
      <mesh position={[0, -0.75, 0]} receiveShadow>
        <cylinderGeometry args={[0.65, 0.65, 0.04, 48]} />
        <meshStandardMaterial color="#141414" metalness={0.9} roughness={0.3} />
      </mesh>

      {/* Platform rings */}
      <mesh ref={ring1Ref} position={[0, -0.72, 0]}>
        <torusGeometry args={[0.75, 0.008, 8, 64]} />
        <meshStandardMaterial color="#C8A34D" metalness={1} roughness={0.1} emissive={new THREE.Color('#E4C679')} emissiveIntensity={0.4} />
      </mesh>
      <mesh ref={ring2Ref} position={[0, -0.72, 0]}>
        <torusGeometry args={[0.90, 0.005, 8, 64]} />
        <meshStandardMaterial color="#80893A" metalness={1} roughness={0.2} emissive={new THREE.Color('#C8DC44')} emissiveIntensity={0.2} />
      </mesh>
      <mesh ref={ring3Ref} position={[0, -0.72, 0]}>
        <torusGeometry args={[1.05, 0.003, 8, 64]} />
        <meshStandardMaterial color="#547038" metalness={1} roughness={0.3} emissive={new THREE.Color('#C8DC44')} emissiveIntensity={0.1} />
      </mesh>
    </group>
  )
}
