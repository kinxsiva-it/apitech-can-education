import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { samplePath } from '../../shared/graphics/motionPath'
import { useGraphicsLevel } from '../../shared/graphics/contexts'
import type { BmsStore } from '../../../simulator/bms/bmsStore'
import { withBoard, curve } from './board'
import { useLab } from '../battery-library/lab/useLab'
import type { Lab } from '../battery-library/lab/useLab'
import LabWorld from '../battery-library/lab/LabWorld'

function Flow({ lab: l, paths, x }: { lab: Lab; paths: T.CatmullRomCurve3[]; x: number }) {
  const low = useGraphicsLevel() === 'low'
  const dots = useRef<T.InstancedMesh>(null)
  const tmp = useMemo(() => new T.Object3D(), [])
  const phase = useRef(0)
  const color = useMemo(() => new T.Color(), [])
  const { donor, receiver } = l.balance
  const transfer = useMemo(() => {
    if (donor === null || receiver === null) return null
    const a = l.t.groups[donor]?.cells[0],
      b = l.t.groups[receiver]?.cells[0]
    return a && b
      ? curve([
          [a.x, 77, a.z],
          [a.x, 158, a.z],
          [x, 160, -102],
          [x, 58, -102],
          [x + 35, 162, -105],
          [b.x, 160, b.z],
          [b.x, 77, b.z],
        ])
      : null
  }, [l.t, donor, receiver, x])
  useFrame((_, dt) => {
    if (!dots.current) return
    if (l.moving) phase.current += Math.min(dt, 0.1) * 0.26
    let index = 0
    function row(path: T.CatmullRomCurve3, reverse: boolean, active: boolean) {
      const n = Math.max(2, Math.min(38, Math.round(path.getLength() / (low ? 70 : 42))))
      for (let j = 0; j < n; j++) {
        const u = (phase.current + j / n) % 1
        samplePath(path, reverse ? 1 - u : u, tmp.position)
        tmp.scale.setScalar(active ? 4.5 : 6)
        tmp.updateMatrix()
        dots.current!.setMatrixAt(index, tmp.matrix)
        dots.current!.setColorAt(index++, color.setHex(active ? 0x54ffc5 : 0xffda6f))
      }
    }
    if (l.data.i !== 0) paths.forEach((path) => row(path, l.data.i < 0, false))
    if (transfer) row(transfer, false, true)
    dots.current.count = index
    if (!index) return
    dots.current.instanceMatrix.needsUpdate = true
    if (dots.current.instanceColor) dots.current.instanceColor.needsUpdate = true
  })
  return (
    <instancedMesh
      ref={dots}
      args={[undefined, undefined, 200]}
      scale={0.001}
      frustumCulled={false}
      raycast={() => null}
    >
      <sphereGeometry args={[1, 10, 8]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  )
}

export function BmsAssembly({
  store,
  view,
  orbit,
  reset,
}: {
  store: BmsStore
  view: string
  orbit: boolean
  reset: number
}) {
  const l = useLab(true, 'bms', store)
  const { kit, paths, x } = useMemo(() => withBoard(l.kit, l.t), [l.kit, l.t])
  const name = view === 'top' ? 'บน' : view === 'side' ? 'ข้าง' : 'เฉียง'
  const lab = {
    ...l,
    kit,
    part: kit.parts.get(store.getSnapshot().inspection) ?? l.part,
    tools: { ...l.tools, view: name, reset },
  }
  return (
    <LabWorld lab={lab} orbit={orbit}>
      <Flow lab={lab} paths={paths} x={x} />
    </LabWorld>
  )
}
