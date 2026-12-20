import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {
  buildMotor,
  createMotorPool,
} from '../src/ui/ev-system-explorer-v2/motor-library/motorGeometry.ts'
import {
  MOTOR_FAMILIES,
  MOTOR_TYPES,
} from '../src/ui/ev-system-explorer-v2/motor-library/motorTypes.ts'

test('motor catalogue covers eleven distinct examples with consistent educational metadata', () => {
  assert.equal(MOTOR_TYPES.length, 11)
  assert.equal(new Set(MOTOR_TYPES.map((t) => t.id)).size, 11)
  for (const family of MOTOR_FAMILIES)
    assert.ok(MOTOR_TYPES.some((t) => t.family === family.id))
  const pool = createMotorPool()
  try {
    for (const type of MOTOR_TYPES) {
      const m = buildMotor(type.id, pool)
      assert.equal(m.topology.magnets > 0, type.magnets, type.id)
      assert.equal(m.topology.rotorCoils > 0, type.rotorWinding, type.id)
      assert.ok(m.batches.length < 45)
      m.dispose()
    }
  } finally {
    pool.dispose()
  }
})
test('DC armatures, EESM rings and induction cages are genuinely different mechanical structures', () => {
  const pool = createMotorPool(),
    models = MOTOR_TYPES.map((t) => buildMotor(t.id, pool)),
    get = (id: string) => models.find((m) => m.id === id)!
  try {
    assert.equal(get('pmdc').topology.statorCoils, 0)
    assert.equal(get('pmdc').topology.commutatorSegments, 12)
    assert.equal(get('series-dc').topology.statorCoils, 4)
    assert.equal(get('series-dc').topology.rotorCoils, 6)
    assert.equal(get('eesm').topology.slipRings, 2)
    assert.equal(get('eesm').topology.commutatorSegments, 0)
    assert.equal(get('induction').topology.cageBars, 24)
    assert.equal(get('induction').topology.magnets, 0)
    assert.equal(get('srm').topology.rotorPoles, 4)
    assert.equal(get('srm').topology.statorCoils, 6)
    assert.equal(get('srm').topology.rotorCoils, 0)
    assert.equal(get('synrm').topology.fluxBarriers, 12)
    assert.equal(get('synrm').topology.magnets, 0)
    assert.equal(get('pma-synrm').topology.fluxBarriers, 12)
    assert.ok(get('pma-synrm').topology.magnets > 0)
    assert.equal(get('axial-pm').topology.magnets, 20)
    assert.equal(get('axial-pm').topology.statorCoils, 12)
  } finally {
    models.forEach((m) => m.dispose())
    pool.dispose()
  }
})
test('buried IPM magnets and SynRM barriers are actual holes in the rotor geometry', () => {
  const pool = createMotorPool(),
    ipm = buildMotor('ipm', pool),
    synrm = buildMotor('synrm', pool)
  const material = new T.MeshBasicMaterial({ side: T.DoubleSide })
  try {
    const check = (key: string, point: T.Vector3) => {
      const rotor = new T.Mesh(pool.geometries.get(key)!, material)
      rotor.updateMatrixWorld(true)
      const ray = new T.Raycaster(
        point.clone().setZ(2),
        new T.Vector3(0, 0, -1),
      )
      assert.equal(
        ray.intersectObject(rotor).length,
        0,
        `${key} hole must not be filled by an opaque cylinder`,
      )
    }
    check('profile:ipm', new T.Vector3(0.13, 0.38, 0))
    check(
      'profile:synrm',
      new T.Vector3(
        Math.cos(Math.PI / 4) * 0.38,
        Math.sin(Math.PI / 4) * 0.38,
        0,
      ),
    )
  } finally {
    material.dispose()
    ipm.dispose()
    synrm.dispose()
    pool.dispose()
  }
})
test('all gallery geometry is finite, pooled, and stators stay stationary as different rotors turn', () => {
  const pool = createMotorPool(),
    models = MOTOR_TYPES.map((t) => buildMotor(t.id, pool))
  try {
    for (const m of models) {
      m.update(2, 'cutaway', 0.1, true)
      assert.equal(m.stator.rotation.z, 0)
      assert.equal(m.rotor.rotation.z, m.id === 'induction' ? 1.94 : 2)
    }
    assert.ok(pool.geometries.size < 100)
    assert.equal(Object.keys(pool.materials).length, 10)
    for (const [key, g] of pool.geometries) {
      const p = g.getAttribute('position')
      assert.ok(p.count > 0, key)
      for (const n of p.array) assert.ok(Number.isFinite(n), key)
    }
    const bldc = models.find((m) => m.id === 'bldc')!
    assert.ok(
      bldc.stator.children.some((child) =>
        (child.userData.parts as string[] | undefined)?.includes('shaft'),
      ),
      'Hub axle must stay attached to the fixed stator',
    )
  } finally {
    models.forEach((m) => m.dispose())
    pool.dispose()
  }
})
test('exploded assemblies separate along the shaft and restore without losing instance pick identities', () => {
  const pool = createMotorPool(),
    m = buildMotor('ipm', pool)
  try {
    for (let i = 0; i < 120; i++) m.update(0, 'exploded', 1 / 60, false)
    assert.ok(m.housing.position.z < -1.8)
    assert.ok(m.rotor.position.z > 1.8)
    assert.ok(m.front.position.z > 2.9)
    assert.ok(m.rear.position.z < -2.9)
    for (let i = 0; i < 120; i++) m.update(0, 'cutaway', 1 / 60, false)
    assert.equal(m.rotor.position.z, 0)
    assert.ok(Math.abs(m.housing.position.z) < 1e-12)
    assert.equal(m.front.visible, false)
    m.root.updateMatrixWorld(true)
    const batch = m.batches.find((b) =>
        (b.userData.parts as string[]).includes('magnet'),
      )!,
      index = (batch.userData.parts as string[]).indexOf('magnet'),
      matrix = new T.Matrix4()
    batch.getMatrixAt(index, matrix)
    matrix.premultiply(batch.matrixWorld)
    const target = new T.Vector3().setFromMatrixPosition(matrix),
      ray = new T.Raycaster(target.clone().setZ(3), new T.Vector3(0, 0, -1))
    assert.ok(
      ray
        .intersectObject(batch)
        .some((hit) => m.partFor(hit.object, hit.instanceId) === 'magnet'),
    )
    for (const hidden of m.front.children)
      if (hidden instanceof T.InstancedMesh)
        assert.equal(
          m.partFor(hidden, 0),
          null,
          'removed cover must not capture clicks',
        )
  } finally {
    m.dispose()
    pool.dispose()
  }
})
