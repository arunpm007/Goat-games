import { Suspense, useRef, useEffect, useMemo, useState, Component, ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF, useAnimations, Float, Sparkles } from '@react-three/drei'
import { EffectComposer, Bloom, Selection, Select, Outline } from '@react-three/postprocessing'
import * as THREE from 'three'
import PackMesh from './PackMesh'

// ── Public CDN – CORS enabled ──────────────────────────────────────────────
const ROBOT_URL =
  'https://threejs.org/examples/models/gltf/RobotExpressive/RobotExpressive.glb'
useGLTF.preload(ROBOT_URL)

// ── 3-step toon gradient ───────────────────────────────────────────────────
function makeToonGradient(): THREE.DataTexture {
  const data = new Uint8Array([0, 128, 255])
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RedFormat)
  tex.needsUpdate = true
  return tex
}

// ── Error boundary so a CORS hiccup never breaks the whole page ───────────
class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { error: boolean }
> {
  state = { error: false }
  static getDerivedStateFromError() { return { error: true } }
  render() {
    return this.state.error ? this.props.fallback : this.props.children
  }
}

// ── Anime character (RobotExpressive) ─────────────────────────────────────
function Character({ mouseX, mouseY }: { mouseX: number; mouseY: number }) {
  const groupRef = useRef<THREE.Group>(null!)
  const { scene, animations } = useGLTF(ROBOT_URL) as any
  const { actions } = useAnimations(animations, groupRef)
  const gradientMap = useMemo(makeToonGradient, [])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!scene) return
    scene.traverse((child: THREE.Object3D) => {
      const mesh = child as THREE.Mesh
      if (!mesh.isMesh) return
      const src = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
      const srcColor: THREE.Color =
        (src as THREE.MeshStandardMaterial).color ?? new THREE.Color(0x888888)
      const hsl = { h: 0, s: 0, l: 0 }
      srcColor.getHSL(hsl)

      let color = new THREE.Color()
      let emissive = new THREE.Color(0x000000)
      let emissiveIntensity = 0

      const nm = child.name.toLowerCase()
      if (nm.includes('eye') || nm.includes('glow') || nm.includes('visor')) {
        // Glowing lime eyes
        color.setHex(0xc8dc44)
        emissive.setHex(0xc8dc44)
        emissiveIntensity = 8
      } else if (hsl.l > 0.65) {
        // Bright original parts → vivid gold with strong glow
        color.setHex(0xe4c679)
        emissive.setHex(0xc8a34d)
        emissiveIntensity = 1.2
      } else if (hsl.l > 0.3) {
        // Mid-tone parts → dark green-tinted armor
        color.setHex(0x2a3820)
        emissive.setHex(0x0a120a)
        emissiveIntensity = 0.3
      } else {
        // Dark parts → near-black with faint lime rim
        color.setHex(0x181e12)
        emissive.setHex(0x080e04)
        emissiveIntensity = 0.2
      }

      mesh.material = new THREE.MeshToonMaterial({
        color,
        emissive,
        emissiveIntensity,
        gradientMap,
      })
      mesh.castShadow = true
      mesh.receiveShadow = true
    })

    // Idle animation
    const idle =
      (actions as Record<string, THREE.AnimationAction>)['Idle'] ??
      Object.values(actions as Record<string, THREE.AnimationAction>)[0]
    idle?.reset().play()
    setReady(true)
  }, [scene, actions, gradientMap])

  // Mouse parallax on the character group
  useFrame(() => {
    if (!groupRef.current) return
    groupRef.current.rotation.y +=
      (mouseX * 0.45 - groupRef.current.rotation.y) * 0.045
    groupRef.current.rotation.x +=
      (-mouseY * 0.12 - groupRef.current.rotation.x) * 0.045
  })

  if (!ready) return null
  return (
    <group ref={groupRef} position={[0.4, -1.55, 0]} scale={1.45}>
      <primitive object={scene} />
    </group>
  )
}

