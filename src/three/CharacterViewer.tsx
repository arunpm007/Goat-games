import {
  useRef, useEffect, useMemo, useState, useCallback,
  Component, type ReactNode, Suspense,
} from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF, ContactShadows, Environment } from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration, Noise } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'
// @ts-ignore: side-effect CSS import without type declarations
import './CharacterViewer.css'

// ─────────────────────────────────────────────────────────────────────────────
const HAS_GLB  = true
const PACK_GLB = '/models/genesis-pack.glb'

// ─── Pack dimensions (world units) ────────────────────────────────────────
const W = 1.8, H = 2.9, D = 0.56
const hw = W / 2, hh = H / 2, hd = D / 2
// Cinematic scale-down so pack matches the painted environment's perspective.
const PACK_SCALE_FACTOR = 0.75
// ── ContainmentAnchor: pack world anchor derived from camera + FOV math.
// Camera at (0,-1.40,8.00) looking at (0,-0.05,0), FOV 40°, aspect 1.78.
// Pack at world (2.15, 0.50, -1.60) projects to canvas (67%, 46%), with
// pack bottom ~35 canvas-px above the painted platform top.
const PACK_BASE_X =  2.05
const PACK_BASE_Y =  0.52
const PACK_BASE_Z = -1.60
// Magnetic stabilization — heavily damped, locked-in-place feel.
const PACK_BOB_AMP =  0.010

// ─── Full 3-axis trackball rotation state ────────────────────────────────
interface RotState {
  yaw:    number    // current Y rotation
  pitch:  number    // current X rotation
  tYaw:   number    // target Y rotation
  tPitch: number    // target X rotation
  vYaw:   number    // inertia on Y
  vPitch: number    // inertia on X
  autoT:  number    // time accumulator for Z wobble
  dragging: boolean
  hovering: boolean
}

function applyRotation(
  rotState: React.RefObject<RotState>,
  groupRef: React.RefObject<THREE.Group>,
  dt: number,
) {
  const rs = rotState.current
  if (!rs || !groupRef.current) return

  rs.autoT += dt

  if (rs.dragging) {
    // Immediate snap to target while dragging
    rs.yaw   = rs.tYaw
    rs.pitch = rs.tPitch
  } else {
    // Heavy suspended object — slow decay, gentle spring. Reads as a massive
    // magnetically-held artifact, not a lightweight product viewer model.

    // Fling inertia — yaw retains energy longer, pitch returns faster
    rs.vYaw   *= 0.97
    rs.vPitch *= 0.95
    rs.tYaw   += rs.vYaw
    rs.tPitch += rs.vPitch

    // Very gentle pitch return to zero when idle
    rs.tPitch += (0 - rs.tPitch) * 0.005

    // Hard-clamp pitch to ±76° so model never flips over
    rs.tPitch = Math.max(-Math.PI * 0.42, Math.min(Math.PI * 0.42, rs.tPitch))

    // Heavy spring interpolation — slow follow toward target
    rs.yaw   += (rs.tYaw   - rs.yaw)   * 0.04
    rs.pitch += (rs.tPitch - rs.pitch) * 0.04
  }

  groupRef.current.rotation.y = rs.yaw
  groupRef.current.rotation.x = rs.pitch
  // Subtle cosmic Z drift — very slow, barely perceptible
  groupRef.current.rotation.z = Math.sin(rs.autoT * 0.28) * 0.022
}

// ─── Canvas texture: front face label ─────────────────────────────────────
function makeFrontLabel(): THREE.CanvasTexture {
  const PW = 512, PH = 832
  const cv = document.createElement('canvas')
  cv.width = PW; cv.height = PH
  const c = cv.getContext('2d')!
  c.clearRect(0, 0, PW, PH)

  c.font = 'bold 50px Arial, sans-serif'
  c.fillStyle = 'rgba(255,255,255,0.93)'
  c.textAlign = 'center'
  c.fillText('GENESIS PACK', PW / 2, 62)

  c.strokeStyle = '#c8a34d'; c.lineWidth = 1.5
  c.beginPath(); c.moveTo(70, 78); c.lineTo(PW - 70, 78); c.stroke()

  c.font = '26px Arial, sans-serif'
  c.fillStyle = '#c8a34d'
  c.fillText('SERIES I', PW / 2, 106)

  c.fillStyle = '#c8a34d'
  c.save(); c.translate(PW / 2, 136); c.rotate(Math.PI / 4); c.fillRect(-5, -5, 10, 10); c.restore()

  c.font = 'bold 80px Arial, sans-serif'
  c.fillStyle = '#FF6600'
  c.fillText('ASOSA', PW / 2, PH - 44)

  c.strokeStyle = '#c8a34d'; c.lineWidth = 1
  c.beginPath(); c.moveTo(96, PH - 82); c.lineTo(PW - 96, PH - 82); c.stroke()

  c.font = '19px Arial, sans-serif'
  c.fillStyle = 'rgba(140,140,140,0.75)'
  c.fillText('ETTAVERSE ECOSYSTEM', PW / 2, PH - 20)

  return new THREE.CanvasTexture(cv)
}

