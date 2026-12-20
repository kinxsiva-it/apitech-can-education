import {
  applyBmsScenario,
  BMS_DEFAULTS,
  createBmsState,
  stepBms,
  validBmsSettings,
  batterySample,
  refreshCurrent,
  packSettings,
  settingsForPack,
} from './bmsLesson.ts'
import type { BmsScenario, BmsSettings, BmsInjection, BmsState } from './bmsLesson'
import { resolveCell, topology, valid } from '../battery/labTopology.ts'
import type { Settings } from '../battery/labTopology'
import { CELL_PRESETS } from '../battery/packCalculator.ts'

export const speeds = [1, 10, 30, 60, 120, 300, 600]
export function createBmsStore() {
  const first = createBmsState()
  let snapshot = {
    simulation: first,
    running: false,
    speed: 1,
    inspection: '',
    selected: 'G03-B',
    samples: [batterySample(first)],
    cursor: null as null | number,
  }
  let checkpoints = [first]
  const listeners = new Set<() => void>()
  const publish = () => listeners.forEach((listener) => listener())
  function record(s: BmsState, restart = false) {
    const last = restart ? 0 : (snapshot.cursor ?? checkpoints.length - 1) + 1
    checkpoints = [...checkpoints.slice(Math.max(0, last - 599), last), s]
    snapshot = {
      ...snapshot,
      simulation: s,
      cursor: null,
      samples: [...snapshot.samples.slice(Math.max(0, last - 599), last), batterySample(s)],
    }
    if (restart) {
      snapshot.selected = resolveCell(topology(s.settings.s, s.settings.p), snapshot.selected).id
      snapshot.inspection = ''
      snapshot.running = false
    }
    publish()
  }
  function configure(settings: BmsSettings, force = false) {
    if (!validBmsSettings(settings)) throw RangeError('Invalid BMS lesson settings')
    const old = snapshot.simulation
    const changed = (Object.keys(settings) as (keyof BmsSettings)[]).filter(
      (k) => settings[k] !== old.settings[k],
    )
    if (
      force ||
      changed.some((k) => ['chemistry', 'capacityAh', 's', 'p', 'soc', 'mohm', 'volts'].includes(k))
    ) {
      record(createBmsState(settings), true)
      return
    }
    if (!changed.length) return
    const simulation = refreshCurrent({
      ...old,
      settings: { ...settings },
      events: [
        ...old.events,
        {
          time: old.elapsed,
          code: 'SETTINGS',
          action: 'settings' as const,
          message: changed.map((k) => k + ' = ' + settings[k]).join(', '),
        },
      ].slice(-80),
    })
    if (changed.some((k) => ['balance', 'balanceControl', 'mode'].includes(k))) {
      simulation.balancing = false
      simulation.battery = { ...simulation.battery, bleeding: [], donor: null, receiver: null }
    }
    record(simulation)
  }
  function advance(seconds: number) {
    const next = stepBms(snapshot.simulation, seconds)
    if (batterySample(next).limit && !next.balancing) snapshot = { ...snapshot, running: false }
    record(next)
  }
  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    inspect(inspection: string) {
      snapshot = { ...snapshot, inspection }
      publish()
    },
    select(id: string) {
      snapshot = { ...snapshot, selected: id, inspection: id }
      publish()
    },
    play(running: boolean) {
      if (snapshot.running !== running) {
        snapshot = { ...snapshot, running }
        publish()
      }
    },
    speed(speed: number) {
      if (!speeds.includes(speed)) throw RangeError('Invalid time scale')
      snapshot = { ...snapshot, speed }
      publish()
    },
    configure,
    configurePack(c: Settings, restart = false) {
      if (!valid(c)) throw RangeError('Invalid battery settings')
      configure(settingsForPack(c, snapshot.simulation.settings), restart)
    },
    chemistry(chemistry: Settings['chemistry']) {
      const p = snapshot.simulation.settings
      if (chemistry !== p.chemistry)
        configure(
          settingsForPack(
            { ...packSettings(p), chemistry, volts: CELL_PRESETS[chemistry].nominalV },
            p,
          ),
        )
    },
    scenario(scenario: BmsScenario) {
      const s = applyBmsScenario(snapshot.simulation, scenario)
      const restart = ['normal', 'slight', 'imbalance'].includes(scenario)
      if (!restart) snapshot = { ...snapshot, running: true }
      record(s, restart)
    },
    inject(injection: BmsInjection) {
      if (
        !Number.isInteger(injection.cell) ||
        injection.cell < 0 ||
        injection.cell >= snapshot.simulation.settings.s ||
        ![
          [injection.voltageV, 1, 4.8],
          [injection.temperatureC, 0, 100],
          [injection.requestedA, 0, 500],
        ].every(([v, min, max]) => v === null || (Number.isFinite(v) && v! >= min! && v! <= max!))
      )
        throw RangeError('Invalid sensor override')
      const old = snapshot.simulation
      record(
        refreshCurrent({
          ...old,
          injection: { ...injection },
          events: [
            ...old.events,
            {
              time: old.elapsed,
              code: 'SENSOR',
              action: 'scenario' as const,
              message: injection.label,
            },
          ].slice(-80),
        }),
      )
    },
    seek(index: number | null) {
      const s = checkpoints[index ?? checkpoints.length - 1]
      if (!s) return
      snapshot = { ...snapshot, cursor: index, running: false, simulation: s }
      publish()
    },
    advance,
    tick() {
      if (snapshot.running) advance(snapshot.speed * 0.25)
    },
    reset() {
      snapshot = { ...snapshot, speed: 1, selected: 'G03-B' }
      record(createBmsState({ ...BMS_DEFAULTS }), true)
    },
    exercise() {
      record(
        createBmsState({
          ...BMS_DEFAULTS,
          p: 1,
          capacityAh: 2.5,
          mohm: 20,
          requestedA: 4,
          soc: 0.7,
          chargeLimitA: 8,
          dischargeLimitA: 15,
        }),
        true,
      )
    },
  }
}
export type BmsStore = ReturnType<typeof createBmsStore>