// ── Glowing energy base rings ──────────────────────────────────────────────
function EnergyBase() {
  const outer = useRef<THREE.Mesh>(null!)
  const inner = useRef<THREE.Mesh>(null!)
  const t = useRef(0)

  useFrame((_, dt) => {
    t.current += dt
    if (outer.current) outer.current.rotation.z = t.current * 0.45
    if (inner.current) inner.current.rotation.z = -t.current * 0.9
  })

  return (
    <group position={[0.4, -1.5, 0]}>
      {/* Dark platform disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <cylinderGeometry args={[1.5, 1.5, 0.012, 64]} />
        <meshStandardMaterial color="#0e0e0e" metalness={0.95} roughness={0.15} />
      </mesh>

      {/* Outer lime ring */}
      <mesh ref={outer} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.3, 0.018, 8, 128]} />
        <meshStandardMaterial
          color="#c8dc44"
          emissive={new THREE.Color('#c8dc44')}
          emissiveIntensity={4}
          metalness={0}
        />
      </mesh>

      {/* Inner gold ring */}
      <mesh ref={inner} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.75, 0.01, 8, 128]} />
        <meshStandardMaterial
          color="#c8a34d"
          emissive={new THREE.Color('#c8a34d')}
          emissiveIntensity={3}
        />
      </mesh>

      {/* Energy beam rising from base */}
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.04, 0.35, 5, 16, 1, true]} />
        <meshBasicMaterial
          color="#c8dc44"
          transparent
          opacity={0.06}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}

// ── Miniature floating genesis pack ───────────────────────────────────────
function FloatingPack() {
  const ref = useRef<THREE.Group>(null!)
  const t = useRef(0)
  useFrame((_, dt) => {
    t.current += dt
    if (ref.current) {
      ref.current.position.y = 0.8 + Math.sin(t.current * 0.7) * 0.1
      ref.current.rotation.y += 0.006
    }
  })
  return (
    <group ref={ref} position={[-1.7, 0.8, -0.6]} scale={0.36}>
      <PackMesh scale={1} autoRotate={false} float={false} />
    </group>
  )
}

// ── Holographic stat HUD panel ─────────────────────────────────────────────
function HoloPanel() {
  const meshRef = useRef<THREE.Mesh>(null!)
  const t = useRef(0)

  const texture = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 240; c.height = 340
    const ctx = c.getContext('2d')!

    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, 340)
    bg.addColorStop(0, 'rgba(8,16,8,0.92)')
    bg.addColorStop(1, 'rgba(4,8,4,0.95)')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 240, 340)

    // Border
    ctx.strokeStyle = '#c8dc44'
    ctx.lineWidth = 1.5
    ctx.strokeRect(4, 4, 232, 332)

    // Corner marks
    const corners: [number, number][] = [[4,4],[236,4],[4,336],[236,336]]
    corners.forEach(([cx, cy]) => {
      ctx.fillStyle = '#c8dc44'
      ctx.fillRect(cx - 4, cy - 1, 10, 2)
      ctx.fillRect(cx - 1, cy - 4, 2, 10)
    })

    // Name block
    ctx.fillStyle = '#c8dc44'
    ctx.font = 'bold 11px "Space Grotesk", sans-serif'
    ctx.letterSpacing = '2px'
    ctx.fillText('GENESIS PRIME', 16, 34)
    ctx.font = '8px "Space Mono", monospace'
    ctx.fillStyle = '#888780'
    ctx.fillText('RONIN FACTION  ·  LVL 10', 16, 52)

    // Rarity stripe
    const stripe = ctx.createLinearGradient(12, 0, 228, 0)
    stripe.addColorStop(0, '#c8a34d')
    stripe.addColorStop(1, '#c8dc44')
    ctx.fillStyle = stripe
    ctx.fillRect(12, 60, 216, 2)

    // Art area (geometric placeholder)
    const art = ctx.createLinearGradient(16, 70, 224, 180)
    art.addColorStop(0, '#1a3a1a')
    art.addColorStop(1, '#0a0a0a')
    ctx.fillStyle = art
    ctx.fillRect(16, 70, 208, 112)
    ctx.strokeStyle = 'rgba(200,220,68,0.2)'
    ctx.lineWidth = 1
    for (let i = 0; i < 5; i++) {
      ctx.beginPath()
      ctx.moveTo(16 + i * 42, 70)
      ctx.lineTo(16 + i * 42 + 80, 182)
      ctx.stroke()
    }
    // Diamond glyph in center of art
    ctx.strokeStyle = 'rgba(200,220,68,0.5)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(120, 82); ctx.lineTo(148, 114)
    ctx.lineTo(120, 146); ctx.lineTo(92, 114)
    ctx.closePath(); ctx.stroke()

    // Stats
    const stats: [string, number, number][] = [
      ['ATK', 99, 150], ['SHLD', 85, 150], ['HP', 120, 150],
      ['SPD', 78, 150], ['MANA', 8, 10]
    ]
    stats.forEach(([k, v, max], i) => {
      const y = 206 + i * 22
      // Key
      ctx.font = '8px "Space Mono", monospace'
      ctx.fillStyle = '#888780'
      ctx.fillText(k, 16, y)
      // Bar bg
      ctx.fillStyle = 'rgba(255,255,255,0.06)'
      ctx.fillRect(52, y - 9, 130, 8)
      // Bar fill
      const fill = ctx.createLinearGradient(52, 0, 182, 0)
      fill.addColorStop(0, '#547038')
      fill.addColorStop(1, '#c8dc44')
      ctx.fillStyle = fill
      ctx.fillRect(52, y - 9, 130 * (v / max), 8)
      // Value
      ctx.font = 'bold 9px "Space Mono", monospace'
      ctx.fillStyle = '#c8dc44'
      ctx.fillText(String(v), 192, y)
    })

    // Bottom strip
    ctx.fillStyle = 'rgba(200,220,68,0.08)'
    ctx.fillRect(12, 318, 216, 14)
    ctx.font = '7px "Space Mono", monospace'
    ctx.fillStyle = '#c8dc44'
    ctx.letterSpacing = '2px'
    ctx.fillText('LEGENDARY  ·  SERIES I  ·  LIVE', 16, 328)

    return new THREE.CanvasTexture(c)
  }, [])

  useFrame((_, dt) => {
    t.current += dt
    if (meshRef.current) {
      meshRef.current.position.y = 0.5 + Math.sin(t.current * 0.55) * 0.06
      meshRef.current.rotation.y = -0.28 + Math.sin(t.current * 0.3) * 0.04
    }
  })

  return (
    <mesh ref={meshRef} position={[1.75, 0.5, 0.2]}>
      <planeGeometry args={[0.72, 1.02]} />
      <meshStandardMaterial
        map={texture}
        transparent
        alphaTest={0.01}
        emissive={new THREE.Color('#c8dc44')}
        emissiveMap={texture}
        emissiveIntensity={0.12}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}