// ─── Canvas texture: back face label ──────────────────────────────────────
function makeBackLabel(): THREE.CanvasTexture {
  const PW = 512, PH = 832
  const cv = document.createElement('canvas')
  cv.width = PW; cv.height = PH
  const c = cv.getContext('2d')!
  c.clearRect(0, 0, PW, PH)

  c.font = 'bold 30px monospace'
  c.fillStyle = '#c8a34d'
  c.textAlign = 'center'
  c.fillText('⚠  CLASSIFIED  ⚠', PW / 2, 70)

  c.strokeStyle = '#c8a34d'; c.lineWidth = 1
  c.beginPath(); c.moveTo(60, 86); c.lineTo(PW - 60, 86); c.stroke()

  c.font = '22px monospace'
  c.fillStyle = 'rgba(180,180,180,0.55)'
  c.fillText('GENETIC SAMPLE', PW / 2, 188)
  c.fillText('CONTAINMENT UNIT', PW / 2, 218)

  c.strokeStyle = 'rgba(90,90,90,0.55)'; c.lineWidth = 1
  c.strokeRect(70, 256, PW - 140, 112)
  c.font = '18px monospace'
  c.fillStyle = 'rgba(100,100,100,0.65)'
  c.fillText('ASOSA-GEN-001', PW / 2, 306)
  c.fillText('CLASS: BIO-ALPHA', PW / 2, 342)

  c.font = 'bold 78px Arial, sans-serif'
  c.fillStyle = '#FF6600'
  c.fillText('ASOSA', PW / 2, PH - 44)

  return new THREE.CanvasTexture(cv)
}

// ─── Error boundary ───────────────────────────────────────────────────────
class SafeBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { err: boolean }
> {
  state = { err: false }
  static getDerivedStateFromError() { return { err: true } }
  render() { return this.state.err ? this.props.fallback : this.props.children }
}


// ─── GLB-based pack (active when HAS_GLB = true) ──────────────────────────
if (HAS_GLB) useGLTF.preload(PACK_GLB)

function GlbPackModel({ rotState }: { rotState: React.RefObject<RotState> }) {
  const groupRef       = useRef<THREE.Group>(null!)
  const innerRef       = useRef<THREE.Group>(null!)
  const reactorLightRef = useRef<THREE.PointLight>(null!)
  const tRef           = useRef(0)
  const { scene }      = useGLTF(PACK_GLB) as any

  useEffect(() => {
    if (!innerRef.current) return

    innerRef.current.scale.set(1, 1, 1)
    innerRef.current.position.set(0, 0, 0)

    const box = new THREE.Box3().setFromObject(innerRef.current)
    if (box.isEmpty()) return

    const size   = new THREE.Vector3()
    const centre = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(centre)

    const maxDim = Math.max(size.x, size.y, size.z)
    const scale  = (H * PACK_SCALE_FACTOR) / maxDim

    innerRef.current.scale.setScalar(scale)
    innerRef.current.position.set(
      -centre.x * scale,
      -centre.y * scale,
      -centre.z * scale,
    )

    // ── Enhance materials so reactor vials glow + metal reads cinematic ──
    scene.traverse((obj: THREE.Object3D) => {
      const mesh = obj as THREE.Mesh
      if (!mesh.isMesh) return
      const m = mesh.material as THREE.MeshStandardMaterial
      if (!m || !m.color) return

      const hsl = { h: 0, s: 0, l: 0 }
      m.color.getHSL(hsl)

      // Require both green hue AND meaningful saturation — avoids touching
      // brushed metal which can read as green-grey in HSL but is desaturated.
      if (hsl.h > 0.22 && hsl.h < 0.42 && hsl.s > 0.30) {
        // Green / yellow-green material — the reactor vials. Boost emissive.
        if (!m.emissive) m.emissive = new THREE.Color()
        m.emissive.copy(m.color)
        m.emissiveIntensity = 2.8
        m.roughness = Math.max(m.roughness ?? 0.5, 0.18)
        m.toneMapped = true
        if ('transmission' in m) (m as any).transmission = 0.40
      } else if (hsl.l < 0.22) {
        // Dark metal — push metallic feel
        m.metalness = Math.min((m.metalness ?? 0.5) + 0.18, 0.96)
        m.roughness = Math.max(m.roughness ?? 0.5, 0.32)
      }
      m.needsUpdate = true
    })
  }, [scene])

  useFrame((_, dt) => {
    tRef.current += dt
    applyRotation(rotState, groupRef, dt)
    // Magnetic-stabilized hover — pack bottom sits just above painted platform.
    if (groupRef.current) {
      groupRef.current.position.x = PACK_BASE_X
      groupRef.current.position.y = PACK_BASE_Y + Math.sin(tRef.current * 0.55) * PACK_BOB_AMP
      groupRef.current.position.z = PACK_BASE_Z
    }
    // Reactor pulse — slow breathing
    if (reactorLightRef.current) {
      const breath = 0.72 + Math.sin(tRef.current * 1.05) * 0.28
      reactorLightRef.current.intensity = 3.2 * breath
    }
  })

  return (
    <group ref={groupRef}>
      <group ref={innerRef}>
        <primitive object={scene} />
      </group>
      {/* Internal reactor light — strong green glow from within pack */}
      <pointLight
        ref={reactorLightRef}
        position={[0, 0, 0]}
        color="#3aff66"
        intensity={4.6}
        distance={3.4}
        decay={1.4}
      />
    </group>
  )
}

