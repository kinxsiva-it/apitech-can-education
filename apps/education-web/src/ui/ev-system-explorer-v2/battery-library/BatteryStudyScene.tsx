import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { cellReadout } from '../../../simulator/battery/cellOperation'
import type {
  CellSettings,
  CellState,
} from '../../../simulator/battery/cellOperation'
import type { PackInputs } from '../../../simulator/battery/packCalculator'

/* oxlint-disable react/immutability -- Only Three.js resources owned by these components are updated through refs. */
export function CellInterior({
  settings,
  state,
  playing,
}: {
  settings: CellSettings
  state: CellState
  playing: boolean
}) {
  const particles = useRef<T.InstancedMesh>(null),
    phase = useRef(0)
  const dummy = useMemo(() => new T.Object3D(), [])
  const path = useMemo(
    () =>
      new T.CatmullRomCurve3([
        new T.Vector3(-1.705, .95, 0.1),
        new T.Vector3(-1.9, 1.7, 0.1),
        new T.Vector3(0, 2.15, 0.1),
        new T.Vector3(1.9, 1.7, 0.1),
        new T.Vector3(1.705, .95, 0.1),
      ]),
    [],
  )
  const current = cellReadout(settings, state).currentA,
    moving = settings.mode !== 'rest' && current > 0
  useEffect(() => {
    for (let i = 0; i < 72; i++)
      particles.current?.setColorAt(
        i,
        new T.Color(i < 64 ? '#ffd17b' : '#7ce6ff'),
      )
    if (particles.current?.instanceColor)
      particles.current.instanceColor.needsUpdate = true
  }, [])
  useFrame((_, dt) => {
    if (playing && moving)
      phase.current += Math.min(dt, 0.1) * settings.cRate * 0.5
    const negative = Math.round(state.soc * 48)
    for (let i = 0; i < 72; i++) {
      let show = true
      if (i < 48) {
        const side = i < negative ? -1 : 1,
          index = side < 0 ? i : i - negative
        dummy.position.set(
          side * 1.18 + ((index % 3) - 1) * 0.17,
          ((Math.floor(index / 3) % 8) - 3.5) * 0.19,
          0.32 - Math.floor(index / 24) * 0.64,
        )
      } else {
        let t = (phase.current + (i < 64 ? (i - 48) / 16 : (i - 64) / 8)) % 1
        if (settings.mode === 'charge') t = 1 - t
        if (i < 64)
          dummy.position.set(
            -0.72 + t * 1.44,
            (((i - 48) % 4) - 1.5) * 0.3,
            -.27 + Math.floor((i - 48) / 4) * 0.18,
          )
        else path.getPointAt(t, dummy.position)
        show = moving
      }
      dummy.scale.setScalar(show ? (i < 48 ? 0.045 : i < 64 ? 0.055 : 0.05) : 0)
      dummy.updateMatrix()
      particles.current?.setMatrixAt(i, dummy.matrix)
    }
    if (particles.current) particles.current.instanceMatrix.needsUpdate = true
  })
  const color = settings.chemistry === 'lfp' ? '#589d83' : '#537eaf'
  return (
    <group>
      {[-1,1].map(side => <group key={side}>
        {Array.from({length:10},(_,i) => <mesh key={i} position={[side*1.22,(i-4.5)*.18,-.02]}>
          <boxGeometry args={[.89,.045,.58]}/>
          <meshStandardMaterial color={side<0?'#48515b':color} metalness={.32} roughness={.58}/>
        </mesh>)}
        <mesh position={[side*1.705,.95,.1]}>
          <cylinderGeometry args={[.095,.095,.1,24]}/>
          <meshStandardMaterial color={side<0?'#c8965e':'#bcc8d1'} metalness={.8}/>
        </mesh>
      </group>)}
      <mesh position={[-1.22, 0, 0]}>
        <boxGeometry args={[0.9, 1.8, 0.8]} />
        <meshStandardMaterial
          color="#34414c"
          roughness={0.75}
          transparent
          opacity={0.65}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[1.22, 0, 0]}>
        <boxGeometry args={[0.9, 1.8, 0.8]} />
        <meshStandardMaterial
          color={color}
          roughness={0.65}
          transparent
          opacity={0.65}
          depthWrite={false}
        />
      </mesh>
      {[-1.705, 1.705].map((x, i) => (
        <mesh key={x} position={[x, 0, 0]}>
          <boxGeometry args={[0.07, 1.94, 0.9]} />
          <meshStandardMaterial
            color={i === 0 ? '#c18a51' : '#c0d1d7'}
            metalness={0.8}
            roughness={0.3}
          />
        </mesh>
      ))}
      <mesh>
        <boxGeometry args={[0.055, 1.9, 0.82]} />
        <meshStandardMaterial
          color="#e8e3cf"
          transparent
          opacity={0.5}
          depthWrite={false}
        />
      </mesh>
      <mesh>
        <boxGeometry args={[1.45, 1.85, 0.78]} />
        <meshStandardMaterial
          color="#a0d9ca"
          transparent
          opacity={0.07}
          depthWrite={false}
        />
      </mesh>
      <mesh>
        <tubeGeometry args={[path, 80, 0.025, 8, false]} />
        <meshStandardMaterial color="#739eac" />
      </mesh>
      <mesh position={[0, 2.12, 0.1]}>
        <boxGeometry args={[0.65, 0.32, 0.4]} />
        <meshStandardMaterial
          color={settings.mode === 'charge' ? '#80a4bb' : '#bb9c65'}
        />
      </mesh>
      <instancedMesh
        ref={particles}
        args={[undefined, undefined, 72]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 10, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  )
}

