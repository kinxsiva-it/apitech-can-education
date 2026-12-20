import { SceneFloor } from '../../shared/graphics/SceneFloor'
import { AdaptiveCanvas } from '../../shared/graphics/AdaptiveCanvas'
import { SceneLabel } from '../../shared/graphics/SceneLabel'
import { Component, useLayoutEffect, useMemo, useRef } from 'react'
import type { ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { Group, InstancedMesh, MathUtils, Object3D, Path, Shape } from 'three'

interface Motor3DProps {
  exploded: boolean
  labels: boolean
  layer: number
  zoom: number
  spinning: boolean
  resetKey: number
  onLayer: (index: number) => void
  fallback: ReactNode
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

function annulus(outer: number, inner: number) {
  const shape = new Shape()
  shape.absarc(0, 0, outer, 0, Math.PI * 2, false)
  const hole = new Path()
  hole.absarc(0, 0, inner, 0, Math.PI * 2, true)
  shape.holes.push(hole)
  return shape
}

function MotorAssembly({ exploded, labels, layer, spinning, onLayer }: Omit<Motor3DProps, 'fallback' | 'zoom' | 'resetKey'>) {
  const cover = useRef<Group>(null)
  const rotor = useRef<Group>(null)
  const rotorSpin = useRef<Group>(null)
  const stator = useRef<Group>(null)
  const coils = useRef<InstancedMesh>(null)
  const bands = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const tmp = new Object3D()
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6
      tmp.position.set(Math.cos(a) * .94, Math.sin(a) * .94, 0)
      tmp.rotation.z = a
      tmp.updateMatrix()
      coils.current!.setMatrixAt(i, tmp.matrix)
      for (let j = 0; j < 7; j++) {
        tmp.position.z = (j - 3) * .22
        tmp.updateMatrix()
        bands.current!.setMatrixAt(i * 7 + j, tmp.matrix)
      }
    }
    coils.current!.instanceMatrix.needsUpdate = true
    bands.current!.instanceMatrix.needsUpdate = true
  }, [])
  const housingShape = useMemo(() => annulus(1.28, 1.06), [])
  const coverShape = useMemo(() => annulus(1.29, .22), [])
  const select = (index: number) => (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    if (event.delta <= 3) onLayer(index)
  }

  useFrame(({ invalidate }, delta) => {
    // Visual animation only. Not motor physics, simulated RPM or CAN state.
    const dt = Math.min(delta, .05)
    let moving = spinning
    function slide(group: Group | null, target: number) {
      if (!group) return
      const z = MathUtils.damp(group.position.z, target, 7, dt)
      group.position.z = Math.abs(z - target) < .001 ? target : z
      if (group.position.z !== target) moving = true
    }
    slide(cover.current, exploded ? 3.1 : 1.02)
    slide(rotor.current, exploded ? 1.5 : 0)
    slide(stator.current, exploded ? -.65 : 0)
    if (spinning && rotorSpin.current) rotorSpin.current.rotation.z += dt * .65
    if (moving && !document.hidden) invalidate()
  })

  const material = (index: number, color: string, metalness = .65) =>
    <meshStandardMaterial color={color} metalness={metalness} roughness={.35}
      emissive={layer === index ? '#713519' : '#000000'} emissiveIntensity={layer === index ? .22 : 0} />

  return (
    <group rotation={[0, -.18, 0]}>
      <group ref={stator} onClick={select(2)}>
        <mesh position={[0,0,-.9]} castShadow receiveShadow>
          <extrudeGeometry args={[housingShape, { depth:1.8, bevelEnabled:true, bevelSegments:2, steps:1, bevelSize:.035, bevelThickness:.035, curveSegments:48 }]} />
          {material(2,'#66778b')}
        </mesh>
        {[-.84,-.55,-.26,.03,.32,.61,.9].map((z)=><mesh key={z} position={[0,0,z]} castShadow><torusGeometry args={[1.29,.035,8,64]} />{material(2,'#91a0b1')}</mesh>)}
        <instancedMesh ref={coils} args={[undefined, undefined, 12]} castShadow>
          <boxGeometry args={[.2,.24,1.55]} />{material(2,'#c9834b',.8)}
        </instancedMesh>
        <instancedMesh ref={bands} args={[undefined, undefined, 84]}>
          <boxGeometry args={[.215,.255,.035]} />{material(2,'#e8ac6a',.7)}
        </instancedMesh>
        {[-.8,.8].map((x)=><mesh key={x} position={[x,-1.27,-.1]} castShadow><boxGeometry args={[.45,.3,1.4]} />{material(2,'#53677d')}</mesh>)}
        {labels && <SceneLabel position={[-1.4,1.5,-.6]} center distanceFactor={9}><button className={'cp-3d-label '+(layer===2?'active':'')} onClick={()=>onLayer(2)}>03 · STATOR / HOUSING</button></SceneLabel>}
      </group>

      <group ref={rotor} onClick={select(1)}>
        <group ref={rotorSpin}>
          <mesh rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.57,.57,1.5,40]} />{material(1,'#9aa6b4')}</mesh>
          {Array.from({length:8},(_,index)=>{
            const angle=index/8*Math.PI*2
            return <mesh key={index} position={[Math.cos(angle)*.57,Math.sin(angle)*.57,0]} rotation={[0,0,angle]} castShadow><boxGeometry args={[.065,.25,1.2]} />{material(1,index%2?'#63869c':'#cda587')}</mesh>
          })}
          <mesh rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.16,.16,3.1,24]} />{material(1,'#c2cad4',.85)}</mesh>
          <mesh position={[0,.14,1.1]} castShadow><boxGeometry args={[.09,.08,.45]} />{material(1,'#b4c1d0')}</mesh>
        </group>
        {labels && <SceneLabel position={[.2,-1.25,.6]} center distanceFactor={9}><button className={'cp-3d-label '+(layer===1?'active':'')} onClick={()=>onLayer(1)}>02 · ROTOR / SHAFT</button></SceneLabel>}
      </group>

      <group ref={cover} onClick={select(0)}>
        <mesh position={[0,0,-.09]} castShadow><extrudeGeometry args={[coverShape,{depth:.18,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.035,bevelThickness:.025,curveSegments:48}]} />{material(0,'#8293a6')}</mesh>
        <mesh><torusGeometry args={[.3,.09,12,40]} />{material(0,'#bfc9d6',.85)}</mesh>
        {Array.from({length:6},(_,index)=>{
          const angle=index/6*Math.PI*2
          return <mesh key={index} position={[Math.cos(angle)*1.1,Math.sin(angle)*1.1,.13]} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.065,.065,.14,6]} />{material(0,'#c6d0db')}</mesh>
        })}
        {labels && <SceneLabel position={[1.1,1.5,.2]} center distanceFactor={9}><button className={'cp-3d-label '+(layer===0?'active':'')} onClick={()=>onLayer(0)}>01 · FRONT COVER</button></SceneLabel>}
      </group>
    </group>
  )
}