// ─── Genesis Pack procedural mesh (GLB fallback) ──────────────────────────
const CORNERS = [
  { px: -hw, py:  hh, sx:  1, sy: -1 },
  { px:  hw, py:  hh, sx: -1, sy: -1 },
  { px: -hw, py: -hh, sx:  1, sy:  1 },
  { px:  hw, py: -hh, sx: -1, sy:  1 },
] as const

function GenesisPackMesh({ rotState }: { rotState: React.RefObject<RotState> }) {
  const groupRef     = useRef<THREE.Group>(null!)
  const bubblePosRef = useRef<THREE.BufferAttribute>(null!)
  const vialLightRef = useRef<THREE.PointLight>(null!)
  const t = useRef(0)

  const frontTex = useMemo(() => makeFrontLabel(), [])
  const backTex  = useMemo(() => makeBackLabel(), [])

  const bubblePos = useMemo(() => {
    const a = new Float32Array(24 * 3)
    for (let i = 0; i < 24; i++) {
      a[i*3]   = (Math.random() - 0.5) * 0.13
      a[i*3+1] = (Math.random() - 0.5) * 0.88
      a[i*3+2] = 0
    }
    return a
  }, [])

  const bubbleSpeeds = useMemo(
    () => Array.from({ length: 24 }, () => 0.14 + Math.random() * 0.28),
    [],
  )

  const goldMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: new THREE.Color('#8c6520'),
    metalness: 0.92, roughness: 0.14,
    emissive: new THREE.Color('#c8a34d'), emissiveIntensity: 0.55,
  }), [])

  const bodyMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: new THREE.Color('#0d0d12'),
    metalness: 0.88, roughness: 0.15,
    emissive: new THREE.Color('#1a1a2a'), emissiveIntensity: 0.40,
  }), [])

  const vialMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: new THREE.Color('#00cc44'),
    emissive: new THREE.Color('#00ff44'), emissiveIntensity: 1.8,
    transparent: true, opacity: 0.72,
    roughness: 0.06, side: THREE.DoubleSide,
  }), [])

  const vialCoreMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: new THREE.Color('#00ff66'), transparent: true, opacity: 0.18,
  }), [])

  const orangeMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FF6600'),
    emissive: new THREE.Color('#FF6600'), emissiveIntensity: 4.5,
    roughness: 0.3,
  }), [])

  const frontMat = useMemo(() => new THREE.MeshBasicMaterial({
    map: frontTex, transparent: true, depthWrite: false,
  }), [frontTex])

  const backMat = useMemo(() => new THREE.MeshBasicMaterial({
    map: backTex, transparent: true, depthWrite: false,
  }), [backTex])

  const sideGoldMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: new THREE.Color('#c8a34d'), metalness: 0.9, roughness: 0.12,
    emissive: new THREE.Color('#c8a34d'), emissiveIntensity: 0.3,
  }), [])

  useEffect(() => () => {
    [goldMat, bodyMat, vialMat, vialCoreMat, orangeMat, frontMat, backMat, sideGoldMat]
      .forEach(m => m.dispose())
    frontTex.dispose(); backTex.dispose()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, dt) => {
    t.current += dt
    applyRotation(rotState, groupRef, dt)

    // Magnetic-stabilized hover — pack bottom sits just above painted platform.
    if (groupRef.current) {
      groupRef.current.position.x = PACK_BASE_X
      groupRef.current.position.y = PACK_BASE_Y + Math.sin(t.current * 0.55) * PACK_BOB_AMP
      groupRef.current.position.z = PACK_BASE_Z
    }

    // Animate bubbles
    const bp = bubblePosRef.current
    if (bp) {
      for (let i = 0; i < 24; i++) {
        let y = bp.getY(i) + bubbleSpeeds[i] * dt
        if (y > 0.88) y = -0.88
        bp.setY(i, y)
      }
      bp.needsUpdate = true
    }

    // Pulse vial glow
    if (vialLightRef.current) {
      vialLightRef.current.intensity = 5 + Math.sin(t.current * 2.2) * 2
    }
  })

  const cs = 0.20, ct = 0.042

  return (
    <group ref={groupRef} scale={PACK_SCALE_FACTOR}>

      {/* Pack body */}
      <mesh material={bodyMat} castShadow>
        <boxGeometry args={[W, H, D]} />
      </mesh>

      {/* Front / back labels */}
      <mesh position={[0, 0, hd + 0.002]} material={frontMat}>
        <planeGeometry args={[W * 0.84, H * 0.88]} />
      </mesh>
      <mesh position={[0, 0, -(hd + 0.002)]} rotation={[0, Math.PI, 0]} material={backMat}>
        <planeGeometry args={[W * 0.84, H * 0.88]} />
      </mesh>

      {/* Gold corner brackets */}
      {CORNERS.map(({ px, py, sx, sy }, i) => (
        <group key={i} position={[px, py, 0]}>
          <mesh material={goldMat} position={[sx * cs / 2, 0, 0]}>
            <boxGeometry args={[cs, ct, D + 0.07]} />
          </mesh>
          <mesh material={goldMat} position={[0, sy * cs / 2, 0]}>
            <boxGeometry args={[ct, cs, D + 0.07]} />
          </mesh>
        </group>
      ))}

      {/* Gold top/bottom edge strips */}
      <mesh material={goldMat} position={[0, hh + ct * 0.55, 0]}>
        <boxGeometry args={[W + 0.04, ct, D + 0.07]} />
      </mesh>
      <mesh material={goldMat} position={[0, -(hh + ct * 0.55), 0]}>
        <boxGeometry args={[W + 0.04, ct, D + 0.07]} />
      </mesh>

      {/* Orange accent strips */}
      <mesh material={orangeMat} position={[-(hw - 0.07), 0, hd + 0.007]}>
        <boxGeometry args={[0.028, H * 0.73, 0.014]} />
      </mesh>
      <mesh material={orangeMat} position={[hw - 0.07, 0, hd + 0.007]}>
        <boxGeometry args={[0.028, H * 0.73, 0.014]} />
      </mesh>
      <mesh material={orangeMat} position={[0, 0.28, hd + 0.006]}>
        <boxGeometry args={[W * 0.54, 0.016, 0.01]} />
      </mesh>
      <mesh material={orangeMat} position={[0, -0.28, hd + 0.006]}>
        <boxGeometry args={[W * 0.54, 0.016, 0.01]} />
      </mesh>

      {/* Central green vial */}
      <group position={[0, 0, hd + 0.018]}>
        <mesh material={goldMat} position={[0, 0.51, 0]}>
          <cylinderGeometry args={[0.10, 0.085, 0.06, 16]} />
        </mesh>
        <mesh material={goldMat} position={[0, -0.51, 0]}>
          <cylinderGeometry args={[0.085, 0.10, 0.06, 16]} />
        </mesh>
        <mesh material={vialMat}>
          <cylinderGeometry args={[0.085, 0.085, 0.98, 24, 1, true]} />
        </mesh>
        <mesh material={vialCoreMat}>
          <cylinderGeometry args={[0.057, 0.057, 0.92, 16]} />
        </mesh>
        <points>
          <bufferGeometry>
            <bufferAttribute
              ref={bubblePosRef}
              attach="attributes-position"
              args={[bubblePos, 3]}
            />
          </bufferGeometry>
          <pointsMaterial color="#88ffaa" size={0.022} transparent opacity={0.82} sizeAttenuation />
        </points>
        <pointLight ref={vialLightRef} color="#00ff44" intensity={5} distance={3} />
      </group>

      {/* Lock badge */}
      <group position={[hw + 0.005, 0.55, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh material={goldMat}>
          <boxGeometry args={[0.18, 0.18, 0.01]} />
        </mesh>
        <mesh material={sideGoldMat} position={[0, 0.1, 0.015]}>
          <torusGeometry args={[0.042, 0.011, 8, 14, Math.PI]} />
        </mesh>
        <mesh material={sideGoldMat} position={[0, 0, 0.016]}>
          <boxGeometry args={[0.08, 0.07, 0.018]} />
        </mesh>
      </group>
    </group>
  )
}

// ─── Floating dust — subtle live atmosphere around the pack ──────────────
function FloatingDust() {
  const pointsRef = useRef<THREE.Points>(null!)
  const N = 70

  const { posArr, speeds } = useMemo(() => {
    const posArr = new Float32Array(N * 3)
    const speeds = new Float32Array(N * 2)
    for (let i = 0; i < N; i++) {
      // Spread around the pack — radius 0.6 to 2.4
      const angle = Math.random() * Math.PI * 2
      const r = 0.6 + Math.random() * 1.8
      posArr[i*3]   = Math.cos(angle) * r
      posArr[i*3+1] = -1.2 + Math.random() * 3.0  // span pack height range
      posArr[i*3+2] = Math.sin(angle) * r * 0.7   // shallow z to avoid clipping bg
      speeds[i*2]   = (Math.random() - 0.4) * 0.04   // mostly drift upward
      speeds[i*2+1] = (Math.random() - 0.5) * 0.02   // slight horizontal jitter
    }
    return { posArr, speeds }
  }, [])

  useFrame((_, dt) => {
    const pts = pointsRef.current
    if (!pts) return
    const pos = pts.geometry.attributes.position as THREE.BufferAttribute
    const arr = pos.array as Float32Array
    for (let i = 0; i < N; i++) {
      arr[i*3+1] += speeds[i*2] * dt
      arr[i*3]   += speeds[i*2+1] * dt * 0.5
      if (arr[i*3+1] > 2.0) {
        const angle = Math.random() * Math.PI * 2
        const r = 0.6 + Math.random() * 1.8
        arr[i*3]   = Math.cos(angle) * r
        arr[i*3+1] = -1.2
        arr[i*3+2] = Math.sin(angle) * r * 0.7
      }
    }
    pos.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[posArr, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#9cb0a4"
        size={0.022}
        transparent
        opacity={0.32}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}

// ─── Ground haze — wide drifting fog layer at platform level ─────────────
// Spreads beyond the pack area, drifts horizontally + slightly upward.
// Creates an atmospheric layer between the bg image and the foreground pack,
// reinforcing depth without using flashy VFX.
function GroundHaze() {
  const pointsRef = useRef<THREE.Points>(null!)
  const N = 60

  const { posArr, vels } = useMemo(() => {
    const posArr = new Float32Array(N * 3)
    const vels = new Float32Array(N * 2)
    for (let i = 0; i < N; i++) {
      posArr[i*3]   = PACK_BASE_X + (Math.random() - 0.5) * 7.5
      posArr[i*3+1] = -1.6 + Math.random() * 0.85
      posArr[i*3+2] = PACK_BASE_Z + (Math.random() - 0.3) * 3.5
      vels[i*2]     = (Math.random() - 0.5) * 0.06   // x drift
      vels[i*2+1]   = (Math.random() * 0.4 + 0.08) * 0.05  // slow rise
    }
    return { posArr, vels }
  }, [])

  useFrame((_, dt) => {
    const pts = pointsRef.current
    if (!pts) return
    const pos = pts.geometry.attributes.position as THREE.BufferAttribute
    const arr = pos.array as Float32Array
    for (let i = 0; i < N; i++) {
      arr[i*3]   += vels[i*2] * dt
      arr[i*3+1] += vels[i*2+1] * dt
      if (arr[i*3+1] > -0.5) {
        // Respawn at floor with new lateral position
        arr[i*3]   = PACK_BASE_X + (Math.random() - 0.5) * 7.5
        arr[i*3+1] = -1.6
        arr[i*3+2] = PACK_BASE_Z + (Math.random() - 0.3) * 3.5
      }
    }
    pos.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[posArr, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#8aa094"
        size={0.05}
        transparent
        opacity={0.18}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}

// ─── Hero spotlight with subtle life — slow pulse + micro-flicker ────────
// Sells "light interacting with air" rather than a static fixture.
function HeroSpotlight() {
  const spotRef = useRef<THREE.SpotLight>(null!)
  const t = useRef(0)
  useFrame((_, dt) => {
    t.current += dt
    if (spotRef.current) {
      // Slow breathing pulse + occasional micro-flicker
      const slow  = Math.sin(t.current * 0.42) * 0.36
      const micro = Math.sin(t.current * 7.1) * 0.08
      spotRef.current.intensity = 6.6 + slow + micro
    }
  })
  return (
    <spotLight
      ref={spotRef}
      position={[PACK_BASE_X, 4.0, PACK_BASE_Z + 0.4]}
      intensity={6.6}
      angle={0.42}
      penumbra={0.6}
      color="#e6efe6"
      castShadow
      distance={8}
      decay={1.4}
      shadow-mapSize-width={1024}
      shadow-mapSize-height={1024}
    />
  )
}

// ─── Pack base fog — concentrated haze around the pack's lower 20% ───────
// Softens the bottom of the pack, blending it into the atmosphere so it
// doesn't read as a hard-edged composited object.
function PackBaseFog() {
  const pointsRef = useRef<THREE.Points>(null!)
  const N = 40

  const { posArr, vels } = useMemo(() => {
    const posArr = new Float32Array(N * 3)
    const vels = new Float32Array(N * 2)
    for (let i = 0; i < N; i++) {
      const angle = Math.random() * Math.PI * 2
      const r = 0.35 + Math.random() * 0.55
      posArr[i*3]   = Math.cos(angle) * r
      // Pack lower 20% — pack center 0.50, half-height 1.088 → bottom -0.59
      // Lower 20% spans world Y -0.59 to -0.156. Use -0.65 to -0.16.
      posArr[i*3+1] = -0.65 + Math.random() * 0.50
      posArr[i*3+2] = Math.sin(angle) * r * 0.6
      vels[i*2]     = (Math.random() - 0.5) * 0.05  // slow x drift
      vels[i*2+1]   = 0.025 + Math.random() * 0.03  // gentle rise
    }
    return { posArr, vels }
  }, [])

  useFrame((_, dt) => {
    const pts = pointsRef.current
    if (!pts) return
    const pos = pts.geometry.attributes.position as THREE.BufferAttribute
    const arr = pos.array as Float32Array
    for (let i = 0; i < N; i++) {
      arr[i*3]   += vels[i*2] * dt
      arr[i*3+1] += vels[i*2+1] * dt
      if (arr[i*3+1] > -0.10) {
        const angle = Math.random() * Math.PI * 2
        const r = 0.35 + Math.random() * 0.55
        arr[i*3]   = Math.cos(angle) * r
        arr[i*3+1] = -0.65
        arr[i*3+2] = Math.sin(angle) * r * 0.6
      }
    }
    pos.needsUpdate = true
  })

  return (
    <group position={[PACK_BASE_X, 0, PACK_BASE_Z]}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[posArr, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#9aa89e"
          size={0.060}
          transparent
          opacity={0.26}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  )
}

// ─── Containment haze — subtle rising particles between platform & pack ──
// No visible orbit rings or neon glow. Just dim drifting motes that imply
// the platform is actively containing the artifact, plus a faint floor wash
// from the bounce point light. The field is felt, not seen.
function MagneticField() {
  const particlesRef = useRef<THREE.Points>(null!)
  const N = 18

  const { posArr, speeds } = useMemo(() => {
    const posArr = new Float32Array(N * 3)
    const speeds = new Float32Array(N)
    for (let i = 0; i < N; i++) {
      const angle = Math.random() * Math.PI * 2
      const r = 0.30 + Math.random() * 0.40
      posArr[i*3]   = Math.cos(angle) * r
      posArr[i*3+1] = -1.42 + Math.random() * 0.95   // start near platform
      posArr[i*3+2] = Math.sin(angle) * r
      speeds[i]     = 0.08 + Math.random() * 0.10
    }
    return { posArr, speeds }
  }, [])

  useFrame((_, dt) => {
    const pts = particlesRef.current
    if (!pts) return
    const pos = pts.geometry.attributes.position as THREE.BufferAttribute
    const arr = pos.array as Float32Array
    for (let i = 0; i < N; i++) {
      arr[i*3+1] += speeds[i] * dt
      if (arr[i*3+1] > -0.46) {
        const angle = Math.random() * Math.PI * 2
        const r = 0.30 + Math.random() * 0.40
        arr[i*3]   = Math.cos(angle) * r
        arr[i*3+1] = -1.42
        arr[i*3+2] = Math.sin(angle) * r
      }
    }
    pos.needsUpdate = true
  })

  return (
    <group position={[PACK_BASE_X, 0, PACK_BASE_Z]}>
      {/* Rising motes — barely perceptible activity between platform & pack */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[posArr, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#88b69a"
          size={0.018}
          transparent
          opacity={0.34}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  )
}

// ─── Pack breathing glow — slow pulsing point light at pack centre ───────
function PackBreathingGlow() {
  const lightRef = useRef<THREE.PointLight>(null!)
  const t = useRef(0)
  useFrame((_, dt) => {
    t.current += dt
    if (lightRef.current) {
      // ~5s breath cycle. Contained — won't reach the walls.
      const breath = 0.65 + Math.sin(t.current * 1.25) * 0.35
      lightRef.current.intensity = 1.4 * breath
    }
  })
  return (
    <pointLight
      ref={lightRef}
      position={[0, 0, 0.5]}
      color="#00ee55"
      intensity={1.4}
      distance={2.6}
    />
  )
}

function CinematicCamera() {
  const { camera } = useThree()
  const scrollRef  = useRef(0)
  const mouseRef   = useRef({ x: 0, y: 0 })  // normalized -1..1

  useEffect(() => {
    const onScroll = () => {
      scrollRef.current = Math.min(window.scrollY / 520, 1)
    }
    const onMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth)  * 2 - 1
      mouseRef.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('scroll',    onScroll, { passive: true })
    window.addEventListener('mousemove', onMove,   { passive: true })
    return () => {
      window.removeEventListener('scroll',    onScroll)
      window.removeEventListener('mousemove', onMove)
    }
  }, [])

  const tRef = useRef(0)

  useFrame((_, dt) => {
    tRef.current += dt
    const m   = mouseRef.current
    const cam = camera as THREE.PerspectiveCamera
    const tt  = tRef.current

    // World stays stable. Camera only breathes + rumbles + subtle mouse drift.
    // Scroll is intentionally NOT driving the camera so the bg image (CSS) and
    // 3D pack maintain a fixed spatial relationship on the page.
    const breathY = Math.sin(tt * 1.05) * 0.030
    const breathZ = Math.cos(tt * 0.82) * 0.020
    const rumbleY = Math.sin(tt * 7.3) * 0.005 + Math.sin(tt * 2.9 + 0.7) * 0.003
    const rumbleX = Math.sin(tt * 5.7 + 1.2) * 0.003

    const targetX =  m.x * 0.10 + rumbleX
    const targetY = -1.30 + m.y * 0.05 + rumbleY + breathY
    const targetZ =  8.00 + breathZ

    cam.position.x += (targetX - cam.position.x) * 0.04
    cam.position.y += (targetY - cam.position.y) * 0.04
    cam.position.z += (targetZ - cam.position.z) * 0.04

    // LookAt also gets a tiny mouse drift so the camera "rotates" with mouse,
    // not just translates. Bg image parallax in Hero.tsx is calibrated to
    // shift bg by the same canvas-pixel rate (~8px per unit mouse).
    cam.lookAt(
      m.x * 0.05,
      -0.05 + m.y * -0.02,
      0,
    )
  })

  return null
}

// ─── Minimal IBL setup — run once, no useFrame ────────────────────────────
// Sets scene.environmentIntensity to a dim value so metallic materials
// reflect something other than pure black without flooding the scene.
function EnvSetup() {
  const { scene } = useThree()
  useEffect(() => { scene.environmentIntensity = 0.18 }, [scene])
  return null
}

// ─── R3F Scene ─────────────────────────────────────────────────────────────
// Hybrid composition: vault-bg.png renders behind the canvas as the
// environment. Only the pack is real-time 3D — it sits above the painted
// platform with a subtle floating bob, lit to match the bg image's lighting.
function Scene({ rotState }: { rotState: React.RefObject<RotState> }) {
  return (
    <>
      {/* Atmospheric fog — pack lower edges wash into haze, distant elements
          fade into darkness. Bg image is CSS so it isn't affected. */}
      <fogExp2 attach="fog" args={['#0a0e0c', 0.045]} />

      {/* Environment IBL — gives the pack's metallic surfaces something to reflect */}
      <Environment preset="warehouse" background={false} />
      <EnvSetup />

      {/* Moderate ambient — pack reads against the dark bg without washing out */}
      <ambientLight intensity={0.18} />

      {/* HERO SPOTLIGHT — wrapped so its intensity has subtle life */}
      <HeroSpotlight />

      {/* Cool industrial fill — from upper left to match bg lighting */}
      <directionalLight
        position={[-4, 5.5, 3.5]}
        color="#9fb4c4"
        intensity={0.95}
      />

      {/* Warm rim from upper-right — separates pack silhouette from dark bg */}
      <directionalLight
        position={[4, 3.5, -3]}
        color="#c8a880"
        intensity={0.60}
      />

      {/* Green reactor bounce — indirect uplighting onto pack underside */}
      <pointLight
        position={[PACK_BASE_X, -1.05, PACK_BASE_Z + 0.2]}
        color="#00cc4a"
        intensity={2.6}
        distance={3.0}
      />
      {/* Secondary fill at platform level — softer wider wash */}
      <pointLight
        position={[PACK_BASE_X, -1.50, PACK_BASE_Z]}
        color="#1ad95a"
        intensity={1.0}
        distance={4.4}
      />

      {/* ── Pack ── */}
      {HAS_GLB ? (
        <SafeBoundary fallback={<GenesisPackMesh rotState={rotState} />}>
          <Suspense fallback={<GenesisPackMesh rotState={rotState} />}>
            <GlbPackModel rotState={rotState} />
          </Suspense>
        </SafeBoundary>
      ) : (
        <GenesisPackMesh rotState={rotState} />
      )}

      {/* Slow breathing emissive glow at pack centre */}
      <PackBreathingGlow />

      {/* Wide ground haze — drifting atmospheric layer at platform level */}
      <GroundHaze />

      {/* Subtle containment haze — rising motes between platform & pack */}
      <MagneticField />

      {/* Concentrated fog at pack base — softens pack-environment boundary */}
      <PackBaseFog />

      {/* Floating dust — subtle live atmosphere around the pack */}
      <FloatingDust />

      {/* Cinematic scroll + mouse parallax camera */}
      <CinematicCamera />

      {/* Soft drop shadow on platform — tight + dark since pack hovers close */}
      <ContactShadows
        position={[PACK_BASE_X, -1.38, PACK_BASE_Z]}
        opacity={0.74}
        scale={3.8}
        blur={3.6}
        far={3.2}
        color="#000000"
      />

      <EffectComposer>
        {/* DepthOfField intentionally omitted — combined with the shadow-casting
            spotLight + drei ContactShadows, DOF caused persistent WebGL
            glBlitFramebuffer GL_INVALID_OPERATION warnings (depth/stencil
            read+write conflict). Atmospheric softness comes from fogExp2 +
            PackBaseFog + GroundHaze + Bloom — sufficient cinematic depth. */}

        {/* Bloom — vials only */}
        <Bloom luminanceThreshold={0.78} intensity={0.55} mipmapBlur radius={0.30} />
        {/* Very subtle chromatic aberration */}
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={[0.0003, 0.0003] as unknown as THREE.Vector2}
          radialModulation={false}
          modulationOffset={0}
        />
        {/* Film grain */}
        <Noise premultiply blendFunction={BlendFunction.ADD} opacity={0.024} />
      </EffectComposer>
    </>
  )
}

// ─── Exported component ────────────────────────────────────────────────────
interface CharacterViewerProps {
  cameraPosition?: [number, number, number]
  cameraFov?: number
}

export default function CharacterViewer({
  cameraPosition = [1.0, 0.1, 7.5],
  cameraFov = 48,
}: CharacterViewerProps = {}) {
  const rotState = useRef<RotState>({
    yaw: 0, pitch: 0,
    tYaw: 0, tPitch: 0,
    vYaw: 0, vPitch: 0,
    autoT: 0,
    dragging: false, hovering: false,
  })

  const lastX  = useRef(0)
  const lastY  = useRef(0)
  const lastDX = useRef(0)
  const lastDY = useRef(0)

  const [cursor,   setCursor]   = useState<'grab' | 'grabbing'>('grab')
  const [hintGone, setHintGone] = useState(false)
  const [loadPct,  setLoadPct]  = useState(0)

  useEffect(() => {
    let v = 0
    const id = setInterval(() => {
      v += Math.random() * 24
      if (v >= 100) { v = 100; clearInterval(id); setTimeout(() => setLoadPct(101), 280) }
      setLoadPct(v)
    }, 70)
    return () => clearInterval(id)
  }, [])

  const onPointerEnter = useCallback(() => { rotState.current.hovering = true }, [])
  const onPointerLeave = useCallback(() => {
    rotState.current.hovering = false
    rotState.current.dragging = false
    setCursor('grab')
  }, [])

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    rotState.current.dragging = true
    rotState.current.vYaw    = 0
    rotState.current.vPitch  = 0
    lastX.current  = e.clientX
    lastY.current  = e.clientY
    lastDX.current = 0
    lastDY.current = 0
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    setCursor('grabbing')
    if (!hintGone) setHintGone(true)
  }, [hintGone])

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!rotState.current.dragging) return
    const dx =  (e.clientX - lastX.current) * 0.013
    const dy =  (e.clientY - lastY.current) * 0.013
    rotState.current.tYaw   += dx
    rotState.current.tPitch += dy
    // Clamp pitch during drag too
    rotState.current.tPitch = Math.max(
      -Math.PI * 0.42,
      Math.min(Math.PI * 0.42, rotState.current.tPitch),
    )
    lastDX.current = dx
    lastDY.current = dy
    lastX.current  = e.clientX
    lastY.current  = e.clientY
  }, [])

  const onPointerUp = useCallback(() => {
    rotState.current.dragging = false
    // Fling: Y gets full momentum, pitch gets 60% (feels more natural)
    rotState.current.vYaw   = lastDX.current * 3.5
    rotState.current.vPitch = lastDY.current * 2.2
    setCursor('grab')
  }, [])

  return (
    <div
      className="cv-wrap"
      style={{ cursor }}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      {loadPct <= 100 && (
        <div className="cv-loader">
          <div className="cv-loader-bar" style={{ width: `${Math.min(loadPct, 100)}%` }} />
          <span className="cv-loader-text">LOADING PACK — {Math.min(Math.round(loadPct), 100)}%</span>
        </div>
      )}

      <Canvas
        camera={{ position: cameraPosition, fov: cameraFov }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.10,
        }}
        shadows
        style={{ width: '100%', height: '100%' }}
      >
        <Scene rotState={rotState} />
      </Canvas>

      <div className={`cv-hint ${hintGone ? 'cv-hint--gone' : ''}`}>
        <div className="cv-hint-icon">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <circle cx="11" cy="11" r="10" stroke="currentColor" strokeWidth="1" />
            <path d="M11 7 L11 15 M8 10 L11 7 L14 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M7 11 L15 11 M12 8 L15 11 L12 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
        <span>DRAG TO ROTATE</span>
      </div>
    </div>
  )
}
