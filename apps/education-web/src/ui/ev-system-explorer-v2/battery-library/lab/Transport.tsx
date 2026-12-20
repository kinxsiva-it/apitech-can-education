import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { flux } from '../../../../simulator/battery/labSimulation'
import { circuit } from './porous'
import type { Lab } from './useLab'

const wrap = (x: number) => x - Math.floor(x)
export default function Transport({ lab: l }: { lab: Lab }) {
  const ref = useRef<T.InstancedMesh>(null)
  const path = useMemo(() => new T.CatmullRomCurve3(circuit.map((p) => new T.Vector3(...p))), [])
  const tmp = useMemo(() => new T.Object3D(), [])
  const color = useMemo(() => new T.Color(), [])
  const visual = useRef({ base: -1, extra: 0 })
  useFrame((_, dt) => {
    const mesh = ref.current
    if (!mesh) return
    const { cell: i, time, soc } = l.data
    const loss = l.data.loss / (l.c.s * l.c.p)
    const { ions, current, electrons, negative, positive } = flux(i, soc[l.g]!)
    const n = i ? Math.min(56, Math.max(2, Math.round(Math.sqrt(Math.abs(i)) * 4))) : 0
    let count = 0
    function point(x: number, y: number, z: number, size: number, tint: number) {
      tmp.position.set(x, y, z)
      tmp.scale.setScalar(size)
      tmp.updateMatrix()
      mesh!.setMatrixAt(count, tmp.matrix)
      mesh!.setColorAt(count++, color.setHex(tint))
    }
    // Interpolate only the particle phase between model samples. Scrub/stop uses the exact snapshot.
    if (!l.moving || visual.current.base !== time) visual.current = { base: time, extra: 0 }
    else visual.current.extra = Math.min(0.25, visual.current.extra + dt)
    // Keep direction visible at every playback speed. Particle travel is illustrative.
    const t = l.touring ? Math.max(0, l.tourClock.current - 28) : time / l.speed + visual.current.extra
    if (l.channels[0]) {
      for (const side of [-1, 1]) {
        for (let j = 0; j < Math.round((side < 0 ? negative : positive) * 40); j++) {
          point(
            side * (26 + (j % 4) * 17 + (Math.floor(j / 8) % 2) * 4),
            -44 + Math.floor(j / 8) * 18 + (j % 8 < 4 ? -3 : 3),
            10,
            1.12,
            0x8de9c3,
          )
        }
      }
      for (let j = 0; j < (n || 12); j++) {
        const u = wrap(j * 0.618 + ions * t * 0.3)
        const x = (u - 0.5) * (i ? 102 : 28)
        point(
          x + Math.sin(t * 9 + j) * 1.5,
          -39 + ((j * 29) % 65) + 5 * Math.sin(u * 28 + j) + 1.7 * Math.cos(t * 19 + j),
          11 + Math.cos(j),
          1.85,
          0x63ffd0,
        )
      }
    }
    for (let j = 0; j < n; j++) {
      if (l.channels[1]) {
        const p = path.getPointAt(wrap(j / n + electrons * t * 0.35))
        point(p.x, p.y, p.z + 10, 1.85, 0x64c5ff)
      }
      if (l.channels[2]) {
        const p = path.getPointAt(0.24 + 0.52 * wrap(j / n + current * t * 0.56))
        point(p.x, p.y + 11, p.z + 10, 1.2, 0xffcb61)
      }
    }
    if (l.channels[3] && loss > 0)
      for (let j = 0; j < 24; j++) {
        point(
          (j % 2 ? 1 : -1) * (30 + ((j * 13) % 55)),
          -47 + 80 * wrap(j / 24 + t * 0.24),
          14,
          Math.min(3, 0.7 + Math.sqrt(loss) * 0.4),
          0xff7550,
        )
      }
    mesh.count = count
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  })
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, 300]}
      scale={0.001}
      frustumCulled={false}
      raycast={() => null}
    >
      <sphereGeometry args={[1, 10, 8]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  )
}
