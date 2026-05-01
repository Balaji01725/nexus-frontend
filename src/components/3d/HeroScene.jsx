import { useRef, useMemo, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Environment, Stars } from '@react-three/drei'
import * as THREE from 'three'

function Orb() {
  const mesh = useRef(); const wire = useRef(); const core = useRef()
  useFrame(({ clock, mouse }) => {
    const t = clock.getElapsedTime()
    if (mesh.current) { mesh.current.rotation.y = t*0.22 + mouse.x*0.25; mesh.current.rotation.x = Math.sin(t*0.14)*0.1 + mouse.y*0.12 }
    if (wire.current) { wire.current.rotation.y = -t*0.14; wire.current.rotation.z = t*0.08 }
    if (core.current) { core.current.rotation.x = t*0.4; core.current.rotation.z = t*0.25 }
  })
  return (
    <Float speed={1.6} floatIntensity={0.4} rotationIntensity={0.12}>
      <group>
        <mesh ref={mesh}>
          <icosahedronGeometry args={[1.55, 5]} />
          <meshStandardMaterial color="#7B6EF6" metalness={0.96} roughness={0.02} emissive="#3730a3" emissiveIntensity={0.12} />
        </mesh>
        <mesh ref={wire} scale={1.42}>
          <icosahedronGeometry args={[1.55, 2]} />
          <meshBasicMaterial color="#7B6EF6" wireframe transparent opacity={0.07} />
        </mesh>
        <mesh ref={core} scale={0.48}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#a78bfa" emissive="#7B6EF6" emissiveIntensity={2} transparent opacity={0.7} />
        </mesh>
        {[[2.3,0.32,'#7B6EF6',[1.1,0,0]],  [3.0,-0.2,'#F59E0B',[0.5,0.7,0]],  [3.6,0.16,'#a78bfa',[0.2,0.3,0.9]]].map(([r,s,c,t],i)=>(
          <Ring key={i} radius={r} speed={s} color={c} tilt={t} />
        ))}
      </group>
    </Float>
  )
}

function Ring({ radius, speed, color, tilt }) {
  const ref = useRef()
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.z = clock.getElapsedTime()*speed })
  return (
    <group ref={ref} rotation={tilt}>
      <mesh><torusGeometry args={[radius, 0.007, 6, 160]} /><meshBasicMaterial color={color} transparent opacity={0.32} /></mesh>
    </group>
  )
}

function Dust() {
  const ref = useRef()
  const pos = useMemo(() => {
    const a = new Float32Array(2800*3)
    for (let i=0;i<2800;i++) {
      const r=4+Math.random()*18, phi=Math.acos(2*Math.random()-1), th=Math.random()*Math.PI*2
      a[i*3]=r*Math.sin(phi)*Math.cos(th); a[i*3+1]=r*Math.sin(phi)*Math.sin(th); a[i*3+2]=r*Math.cos(phi)
    }
    return a
  }, [])
  useFrame(({ clock }) => {
    if (ref.current) { ref.current.rotation.y=clock.getElapsedTime()*0.007; ref.current.rotation.x=clock.getElapsedTime()*0.004 }
  })
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" count={2800} array={pos} itemSize={3} /></bufferGeometry>
      <pointsMaterial size={0.022} color="#7B6EF6" transparent opacity={0.42} sizeAttenuation />
    </points>
  )
}

export default function HeroScene() {
  return (
    <Canvas camera={{ position:[0,0,8], fov:54 }} gl={{ antialias:true, alpha:true }} style={{ background:'transparent' }}>
      <ambientLight intensity={0.12} />
      <pointLight position={[6,6,6]} intensity={3} color="#7B6EF6" />
      <pointLight position={[-6,-4,-6]} intensity={1.5} color="#a78bfa" />
      <pointLight position={[0,8,0]} intensity={2} color="#F59E0B" />
      <Suspense fallback={null}>
        <Environment preset="night" />
        <Orb /><Dust />
        <Stars radius={55} depth={28} count={700} factor={2.5} fade speed={0.3} />
      </Suspense>
    </Canvas>
  )
}
