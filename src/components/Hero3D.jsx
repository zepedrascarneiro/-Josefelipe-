import { Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial } from '@react-three/drei'

// Acento 3D flutuante no hero — geometria abstrata, não substitui a foto,
// só reforça "tecnologia" por cima do que já existe.
function Shape() {
  const meshRef = useRef(null)

  useFrame((_, delta) => {
    if (meshRef.current) meshRef.current.rotation.y += delta * 0.15
  })

  return (
    <Float speed={1.6} rotationIntensity={0.6} floatIntensity={1.2}>
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[1.4, 1]} />
        <MeshDistortMaterial
          color="#ffffff"
          roughness={0.15}
          metalness={0.6}
          distort={0.25}
          speed={1.5}
          transparent
          opacity={0.18}
          wireframe
        />
      </mesh>
    </Float>
  )
}

export default function Hero3D() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        width: 'min(48vw, 520px)',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 5,
      }}
    >
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }} gl={{ alpha: true }}>
        <ambientLight intensity={0.6} />
        <pointLight position={[5, 5, 5]} intensity={1.2} />
        <Suspense fallback={null}>
          <Shape />
        </Suspense>
      </Canvas>
    </div>
  )
}
