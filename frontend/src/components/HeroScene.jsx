import { Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial } from '@react-three/drei'

function FloatingMesh() {
  const meshRef = useRef()

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.12
      meshRef.current.rotation.z = state.clock.elapsedTime * 0.08
    }
  })

  return (
    <Float speed={1.6} rotationIntensity={0.4} floatIntensity={0.9}>
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[1.4, 4]} />
        <MeshDistortMaterial
          color="#0d9488"
          distort={0.28}
          speed={1.8}
          transparent
          opacity={0.88}
          roughness={0.05}
          metalness={0.85}
        />
      </mesh>
    </Float>
  )
}

export function HeroScene() {
  return (
    <Suspense fallback={null}>
      <Canvas
        camera={{ position: [0, 0, 4.5], fov: 45 }}
        gl={{ alpha: true, antialias: true }}
        style={{ width: '100%', height: '100%' }}
      >
        <ambientLight intensity={0.5} color="#ccfbf1" />
        <directionalLight position={[4, 6, 4]} intensity={1.4} color="#99f6e4" />
        <pointLight position={[-4, -3, -4]} intensity={0.6} color="#14b8a6" />
        <pointLight position={[3, -4, 2]} intensity={0.4} color="#5eead4" />
        <FloatingMesh />
      </Canvas>
    </Suspense>
  )
}