// ── Orbiting cards (3 miniature cards around the floating pack) ────────────
function OrbitCards() {
  const groupRef = useRef<THREE.Group>(null!)
  const t = useRef(0)

  const cardTextures = useMemo(() => {
    const colors = ['#1a3a1a', '#2a1a0a', '#0a1a2a']
    const names = ['VOID', 'RONIN', 'APEX']
    return colors.map((col, i) => {
      const c = document.createElement('canvas')
      c.width = 64; c.height = 88
      const ctx = c.getContext('2d')!
      ctx.fillStyle = col
      ctx.fillRect(0, 0, 64, 88)
      ctx.strokeStyle = '#c8a34d'
      ctx.lineWidth = 1
      ctx.strokeRect(1, 1, 62, 86)
      ctx.font = 'bold 8px sans-serif'
      ctx.fillStyle = '#c8dc44'
      ctx.textAlign = 'center'
      ctx.fillText(names[i], 32, 48)
      return new THREE.CanvasTexture(c)
    })
  }, [])

  useFrame((_, dt) => {
    t.current += dt
    if (groupRef.current) groupRef.current.rotation.y += dt * 0.35
  })

  return (
    <group ref={groupRef} position={[-1.7, 0.8, -0.6]}>
      {cardTextures.map((tex, i) => {
        const angle = (i / cardTextures.length) * Math.PI * 2
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.55, 0, Math.sin(angle) * 0.55]}
            rotation={[0, -angle, 0]}
          >
            <planeGeometry args={[0.18, 0.25]} />
            <meshStandardMaterial
              map={tex}
              transparent
              emissive={new THREE.Color('#c8a34d')}
              emissiveMap={tex}
              emissiveIntensity={0.3}
              side={THREE.DoubleSide}
            />
          </mesh>
        )
      })}
    </group>
  )
}

