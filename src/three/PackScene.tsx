import { Canvas } from '@react-three/fiber'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import PackMesh from './PackMesh'

export default function PackScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 4], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
      shadows
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={0.1} />
      <spotLight
        position={[3, 4, 3]}
        color="#FFD700"
        intensity={2}
        angle={0.5}
        penumbra={0.5}
        castShadow
      />
      <pointLight position={[-3, 1, 2]} color="#AACCFF" intensity={0.3} />
      <pointLight position={[0, -2, 1]} color="#C8A34D" intensity={0.5} />

      <PackMesh scale={1.1} autoRotate float />

      <EffectComposer>
        <Bloom luminanceThreshold={0.1} intensity={1.5} mipmapBlur />
      </EffectComposer>
    </Canvas>
  )
}