export function PackModel({ inputs }: { inputs: PackInputs }) {
  const body = useRef<T.InstancedMesh>(null),
    caps = useRef<T.InstancedMesh>(null),
    studs = useRef<T.InstancedMesh>(null)
  const s = Math.min(inputs.series, 32),
    p = Math.min(inputs.parallel, 16),
    count = s * p
  const dummy = useMemo(() => new T.Object3D(), [])
  useEffect(() => {
    for (let i = 0; i < s; i++)
      for (let j = 0; j < p; j++) {
        const k = i * p + j,
          x = (i - (s - 1) / 2) * 0.27,
          z = (j - (p - 1) / 2) * 0.27
        dummy.position.set(x, 0, z)
        dummy.updateMatrix()
        body.current?.setMatrixAt(k, dummy.matrix)
        for (let side = 0; side < 2; side++) {
          dummy.position.y = side === 0 ? 0.63 : -0.63
          dummy.updateMatrix()
          caps.current?.setMatrixAt(k * 2 + side, dummy.matrix)
        }
        dummy.position.y = i % 2 === 0 ? 0.674 : -0.674
        dummy.updateMatrix()
        studs.current?.setMatrixAt(k, dummy.matrix)
      }
    for (const ref of [body, caps, studs])
      if (ref.current) {
        ref.current.instanceMatrix.needsUpdate = true
        ref.current.computeBoundingSphere()
      }
  }, [s, p, dummy])
  return (
    <group>
      <instancedMesh
        key={`body-${count}`}
        ref={body}
        args={[undefined, undefined, count]}
      >
        <cylinderGeometry args={[0.112, 0.112, 1.2, 32]} />
        <meshStandardMaterial
          color={inputs.chemistry === 'lfp' ? '#3e9f85' : '#397dad'}
          roughness={0.4}
          metalness={0.3}
        />
      </instancedMesh>
      <instancedMesh
        key={`caps-${count}`}
        ref={caps}
        args={[undefined, undefined, count * 2]}
      >
        <cylinderGeometry args={[0.103, 0.103, 0.06, 32]} />
        <meshStandardMaterial
          color="#bac8ce"
          metalness={0.85}
          roughness={0.28}
        />
      </instancedMesh>
      <instancedMesh
        key={`studs-${count}`}
        ref={studs}
        args={[undefined, undefined, count]}
      >
        <cylinderGeometry args={[0.045, 0.045, 0.028, 16]} />
        <meshStandardMaterial
          color="#e0b883"
          metalness={0.75}
          roughness={0.35}
        />
      </instancedMesh>
      {Array.from({ length: s }, (_, i) => (
        <group key={i}>
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[(i - (s - 1) / 2) * 0.27, side * 0.708, 0]}
            >
              <boxGeometry
                args={[0.07, 0.045, Math.max(0.14, (p - 1) * 0.27 + 0.1)]}
              />
              <meshStandardMaterial
                color="#b3a789"
                metalness={0.65}
                roughness={0.4}
              />
            </mesh>
          ))}
          {i < s - 1 && (
            <mesh
              position={[
                (i + 0.5 - (s - 1) / 2) * 0.27,
                i % 2 === 0 ? 0.708 : -0.708,
                0,
              ]}
            >
              <boxGeometry args={[0.27, 0.045, 0.08]} />
              <meshStandardMaterial
                color="#c2af8e"
                metalness={0.6}
                roughness={0.4}
              />
            </mesh>
          )}
        </group>
      ))}
      {[-1,1].map(side => <group key={side}>
        <mesh position={[0, -.38, side*(p*.135+.01)]}>
          <boxGeometry args={[s*.27+.09,.76,.055]}/>
          <meshStandardMaterial color="#293a45" roughness={.4} metalness={.65}/>
        </mesh>
        <mesh position={[side*(s*.135+.012),-.38,0]}>
          <boxGeometry args={[.055,.76,p*.27]}/>
          <meshStandardMaterial color="#344852" metalness={.55}/>
        </mesh>
        <mesh position={[0,.46,side*p*.135]}>
          <boxGeometry args={[s*.27+.04,.09,.055]}/>
          <meshStandardMaterial color="#263640" />
        </mesh>
        <mesh position={[side*s*.135,.46,0]}>
          <boxGeometry args={[.055,.09,p*.27]}/>
          <meshStandardMaterial color="#263640" />
        </mesh>
      </group>)}
      <mesh position={[0, -0.77, 0]}>
        <boxGeometry args={[s * 0.27 + 0.15, 0.08, p * 0.27 + 0.15]} />
        <meshStandardMaterial color="#233942" />
      </mesh>
    </group>
  )
}