// ── Camera slow drift with mouse ───────────────────────────────────────────
function CameraRig({ mouseX, mouseY }: { mouseX: number; mouseY: number }) {
  useFrame(({ camera }) => {
    camera.position.x += (mouseX * 0.4 - camera.position.x) * 0.025
    camera.position.y += (0.5 + mouseY * 0.15 - camera.position.y) * 0.025
    camera.lookAt(0.3, 0.2, 0)
  })
  return null
}

// ── Fallback geometry scene (shows if GLB fails) ───────────────────────────
function FallbackScene() {
  const ref = useRef<THREE.Group>(null!)
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.y += dt * 0.6 })
  return (
    <group ref={ref} position={[0.4, 0, 0]}>
      <mesh>
        <octahedronGeometry args={[0.9, 0]} />
        <meshToonMaterial color="#1a2a0a" emissive={new THREE.Color('#c8dc44')} emissiveIntensity={0.3} />
      </mesh>
    </group>
  )
}

// ── Main exported scene ────────────────────────────────────────────────────
export interface CharacterSceneProps {
  mouseX?: number
  mouseY?: number
}

export default function CharacterScene({ mouseX = 0, mouseY = 0 }: CharacterSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0.5, 4.8], fov: 42 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.2,
      }}
      shadows
      style={{ width: '100%', height: '100%' }}
    >
      {/* Lighting rig */}
      <ambientLight intensity={0.18} />
      <spotLight
        position={[4, 7, 4]}
        color="#ffd700"
        intensity={8}
        angle={0.38}
        penumbra={0.7}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      {/* Cool fill left */}
      <pointLight position={[-3, 2, 1]} color="#c8e0ff" intensity={2.5} />
      {/* Lime front fill */}
      <pointLight position={[0, 1.5, 3.5]} color="#c8dc44" intensity={3.5} />
      {/* Gold accent */}
      <pointLight position={[2, -1, 1]} color="#c8a34d" intensity={2.0} />
      {/* Lime rim from behind — creates silhouette glow */}
      <pointLight position={[0, 3, -2.5]} color="#c8dc44" intensity={4.0} />
      {/* Under glow */}
      <pointLight position={[0.4, -1.2, 0.5]} color="#c8dc44" intensity={2.5} />

      <CameraRig mouseX={mouseX} mouseY={mouseY} />

      {/* Character with anime outline */}
      <Selection>
        <EffectComposer multisampling={8} autoClear={false}>
          <Outline
            blur
            edgeStrength={5}
            visibleEdgeColor={0x000000}
            hiddenEdgeColor={0x000000}
          />
          <Bloom luminanceThreshold={0.08} intensity={2.8} mipmapBlur />
        </EffectComposer>

        <Select enabled>
          <SceneErrorBoundary fallback={<FallbackScene />}>
            <Suspense fallback={<FallbackScene />}>
              <Character mouseX={mouseX} mouseY={mouseY} />
            </Suspense>
          </SceneErrorBoundary>
        </Select>
      </Selection>

      {/* Scene elements */}
      <EnergyBase />
      <FloatingPack />
      <HoloPanel />
      <OrbitCards />

      {/* Lime particle field */}
      <Sparkles
        count={100}
        scale={[8, 5, 4]}
        size={1.4}
        speed={0.25}
        color="#c8dc44"
        opacity={0.55}
      />
      {/* Gold sparkles layer */}
      <Sparkles
        count={50}
        scale={[5, 3.5, 3]}
        size={0.9}
        speed={0.18}
        color="#c8a34d"
        opacity={0.35}
      />

      {/* Ground fog plane */}
      <mesh position={[0, -1.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshBasicMaterial
          color="#c8dc44"
          transparent
          opacity={0.018}
          depthWrite={false}
        />
      </mesh>

      {/* Background aura glow behind the character */}
      <mesh position={[0.4, 0.3, -1.2]}>
        <planeGeometry args={[3.5, 5]} />
        <meshBasicMaterial
          color="#c8dc44"
          transparent
          opacity={0.04}
          depthWrite={false}
        />
      </mesh>

      {/* Secondary warm aura */}
      <mesh position={[0.4, 0.5, -1.5]}>
        <circleGeometry args={[2, 32]} />
        <meshBasicMaterial
          color="#c8a34d"
          transparent
          opacity={0.05}
          depthWrite={false}
        />
      </mesh>
    </Canvas>
  )
}