export default function Motor3D(props: Motor3DProps) {
  return (
    <SceneBoundary key={props.resetKey} fallback={props.fallback}>
      <AdaptiveCanvas className="cp-three-canvas" shadows frameloop="demand" camera={{position:[6,4.2,7],fov:40,near:.1,far:80}}
        fallback={props.fallback} aria-label="โมเดล 3D มอเตอร์ไฟฟ้าสาธิต หมุนและซูมได้">
        <color attach="background" args={['#0b111b']} />
        <ambientLight intensity={.7} />
        <hemisphereLight args={['#c4e3ff','#283040',1.6]} />
        <directionalLight position={[5,8,4]} intensity={3} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-.001} />
        <directionalLight position={[-4,2,-3]} intensity={2.5} color="#6caeff" />
        <pointLight position={[3,1,6]} intensity={25} color="#ffc494" />
        <MotorAssembly exploded={props.exploded} labels={props.labels} layer={props.layer} spinning={props.spinning} onLayer={props.onLayer} />
        <SceneFloor height={-1.46}>
          <mesh position={[0,-1.47,.8]} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[40,40]} /><meshStandardMaterial color="#0d1724" roughness={.85} metalness={.12} /></mesh>
          <gridHelper args={[20,40,'#20364b','#162637']} position={[0,-1.46,.8]} />
        </SceneFloor>
        <PerspectiveCamera makeDefault position={[6,4.2,7]} fov={40} near={.1} far={80} zoom={props.zoom} />
        <OrbitControls makeDefault target={[0,0,1]} minDistance={4} maxDistance={16} enableDamping />
      </AdaptiveCanvas>
    </SceneBoundary>
  )
}
