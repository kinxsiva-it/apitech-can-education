import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { usePackSession, usePackSnapshot } from '../../bms/usePackSession'
import type { BmsStore } from '../../../../simulator/bms/bmsStore'
import { observeBms, packSettings } from '../../../../simulator/bms/bmsLesson'
import { gid, resolveCell, topology, valid } from '../../../../simulator/battery/labTopology'
import type { Settings } from '../../../../simulator/battery/labTopology'
import type { Mode } from '../../../../simulator/battery/labSimulation'
import { tourAt, type Level } from '../../../../simulator/battery/labTimeline'
import { Kit, cellKit, layers, packKit } from './parts'
import { porousKit } from './porous'

export type Page =
  | 'installed'
  | 'detail'
  | 'operation'
  | 'packing'
  | 'electrical'
  | 'bms'
  | 'gallery'
  | 'compare'
const defaultTools = {
  view: 'เฉียง',
  axis: '',
  ortho: false,
  locked: false,
  isolated: false,
  hidden: [] as string[],
  focus: '',
  reset: 0,
  plane: 50,
}
export function useLab(active: boolean, page: Page, provided?: BmsStore) {
  const store = usePackSession(provided)
  const {
    simulation,
    samples: history,
    cursor,
    speed,
    running,
    selected: cell,
    inspection: selection,
  } = usePackSnapshot(store, active)
  const settings = useMemo(() => packSettings(simulation.settings), [simulation.settings])
  const [picked, pick] = useState('')
  const [progress, setProgress] = useState(40)
  const [inspection, inspect] = useState(true),
    [thickness, setThickness] = useState(1)
  const [section, setSection] = useState<'cell' | 'layers'>('cell')
  const [tools, setTools] = useState(defaultTools)
  const [channels, show] = useState([true, true, true, false])
  const [tourRunning, setTourRunning] = useState(false)
  const [tour, seek] = useState<number | null>(null)
  const tourClock = useRef(0)
  const [low, setLow] = useState(false)
  const bmsView = page === 'bms',
    touring = tour !== null
  const c = settings
  const t = useMemo(() => topology(c.s, c.p), [c.s, c.p])
  const selected = resolveCell(t, cell)
  const frame = useMemo(() => tourAt(tour ?? 0, c), [tour, c])
  const sceneLevel = touring
    ? frame.level
    : page === 'operation'
      ? 'micro'
      : page === 'detail'
        ? section
        : 'pack'
  const level: Level =
    sceneLevel === 'micro'
      ? 'micro'
      : sceneLevel === 'layers'
        ? 'layers'
        : sceneLevel === 'cell'
          ? 'cell'
          : 'pack'
  const time = history[cursor ?? history.length - 1]!
  const data = touring ? frame.sample : time
  const mode: Mode = data.i > 0 ? 'discharge' : data.i < 0 ? 'charge' : 'rest'
  const chem = c.chemistry
  const assemblyMode = level === 'micro' ? mode : 'rest'
  const kit = useMemo(
    () => createKit(active, level, t, chem, assemblyMode),
    [active, level, t, chem, assemblyMode],
  )
  const current = touring
    ? level === 'layers'
      ? layers[frame.layer]![0]
      : level === 'pack'
        ? selected.id
        : ''
    : bmsView
      ? selection
      : picked
  const part =
    kit.parts.get(current) ||
    kit.parts.get(level === 'pack' ? selected.id : level === 'cell' ? 'CAN' : 'SEP')
  const g = touring && frame.group >= 0 ? frame.group : selected.g
  const inspecting = touring
    ? (tour >= 6 && tour < 16) || tour >= 38
    : inspection && progress === 40
  const complete = !touring && data.limit
  const moving = active && (touring ? tourRunning && tour < 45 : running && !complete)
  const spread = touring ? frame.progress : progress
  const fan = touring ? frame.fan : progress / 100
  const open = touring ? frame.open : progress / 100
  const extract = touring ? frame.extract : 0
  const simulating = page === 'operation' || page === 'packing' || page === 'electrical'
  function adjust(next: Partial<typeof defaultTools>) {
    setTools((old) => ({ ...old, ...next }))
  }
  function resetCamera() {
    setTools((old) => ({ ...defaultTools, reset: old.reset + 1 }))
  }
  const select = useCallback((id: string) => {
    const chosen = t.cells.find((x) => x.id === id)
    if (chosen) {
      store.select(id)
      pick('')
    } else if (bmsView) store.inspect(id)
    else pick(id)
    if (tools.focus) setTools((old) => ({ ...old, focus: id }))
  }, [bmsView, store, t, tools.focus])
  function switchPage(next: Page) {
    play(false)
    seek(null)
    pick('')
    setSection('cell')
    inspect(true)
    setProgress(next === 'detail' ? 100 : 40)
    resetCamera()
  }
  function configure(next: Settings) {
    if (!valid(next)) return
    store.play(false)
    store.configurePack(next, next === c)
    if (next.s !== settings.s || next.p !== settings.p) {
      pick('')
      resetCamera()
    }
  }
  function changeMode(m: Mode) {
    store.configure({ ...simulation.settings, mode: m === 'rest' ? 'idle' : m })
  }
  function play(on: boolean) {
    if (touring) {
      if (!on) seek(tourClock.current)
      setTourRunning(on)
    } else store.play(on)
  }
  function resume() {
    if (tour === 45) return slide(0, true)
    play(!moving)
  }
  function slide(value: number | null, autoplay = false) {
    store.play(false)
    tourClock.current = value ?? 0
    setTourRunning(autoplay)
    resetCamera()
    seek(value)
  }
  function tick(seconds: number) {
    store.play(false)
    store.advance(seconds)
  }
  useLayoutEffect(() => {
    if (!active || !touring || !moving) return
    // The scene reads the clock every frame. React only publishes tenths of a second.
    let stamp = performance.now()
    let request = 0
    function advance(now: number) {
      const previous = tourClock.current
      const next = Math.min(45, previous + Math.max(0, now - stamp) / 1000)
      stamp = now
      tourClock.current = next
      if (Math.floor(next * 10) !== Math.floor(previous * 10)) seek(next)
      if (next < 45) request = requestAnimationFrame(advance)
    }
    function syncVisibility() {
      cancelAnimationFrame(request)
      stamp = performance.now()
      if (!document.hidden) request = requestAnimationFrame(advance)
    }
    document.addEventListener('visibilitychange', syncVisibility)
    syncVisibility()
    return () => {
      document.removeEventListener('visibilitychange', syncVisibility)
      cancelAnimationFrame(request)
    }
  }, [active, touring, moving])
  return {
    page,
    c,
    t,
    selected,
    g,
    group: gid(g),
    kit,
    inspecting,
    inspect,
    level,
    part,
    tools,
    adjust,
    select,
    resetCamera,
    spread,
    setProgress,
    simulating,
    history,
    cursor,
    setCursor: store.seek,
    changeMode,
    configure,
    chemistry: store.chemistry,
    channels,
    show,
    low,
    setLow,
    thickness,
    setThickness,
    balance: simulation.battery,
    simulation,
    measurement: observeBms(simulation),
    store,
    bmsView,
    speed,
    setSpeed: store.speed,
    complete,
    data,
    tour,
    tourClock,
    touring,
    slide,
    moving,
    resume,
    play,
    tick,
    switchPage,
    extract,
    open,
    fan,
    frame,
    setSection,
    mode,
  }
}
function createKit(
  active: boolean,
  level: string,
  t: ReturnType<typeof topology>,
  chem: Settings['chemistry'],
  mode: Mode,
) {
  if (!active) return new Kit()
  if (level === 'pack') return packKit(t, chem)
  if (level === 'micro') return porousKit(chem, mode)
  return cellKit(chem, level === 'layers')
}
export type Lab = ReturnType<typeof useLab>
