// Independently authored procedural teaching motorcycle. Metres, Y up, Z axle.
// No CAD imports, GLB files, V1 metadata or external textures are used.
import { protectionPoint, protectionRotation, protectionVector } from './protectionPlacement.ts'
import { vehicleDetails } from './vehicleDetails.ts'
export type Point = [number, number, number]
export type Presentation = 'assembled' | 'cutaway' | 'exploded'
export type RotationGroup = 'front' | 'rear'
export type MaterialKind = 'rubber' | 'alloy' | 'steel' | 'paint' | 'dark' | 'copper' | 'pcb' | 'gold' | 'cell' | 'orange' | 'signal' | 'red' | 'screen' | 'lamp' | 'enamel' | 'vinyl' | 'black' | 'glazing' | 'chrome' | 'road' | 'ruby' | 'lcd'
export type ShapeSpec =
  | import('./lion/surfaces').RoadShape
  | { kind: 'box'; size: Point; radius?: number }
  | { kind: 'cylinder'; radius: number; height: number; topRadius?: number }
  | { kind: 'torus'; radius: number; tube: number; arc?: number }
  | { kind: 'ring'; inner: number; outer: number; depth: number; holes?: number; start?: number; arc?: number }
  | { kind: 'tube'; points: Point[]; radius: number }
  | { kind: 'panel'; profile: [number, number][]; depth: number; bevel: number }
  | { kind: 'winding'; turns: number; length: number; radius: number }

export interface ModelPart {
  name: string; label: string; description: string; systemGroup: string
  position: Point; rotation: Point; shape: ShapeSpec; material: MaterialKind
  exterior?: boolean; opening?: 'seat' | 'left' | 'right' | 'front' | 'base' | 'deck'
  rotationGroup?: RotationGroup; cover?: boolean; explode: Point
}
export interface FlowRoute { id: string; kind: 'power' | 'signal'; points: Point[]; modes: ('drive' | 'charge')[] }
export interface ProceduralModel { parts: ModelPart[]; routes: FlowRoute[]; axles?: Record<RotationGroup,Point> }
export const GROUP_LABELS: Record<string, string> = {
  chassis: 'โครงรถและระบบช่วงล่าง', wheels: 'ล้อและระบบเบรก', battery: 'แบตเตอรี่ 8S2P',
  bms: 'BMS และเซนเซอร์เซลล์', inverter: 'Motor Controller / อินเวอร์เตอร์', motor: 'มอเตอร์',
  protection: 'ฟิวส์และคอนแทคเตอร์', vcu: 'VCU', charging: 'ชุดชาร์จและ DC-DC',
  controls: 'คันเร่ง จอ และไฟรถ', wiring: 'สายกำลังและ CAN', current: 'เซนเซอร์กระแส DC',
}
export const GROUP_CENTERS: Record<string, Point> = {
  chassis: [0, 0.53, 0], wheels: [0, 0.31, 0], battery: [-0.08, 0.49, 0], bms: [-0.08, 0.49, -0.235],
  inverter: [0.32, 0.57, 0], motor: [0.72, 0.31, 0], protection: protectionPoint([0.16, 0.46, 0.255]),
  vcu: [-0.42, 0.72, 0], charging: [0.27, 0.73, 0], controls: [-0.6, 0.94, 0],
  wiring: [0, 0.5, 0], current: [0.3, 0.54, 0.16],
}
export const WHEEL_CENTERS: Record<RotationGroup, Point> = { front: [-0.72, 0.31, 0], rear: [0.72, 0.31, 0] }
// Shared attachment coordinates keep mounts, controls and harness endpoints aligned.
export const ATTACHMENTS = {
  steeringLower: [-0.46, 0.794, 0], steeringUpper: [-0.515, 0.948, 0],
  barCenter: [-0.5, 1.015, 0], packPositive: [0.15, 0.636, 0.066],
  packNegative: [-0.352, 0.388, -0.066], inverterPositive: [0.43, 0.60, 0.15],
  inverterNegative: [0.32, 0.56, -0.15], vcuPlug: [-0.42, 0.712, -0.082],
  bmsPlug: [-0.08, 0.451, -0.272], inverterCan: [0.405, 0.57, -0.15],
  chargerInput: [0.29, 0.722, -0.098], chargerOutput: [0.29, 0.722, 0.098],
  fuseInput: protectionPoint([0.0675,0.466,0.255]), fuseOutput: protectionPoint([0.1325,0.466,0.255]),
  contactorInput: protectionPoint([0.205,0.4875,0.255]), contactorOutput: protectionPoint([0.255,0.4875,0.255]),
  contactorControl: protectionPoint([0.23,0.42,0.3]),
} satisfies Record<string, Point>

function buildModel(): ProceduralModel {
  const parts: ModelPart[] = [], routes: FlowRoute[] = []
  function add(group: string, name: string, label: string, position: Point, shape: ShapeSpec, material: MaterialKind, options: Partial<Pick<ModelPart, 'rotation' | 'rotationGroup' | 'cover' | 'explode' | 'description'>> = {}) {
    const center = group === 'protection' ? [0.16, 0.46, 0.255] : GROUP_CENTERS[group] ?? [0, 0.5, 0]
    parts.push({ name, label, systemGroup: group, position, shape, material, rotation: [0, 0, 0],
      description: `${label} — ${GROUP_LABELS[group]}`, explode: position.map((value, index) => (value - center[index]!) * 0.6) as Point, ...options })
  }
  function box(g: string, id: string, label: string, p: Point, size: Point, mat: MaterialKind, options: Parameters<typeof add>[6] = {}) {
    add(g, id, label, p, { kind: 'box', size, radius: Math.min(...size) * 0.15 }, mat, options)
  }
  function cylinder(g: string, id: string, label: string, p: Point, radius: number, height: number, mat: MaterialKind, options: Parameters<typeof add>[6] = {}) {
    add(g, id, label, p, { kind: 'cylinder', radius, height }, mat, options)
  }
  function tube(g: string, id: string, label: string, points: Point[], radius: number, mat: MaterialKind) {
    add(g, id, label, [0, 0, 0], { kind: 'tube', points, radius }, mat, { explode: [0, 0, 0] })
  }
  const axle: Point = [Math.PI / 2, 0, 0]
  // Tubular trellis frame, swingarm, fork stanchions and rear coil-over.
  for (const [side, z] of [[0, -0.14], [1, 0.14]] as const) {
    const forkZ = side === 0 ? -0.125 : 0.125
    const nodes: Point[] = [[-0.48, 0.85, z], [-0.38, 0.36, z], [0.28, 0.38, z], [0.36, 0.73, z], [-0.48, 0.85, z]]
    tube('chassis', `frame-loop-${side}`, 'โครงถักหลัก', nodes, 0.018, 'paint')
    tube('chassis', `frame-brace-${side}`, 'ค้ำยันโครงรถ', [[-0.48, 0.85, z], [0.28, 0.38, z]], 0.014, 'steel')
    tube('chassis', `subframe-${side}`, 'โครงท้ายรับเบาะ', [[0.18, 0.7, z], [0.78, 0.8, z * 0.6], [0.42, 0.58, z]], 0.014, 'steel')
    tube('chassis', `swingarm-${side}`, 'สวิงอาร์ม', [[0.23, 0.4, z], [0.48, 0.33, z], [0.72, 0.31, z]], 0.024, 'alloy')
    tube('chassis', `fork-upper-${side}`, 'แกนโช้คหน้า', [[-0.55, 0.84, forkZ], [-0.65, 0.48, forkZ]], 0.017, 'steel')
    tube('chassis', `fork-lower-${side}`, 'กระบอกโช้คหน้า', [[-0.63, 0.56, forkZ], [-0.72, 0.31, forkZ]], 0.024, 'dark')
    // Dropouts and spacers bridge the suspension to the fixed axles, not the tire.
    add('chassis', `front-dropout-${side}`, 'หูยึดเพลาล้อหน้า', [-0.72, 0.31, forkZ], { kind: 'ring', inner: 0.012, outer: 0.029, depth: 0.04 }, 'alloy')
    add('chassis', `rear-dropout-${side}`, 'หูยึดเพลามอเตอร์', [0.72, 0.31, z], { kind: 'ring', inner: 0.016, outer: 0.032, depth: 0.035 }, 'alloy')
    tube('chassis', `steering-frame-link-${side}`, 'ค้ำคอรถ', [[-0.48, 0.85, z], [-0.48, 0.85, 0]], 0.018, 'paint')
    tube('chassis', `lower-yoke-${side}`, 'แผงคอล่าง', [ATTACHMENTS.steeringLower, [-0.55, 0.84, forkZ]], 0.025, 'alloy')
    tube('chassis', `upper-fork-extension-${side}`, 'แกนโช้คถึงแผงคอบน', [[-0.55, 0.84, forkZ], [-0.52, 0.948, forkZ]], 0.017, 'steel')
    tube('chassis', `upper-yoke-${side}`, 'แผงคอบน', [ATTACHMENTS.steeringUpper, [-0.52, 0.948, forkZ]], 0.024, 'alloy')
    box('chassis', `footpeg-bracket-${side}`, 'ฐานพักเท้า', [0.18, 0.34, z * 1.6], [0.12, 0.025, 0.035], 'alloy')
    tube('chassis', `footpeg-frame-mount-${side}`, 'ขายึดพักเท้า', [[0.18, 0.38, z], [0.18, 0.34, z * 1.6]], 0.013, 'alloy')
    cylinder('chassis', `footpeg-${side}`, 'พักเท้า', [0.17, 0.35, z * 2], 0.014, 0.09, 'rubber', { rotation: axle })
  }
  for (const [i, x, y] of [[0, -0.38, 0.36], [1, 0.27, 0.39], [2, 0.31, 0.72]] as const) tube('chassis', `cross-brace-${i}`, 'คานเชื่อมซ้ายขวา', [[x, y, -0.14], [x, y, 0.14]], 0.015, 'alloy')
  tube('chassis', 'steering-head', 'คอรถ', [ATTACHMENTS.steeringLower, ATTACHMENTS.steeringUpper], 0.031, 'dark')
  cylinder('chassis', 'swingarm-pivot', 'แกนจุดหมุนสวิงอาร์ม', [0.23, 0.4, 0], 0.021, 0.33, 'steel', { rotation: axle })
  tube('chassis', 'swingarm-frame-mount', 'คานรับแกนสวิงอาร์ม', [[0.23, 0.4, -0.14], [0.28, 0.38, 0], [0.23, 0.4, 0.14]], 0.024, 'alloy')
  tube('chassis', 'shock-upper-mount', 'คานหูโช้คบน', [[0.36, 0.73, -0.14], [0.42, 0.7, -0.04], [0.36, 0.73, 0.14]], 0.018, 'steel')
  tube('chassis', 'shock-lower-mount', 'คานหูโช้คล่าง', [[0.31, 0.378, -0.14], [0.31, 0.42, -0.04], [0.31, 0.378, 0.14]], 0.018, 'alloy')
  tube('chassis', 'rear-shock-body', 'กระบอกโช้คหลัง', [[0.31, 0.42, -0.04], [0.42, 0.7, -0.04]], 0.021, 'alloy')
  const springPoints = Array.from({ length: 145 }, (_, i) => { const t = i / 144, a = t * Math.PI * 16; return [0.32 + t * 0.09 + Math.cos(a) * 0.032, 0.45 + t * 0.22, -0.04 + Math.sin(a) * 0.032] as Point })
  tube('chassis', 'rear-shock-spring', 'สปริงโช้คหลัง', springPoints, 0.0045, 'orange')
  for (const [id,x,y] of [[0,0.322,0.45],[1,0.408,0.67]] as const) cylinder('chassis', `shock-spring-seat-${id}`, 'จานรองสปริงโช้คหลัง', [x,y,-0.04], 0.039, 0.026, 'dark', { rotation: [0,0,-Math.atan2(0.11,0.28)] })
  tube('chassis', 'side-stand', 'ขาตั้งข้าง', [[0.13, 0.31, 0.15], [0.21, 0.025, 0.29]], 0.012, 'steel')
  tube('chassis', 'stand-pivot-bracket', 'หูพับขาตั้ง', [[0.13, 0.38, 0.14], [0.13, 0.31, 0.15]], 0.019, 'alloy')
  box('chassis', 'stand-foot', 'แผ่นขาตั้ง', [0.21, 0.018, 0.29], [0.065, 0.012, 0.045], 'dark')
  // Body panels are authored profiles, not boxes representing a complete bike.
  add('chassis', 'tank-cowl', 'ฝาครอบบน', [-0.18, 0.78, 0], { kind: 'panel', profile: [[-0.28,-0.04],[-0.2,0.1],[0.13,0.13],[0.28,0.02],[0.19,-0.08],[-0.19,-0.09]], depth: 0.3, bevel: 0.025 }, 'paint', { cover: true, explode: [0, 0.25, 0] })
  add('chassis', 'rider-seat', 'เบาะผู้ขับ', [0.26, 0.8, 0], { kind: 'panel', profile: [[-0.22,0],[-0.19,0.045],[0.2,0.07],[0.23,0.02],[0.16,-0.018],[-0.14,-0.025]], depth: 0.28, bevel: 0.025 }, 'rubber', { cover: true, explode: [0, 0.3, 0] })
  add('chassis', 'tail-cowl', 'ฝาครอบท้าย', [0.61, 0.78, 0], { kind: 'panel', profile: [[-0.15,0],[0.15,0.065],[0.2,0.035],[0.08,-0.035],[-0.12,-0.05]], depth: 0.18, bevel: 0.015 }, 'paint', { cover: true })
  for (const side of [-1, 1]) add('chassis', `side-panel-${side}`, 'แฟริ่งข้างแบตเตอรี่', [-0.12, 0.57, side * 0.173], { kind: 'panel', profile: [[-0.28,0.14],[0.18,0.13],[0.25,-0.06],[0.12,-0.2],[-0.21,-0.16]], depth: 0.012, bevel: 0.01 }, 'paint', { cover: true, explode: [0, 0, side * 0.3] })
  // Wheels, real separate tread blocks, spokes, brake rotors and fixed calipers.
  for (const wheel of ['front', 'rear'] as const) {
    const center = WHEEL_CENTERS[wheel], moving = { rotationGroup: wheel }
    add('wheels', `${wheel}-tire`, 'ยางล้อ', center, { kind: 'torus', radius: 0.246, tube: 0.058 }, 'rubber', moving)
    for (let i = 0; i < 56; i++) for (const side of [-1, 1]) {
      const angle = i * Math.PI * 2 / 56 + side * 0.02
      box('wheels', `${wheel}-tread-${i}-${side}`, 'ดอกยาง', [center[0] + Math.cos(angle) * 0.301, center[1] + Math.sin(angle) * 0.301, side * 0.025], [0.012, 0.026, 0.033], 'rubber', { ...moving, rotation: [0, 0, angle + side * 0.32] })
    }
    add('wheels', `${wheel}-rim`, 'ขอบล้ออัลลอย', center, { kind: 'ring', inner: 0.206, outer: 0.225, depth: 0.082 }, 'alloy', moving)
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI * 2 / 10
      box('wheels', `${wheel}-spoke-${i}`, 'ก้านล้อ', [center[0] + Math.cos(a) * 0.15, center[1] + Math.sin(a) * 0.15, 0], [0.14, 0.017, 0.036], 'alloy', { ...moving, rotation: [0, 0, a] })
    }
    if (wheel === 'rear') add('wheels', 'rear-hub', 'วงยึดมอเตอร์กับล้อ', center, { kind: 'ring', inner: 0.146, outer: 0.158, depth: 0.09 }, 'dark', moving)
    else cylinder('wheels', 'front-hub', 'ดุมล้อหน้า', center, 0.044, 0.09, 'dark', { ...moving, rotation: axle })
    if (wheel === 'front') {
      cylinder('wheels', 'front-fixed-axle', 'เพลาล้อหน้าคงที่', center, 0.012, 0.32, 'steel', { rotation: axle })
      for (const side of [-1, 1]) {
        add('wheels', `front-axle-spacer-${side}`, 'บูชรองดุมล้อหน้า', [center[0], center[1], side * 0.075], { kind: 'ring', inner: 0.012, outer: 0.023, depth: 0.062 }, 'steel')
        cylinder('wheels', `front-axle-nut-${side}`, 'น็อตเพลาล้อหน้า', [center[0], center[1], side * 0.151], 0.019, 0.017, 'alloy', { rotation: axle })
      }
      add('wheels', 'front-spoke-carrier', 'หน้าแปลนเชื่อมดุมและก้านล้อ', center, { kind: 'ring', inner: 0.035, outer: 0.092, depth: 0.036 }, 'alloy', moving)
    }
    // The carrier spans the axial gap between the rim spokes and brake rotor.
    add('wheels', `${wheel}-disc-carrier`, 'หน้าแปลนยึดจานเบรก', [center[0], center[1], 0.05], { kind: 'ring', inner: wheel === 'front' ? 0.035 : 0.138, outer: wheel === 'front' ? 0.095 : 0.157, depth: 0.072 }, 'alloy', moving)
    add('wheels', `${wheel}-brake-disc`, 'จานเบรกเจาะรู', [center[0], center[1], 0.086], { kind: 'ring', inner: 0.076, outer: 0.166, depth: 0.004, holes: 18 }, 'steel', moving)
    box('wheels', `${wheel}-brake-caliper`, 'คาลิเปอร์เบรก', [center[0] + 0.12, center[1] + 0.09, 0.1], [0.065, 0.095, 0.039], 'dark')
    tube('wheels', `${wheel}-caliper-mount`, 'ขายึดคาลิเปอร์กับช่วงล่าง', wheel === 'front'
      ? [[-0.684, 0.41, 0.125], [-0.64, 0.42, 0.13], [-0.6, 0.4, 0.1]]
      : [[0.72, 0.31, 0.14], [0.81, 0.33, 0.14], [0.84, 0.4, 0.1]], 0.012, 'alloy')
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3
      const boltRadius = wheel === 'front' ? 0.085 : 0.145
      cylinder('wheels', `${wheel}-disc-bolt-${i}`, 'สกรูจานเบรก', [center[0] + Math.cos(a) * boltRadius, center[1] + Math.sin(a) * boltRadius, 0.091], 0.005, 0.008, 'steel', { ...moving, rotation: axle })
    }
  }
  // 16 independent cell cans, caps, isolation rings and group busbars (8S2P).
  box('battery', 'pack-tray', 'ถาดแบตเตอรี่', [-0.08, 0.36, 0], [0.52, 0.018, 0.295], 'alloy')
  for (const side of [-1, 1]) box('battery', `pack-side-${side}`, 'ผนังกล่องแบตเตอรี่', [-0.08, 0.49, side * 0.15], [0.52, 0.24, 0.008], 'dark', { cover: true, explode: [0, 0, side * 0.22] })
  for (const side of [-1, 1]) box('battery', `pack-end-${side}`, 'ผนังหัวท้ายแบตเตอรี่', [-0.08 + side * 0.26, 0.49, 0], [0.008, 0.25, 0.3], 'dark', { cover: true, explode: [side * 0.17, 0, 0] })
  box('battery', 'pack-lid', 'ฝาบนแบตเตอรี่', [-0.08, 0.62, 0], [0.53, 0.012, 0.31], 'alloy', { cover: true, explode: [0, 0.25, 0] })
  for (let g = 0; g < 8; g++) {
    const x = -0.29 + g * 0.06
    for (let p = 0; p < 2; p++) {
      const z = p === 0 ? -0.066 : 0.066, id = `cell-${g + 1}-${p + 1}`
      cylinder('battery', id, `เซลล์ G${g + 1} P${p + 1}`, [x, 0.485, z], 0.025, 0.2, 'cell')
      for (const side of [-1, 1]) cylinder('battery', `${id}-cap-${side}`, 'ฝาเซลล์โลหะ', [x, 0.485 + side * 0.101, z], 0.024, 0.004, 'steel')
      cylinder('battery', `${id}-positive`, 'ขั้วบวกเซลล์', [x, 0.592, z], 0.01, 0.008, 'gold')
      add('battery', `${id}-seal`, 'ฉนวนรอบขั้วเซลล์', [x, 0.591, z], { kind: 'torus', radius: 0.018, tube: 0.0025 }, 'rubber', { rotation: axle })
    }
    box('battery', `parallel-bus-${g}`, 'บัสบาร์คู่ขนาน', [x, 0.601, 0], [0.018, 0.004, 0.15], 'copper', { explode: [0, 0.1, 0] })
    box('battery', `negative-bus-${g}`, 'บัสบาร์คู่ขนานขั้วลบ', [x, 0.379, 0], [0.018, 0.004, 0.15], 'copper', { explode: [0, -0.08, 0] })
    if (g < 7) tube('battery', `series-bridge-${g}`, 'สะพานจากขั้วบวกกลุ่มนี้ไปขั้วลบกลุ่มถัดไป', [[x,0.601,0.066],[x+0.015,0.605,0.106],[x+0.03,0.605,0.118],[x+0.03,0.59,0.118],[x+0.03,0.4,0.118],[x+0.03,0.384,0.118],[x+0.045,0.379,0.106],[x+0.06,0.379,0.066]], 0.003, 'copper')
  }
  // BMS board: monitor IC, eight balancing stages, sense connector and sensors.
  box('bms', 'bms-case', 'ฝาครอบ BMS', [-0.08, 0.49, -0.235], [0.28, 0.14, 0.025], 'dark', { cover: true, explode: [0, 0, -0.16] })
  box('bms', 'bms-board', 'แผงวงจร BMS', [-0.08, 0.49, -0.24], [0.26, 0.125, 0.004], 'pcb')
  box('bms', 'bms-monitor-ic', 'IC ตรวจเซลล์', [-0.12, 0.49, -0.247], [0.038, 0.038, 0.009], 'dark')
  for (let i = 0; i < 8; i++) {
    const x = -0.18 + i * 0.028
    box('bms', `balance-resistor-${i}`, `วงจรบาลานซ์ G${i + 1}`, [x, 0.525, -0.248], [0.018, 0.012, 0.01], 'steel')
    box('bms', `sense-pin-${i}`, `ขา Sense G${i + 1}`, [x, 0.451, -0.25], [0.006, 0.018, 0.006], 'gold')
    const cellX = -0.29 + i * 0.06
    tube('bms', `sense-lead-${i}`, 'สายตรวจแรงดันเซลล์', [[x,0.451,-0.252],[x,0.451,-0.271],[x,0.575,-0.273],[cellX,0.612,-0.19],[cellX,0.612,-0.17],[cellX,0.612,-0.15],[cellX,0.612,-0.13],[cellX,0.603,-0.066]], 0.0015, 'signal')
  }
  for (let i = 0; i < 3; i++) {
    const x = -0.24 + i * 0.14
    cylinder('bms', `temperature-sensor-${i}`, 'หัววัดอุณหภูมิ', [x, 0.51, 0.095], 0.005, 0.02, 'dark')
    tube('bms', `temperature-wire-${i}`, 'สายหัววัดอุณหภูมิ', [[x,0.51,0.095],[x,0.58,0.105],[x,0.608,0.11],[x,0.61,0.08],[x,0.612,0.02],[x,0.612,-0.08],[x,0.612,-0.12],[x,0.612,-0.14],[x,0.612,-0.16],[x,0.612,-0.19],[-0.1,0.575,-0.275],[-0.1,0.44,-0.252]], 0.0013, 'signal')
  }
  // Inverter enclosure, finned baseplate, DC-link capacitors and six switches.
  box('inverter', 'inverter-base', 'ฐานระบายความร้อนอินเวอร์เตอร์', [0.32, 0.53, 0], [0.25, 0.022, 0.24], 'alloy')
  box('inverter', 'inverter-cover', 'ฝาครอบอินเวอร์เตอร์', [0.32, 0.615, 0], [0.25, 0.12, 0.24], 'dark', { cover: true, explode: [0, 0.2, 0] })
  box('inverter', 'inverter-pcb', 'แผงควบคุมอินเวอร์เตอร์', [0.32, 0.55, 0], [0.23, 0.004, 0.21], 'pcb')
  for (let i = 0; i < 13; i++) box('inverter', `heatsink-fin-${i}`, 'ครีบระบายความร้อน', [0.212 + i * 0.018, 0.503, 0], [0.006, 0.035, 0.22], 'alloy')
  for (let i = 0; i < 4; i++) cylinder('inverter', `dc-link-cap-${i}`, 'ตัวเก็บประจุ DC-link', [0.25 + i * 0.045, 0.58, -0.065], 0.016, 0.055, 'dark')
  for (let phase = 0; phase < 3; phase++) {
    for (let side = 0; side < 2; side++) box('inverter', `switch-${phase}-${side}`, `${['U','V','W'][phase]} ${side ? 'Low-side' : 'High-side'}`, [0.25 + phase * 0.065, 0.568, 0.015 + side * 0.05], [0.038, 0.018, 0.032], 'dark')
    cylinder('inverter', `phase-terminal-${phase}`, `ขั้วเฟส ${['U','V','W'][phase]}`, [0.25 + phase * 0.065, 0.56, 0.128], 0.009, 0.025, 'gold', { rotation: axle })
  }
  // Outer-rotor PMSM hub: stationary axle/core and rotating shell/magnets.
  const motor: Point = [0.72, 0.31, 0]
  add('motor', 'hub-fixed-axle', 'เพลาคงที่แบบช่องสายไฟ', motor, { kind: 'ring', inner: 0.009, outer: 0.016, depth: 0.35 }, 'steel', { explode: [0, 0, -0.23] })
  add('motor', 'hub-stator-carrier', 'หน้าแปลนยึดสเตเตอร์กับเพลาคงที่', motor, { kind: 'ring', inner: 0.016, outer: 0.046, depth: 0.024 }, 'alloy')
  add('motor', 'hub-stator-core', 'แกนสเตเตอร์', motor, { kind: 'ring', inner: 0.026, outer: 0.083, depth: 0.075 }, 'steel')
  add('motor', 'hub-rotor-shell', 'เปลือกโรเตอร์หมุน', motor, { kind: 'ring', inner: 0.136, outer: 0.15, depth: 0.1 }, 'alloy', { rotationGroup: 'rear', explode: [0, 0, 0.28] })
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6
    box('motor', `stator-tooth-${i}`, 'ฟันสเตเตอร์', [0.72 + Math.cos(a) * 0.099, 0.31 + Math.sin(a) * 0.099, 0], [0.041, 0.023, 0.075], 'steel', { rotation: [0, 0, a] })
    add('motor', `winding-${['u','v','w'][i % 3]}-${i}`, `ขดลวดเฟส ${['U','V','W'][i % 3]}`, [0.72 + Math.cos(a) * 0.1, 0.31 + Math.sin(a) * 0.1, 0], { kind: 'winding', turns: 7, length: 0.032, radius: 0.015 }, 'copper', { rotation: [0, 0, a], explode: [Math.cos(a) * 0.055, Math.sin(a) * 0.055, 0] })
  }
  for (let i = 0; i < 8; i++) add('motor', `hub-magnet-${i}`, `แม่เหล็กโรเตอร์ ${i % 2 ? 'S' : 'N'}`, motor, { kind: 'ring', inner: 0.125, outer: 0.137, depth: 0.073, start: i * Math.PI / 4, arc: Math.PI / 4 * 0.78 }, i % 2 ? 'steel' : 'red', { rotationGroup: 'rear', explode: [0, 0, 0.2] })
  for (const side of [-1, 1]) {
    add('motor', `hub-cover-${side}`, 'ฝาข้างมอเตอร์', [0.72, 0.31, side * 0.054], { kind: 'ring', inner: 0.028, outer: 0.15, depth: 0.012 }, 'dark', { rotationGroup: 'rear', cover: true, explode: [0, 0, side * 0.35] })
    add('motor', `hub-bearing-${side}`, 'ตลับลูกปืน', [0.72, 0.31, side * 0.054], { kind: 'ring', inner: 0.016, outer: 0.028, depth: 0.012 }, 'steel', { explode: [0, 0, side * 0.16] })
    add('motor', `rear-axle-spacer-${side}`, 'บูชเพลาถึงสวิงอาร์ม', [0.72, 0.31, side * 0.092], { kind: 'ring', inner: 0.016, outer: 0.024, depth: 0.065 }, 'steel')
    add('motor', `rear-axle-locknut-${side}`, 'น็อตล็อกเพลามอเตอร์', [0.72, 0.31, side * 0.165], { kind: 'ring', inner: 0.016, outer: 0.026, depth: 0.016 }, 'alloy')
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4
      cylinder('motor', `cover-bolt-${side}-${i}`, 'สกรูฝามอเตอร์', [0.72 + Math.cos(a) * 0.13, 0.31 + Math.sin(a) * 0.13, side * 0.066], 0.004, 0.012, 'steel', { rotation: axle, rotationGroup: 'rear', cover: true, explode: [0, 0, side * 0.37] })
    }
  }
  box('motor', 'rotor-hall-sensor', 'เซนเซอร์ตำแหน่งโรเตอร์', [0.72, 0.425, -0.036], [0.02, 0.015, 0.008], 'pcb')
  // Fuse, contactor with separate contacts/coil, shunt and current sensor.
  // Face-on assembly coordinates are installed into the under-seat bay below.
  // One common backplate keeps this assembly mechanically supported, including
  // when the chassis is hidden by subsystem isolation or overview trays.
  box('protection', 'protection-backplate', 'แผ่นฐานยึดฟิวส์และคอนแทคเตอร์', [0.16, 0.417, 0.217], [0.24, 0.15, 0.018], 'alloy', { explode: [0,0,-0.1] })
  for (const [id,x,y] of [['fuse-left',0.075,0.44],['fuse-right',0.125,0.44],['relay',0.14,0.4],['resistor-left',0.14,0.37],['resistor-right',0.18,0.37]] as const) {
    cylinder('protection', `protection-standoff-${id}`, 'เสารองอุปกรณ์บนแผ่นฐาน', [x,y,0.236], 0.008, 0.04, 'alloy', { rotation: axle })
  }
  for (const [id,x,y] of [[0,0.055,0.355],[1,0.265,0.355],[2,0.055,0.479],[3,0.265,0.479]] as const) cylinder('protection', `protection-plate-bolt-${id}`, 'สกรูแผ่นฐานชุดป้องกัน', [x,y,0.228], 0.005, 0.012, 'steel', { rotation: axle })
  box('protection', 'fuse-holder', 'ฐานฟิวส์หลัก', [0.1, 0.44, 0.255], [0.09, 0.035, 0.04], 'dark')
  cylinder('protection', 'main-fuse', 'ฟิวส์หลัก', [0.1, 0.466, 0.255], 0.009, 0.065, 'steel', { rotation: [0, 0, Math.PI / 2] })
  box('protection', 'contactor-case', 'ฝาครอบคอนแทคเตอร์', [0.23, 0.43, 0.255], [0.08, 0.08, 0.07], 'dark', { cover: true, explode: [0, 0.16, 0] })
  cylinder('protection', 'contactor-coil', 'ขดลวดคอนแทคเตอร์', [0.23, 0.42, 0.255], 0.024, 0.04, 'copper')
  box('protection', 'contactor-bridge', 'สะพานหน้าสัมผัส', [0.23, 0.455, 0.255], [0.055, 0.007, 0.018], 'copper')
  for (const side of [-1, 1]) cylinder('protection', `contactor-terminal-${side}`, 'ขั้วคอนแทคเตอร์', [0.23 + side * 0.025, 0.475, 0.255], 0.007, 0.025, 'gold')
  box('protection', 'precharge-relay', 'รีเลย์พรีชาร์จ', [0.14, 0.4, 0.255], [0.035, 0.03, 0.035], 'dark')
  cylinder('protection', 'precharge-resistor', 'ตัวต้านทานพรีชาร์จ', [0.16, 0.37, 0.255], 0.008, 0.055, 'alloy', { rotation: [0, 0, Math.PI / 2] })
  tube('protection', 'precharge-bypass', 'วงจรพรีชาร์จขนานหน้าสัมผัสหลัก', [[0.205,0.475,0.255],[0.14,0.41,0.255],[0.135,0.37,0.255],[0.19,0.37,0.255],[0.255,0.475,0.255]], 0.002, 'orange')
  add('current', 'current-sensor-core', 'แกนเซนเซอร์กระแสแบบช่องลอด', [0.3, 0.54, 0.16], { kind: 'ring', inner: 0.008, outer: 0.022, depth: 0.025 }, 'dark', { rotation: [0, Math.PI / 2, 0] })
  box('current', 'current-sensor-pcb', 'แผงเซนเซอร์กระแส', [0.3, 0.56, 0.16], [0.045, 0.004, 0.04], 'pcb')
  tube('current', 'current-sensor-busbar', 'บัสบาร์ที่วัดกระแส', [[0.27, 0.54, 0.16], [0.33, 0.54, 0.16]], 0.006, 'copper')
  // VCU, charging electronics and low-voltage DC-DC.
  for (const [group, prefix, center, size] of [
    ['vcu', 'vcu', [-0.42, 0.72, 0], [0.13, 0.055, 0.12]],
    ['charging', 'charger', [0.29, 0.73, 0], [0.19, 0.065, 0.16]],
    ['charging', 'dcdc', [0.49, 0.67, 0], [0.1, 0.045, 0.11]],
  ] as [string, string, Point, Point][]) {
    box(group, `${prefix}-case`, `ฝาครอบ ${prefix.toUpperCase()}`, center, size, 'dark', { cover: true, explode: [0, 0.15, 0] })
    box(group, `${prefix}-board`, `แผงวงจร ${prefix.toUpperCase()}`, [center[0], center[1] - 0.015, center[2]], [size[0] * 0.9, 0.004, size[2] * 0.9], 'pcb')
    box(group, `${prefix}-processor`, 'หน่วยประมวลผล/ควบคุม', [center[0], center[1] - 0.005, 0], [0.035, 0.015, 0.035], 'dark')
    for (let i = 0; i < 8; i++) box(group, `${prefix}-pin-${i}`, 'ขาสัญญาณคอนเนกเตอร์', [center[0] - size[0] * 0.35 + i * size[0] * 0.1, center[1] - 0.008, size[2] * 0.48], [0.004, 0.006, 0.018], 'gold')
    for (let i = 0; i < 5; i++) box(group, `${prefix}-fin-${i}`, 'ครีบระบายความร้อน', [center[0] - size[0] * 0.35 + i * size[0] * 0.175, center[1] + size[1] * 0.5, 0], [0.005, 0.014, size[2] * 0.85], 'alloy', { cover: true })
  }
  cylinder('charging', 'charge-socket', 'ช่องชาร์จ', [0.61, 0.73, -0.15], 0.031, 0.018, 'dark', { rotation: axle })
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; cylinder('charging', `charge-pin-${i}`, 'ขั้วพอร์ตชาร์จ', [0.61 + Math.cos(a) * 0.017, 0.73 + Math.sin(a) * 0.017, -0.163], 0.003, 0.012, 'gold', { rotation: axle }) }
  // Rider controls, instrument screen, lamps, brake levers and mirrors.
  tube('controls', 'handlebar', 'แฮนด์ช่วงกลาง', [[-0.5, 1.015, -0.16], ATTACHMENTS.barCenter, [-0.5, 1.015, 0.16]], 0.013, 'steel')
  for (const side of [-1, 1]) {
    tube('controls', `bar-riser-${side}`, 'ตุ๊กตายึดแฮนด์', [[-0.515, 0.948, side * 0.05], [-0.5, 1.015, side * 0.05]], 0.016, 'alloy')
    box('controls', `bar-clamp-${side}`, 'ประกับล็อกแฮนด์', [-0.5, 1.015, side * 0.05], [0.045, 0.04, 0.035], 'alloy')
    tube('controls', `bar-bend-${side}`, 'ส่วนโค้งแฮนด์', [[-0.5, 1.015, side * 0.16], [-0.52, 1.005, side * 0.2], [-0.54, 0.99, side * 0.24]], 0.013, 'steel')
    cylinder('controls', `bar-end-tube-${side}`, 'แกนปลายแฮนด์', [-0.54, 0.99, side * 0.3], 0.013, 0.124, 'steel', { rotation: axle })
    cylinder('controls', `grip-${side}`, side === 1 ? 'ปลอกคันเร่ง' : 'ปลอกแฮนด์ซ้าย', [-0.54, 0.99, side * 0.3], 0.022, 0.12, 'rubber', { rotation: axle })
    for (let i = 0; i < 9; i++) add('controls', `grip-rib-${side}-${i}`, 'ร่องปลอกแฮนด์', [-0.54, 0.99, side * (0.248 + i * 0.013)], { kind: 'torus', radius: 0.022, tube: 0.0015 }, 'dark')
    cylinder('controls', `bar-end-weight-${side}`, 'ตุ้มปลายแฮนด์', [-0.54, 0.99, side * 0.367], 0.024, 0.018, 'dark', { rotation: axle })
    box('controls', `lever-perch-${side}`, 'ประกับก้านเบรกและสวิตช์', [-0.54, 0.996, side * 0.225], [0.047, 0.036, 0.045], 'dark')
    box('controls', `brake-master-${side}`, 'แม่ปั๊มเบรก', [-0.57, 1.005, side * 0.225], [0.04, 0.034, 0.04], 'alloy')
    cylinder('controls', `lever-pivot-${side}`, 'สลักก้านเบรก', [-0.587, 0.997, side * 0.233], 0.007, 0.038, 'steel')
    tube('controls', `brake-lever-${side}`, 'ก้านเบรก', [[-0.587, 0.997, side * 0.233], [-0.615, 0.991, side * 0.27], [-0.616, 0.985, side * 0.345]], 0.006, 'alloy')
    tube('controls', `mirror-arm-${side}`, 'ก้านกระจก', [[-0.57, 1.016, side * 0.225], [-0.59, 1.12, side * 0.29], [-0.59, 1.14, side * 0.33]], 0.005, 'steel')
    box('controls', `mirror-${side}`, 'กระจกมองหลัง', [-0.59, 1.15, side * 0.35], [0.026, 0.07, 0.1], 'steel', { rotation: [0, side * 0.3, 0.2] })
    tube('controls', `display-mount-${side}`, 'ขายึดหน้าจอ', [[-0.5, 1.015, side * 0.05], [-0.57, 1.045, side * 0.05]], 0.008, 'dark')
    tube('controls', `headlight-mount-${side}`, 'ขายึดโคมไฟหน้ากับแผงคอ', [[-0.55, 0.84, side * 0.125], [-0.6, 0.84, side * 0.05]], 0.012, 'alloy')
  }
  box('controls', 'display-housing', 'กรอบหน้าจอ', [-0.58, 1.055, 0], [0.07, 0.025, 0.16], 'dark', { rotation: [0, 0, -0.35] })
  box('controls', 'display-glass', 'หน้าจอข้อมูลรถ', [-0.57520, 1.06815, 0], [0.057, 0.003, 0.14], 'screen', { rotation: [0, 0, -0.35] })
  cylinder('controls', 'headlight-case', 'โคมไฟหน้า', [-0.63, 0.84, 0], 0.062, 0.075, 'dark', { rotation: [0, 0, Math.PI / 2] })
  cylinder('controls', 'headlight-lens', 'เลนส์ไฟหน้า', [-0.67, 0.84, 0], 0.055, 0.006, 'lamp', { rotation: [0, 0, Math.PI / 2] })
  box('controls', 'tail-light', 'ไฟท้าย', [0.81, 0.81, 0], [0.014, 0.025, 0.14], 'red')
  tube('wiring', 'front-brake-line', 'สายเบรกหน้า', [[-0.58, 1.005, 0.245], [-0.61, 0.94, 0.18], [-0.59, 0.79, 0.16], [-0.655, 0.57, 0.16], [-0.65, 0.44, 0.155], [-0.6, 0.42, 0.12]], 0.003, 'dark')
  tube('wiring', 'rear-brake-line', 'สายเบรกหลัง', [[-0.58, 1.005, -0.245], [-0.56, 0.91, -0.23], [-0.43, 0.76, -0.225], [-0.36, 0.39, -0.225], [0.26, 0.35, -0.225], [0.38, 0.45, -0.225], [0.52, 0.68, -0.22], [0.6, 0.69, 0], [0.62, 0.68, 0.22], [0.8, 0.46, 0.22], [0.84, 0.42, 0.12]], 0.003, 'dark')
  // Harness routes are newly authored in this model's metre/Y-up coordinates.
  function route(id: string, label: string, kind: FlowRoute['kind'], points: Point[], modes: FlowRoute['modes'] = ['drive'], radius = kind === 'power' ? 0.006 : 0.0025) {
    routes.push({ id, kind, points, modes }); tube('wiring', `harness-${id}`, label, points, radius, kind === 'power' ? 'orange' : 'signal')
  }
  route('battery-fuse', 'สายแบตเตอรี่ไปฟิวส์ในช่องใต้เบาะ', 'power', [ATTACHMENTS.packPositive,[0.15,0.635,0.13],[0.165,0.651,0.14],[0.17,0.7,0.14],[0.17,0.735,0.13],[0.17,0.735,-0.11],[0.156,0.714,-0.12],ATTACHMENTS.fuseInput], ['drive'], 0.004)
  route('fuse-contactor', 'สายฟิวส์ไปคอนแทคเตอร์', 'power', [ATTACHMENTS.fuseOutput,[0.17,0.702,-0.018],[0.17,0.702,0.02],ATTACHMENTS.contactorInput], ['drive'], 0.004)
  route('contactor-inverter', 'สายคอนแทคเตอร์ผ่านเซนเซอร์กระแสไปอินเวอร์เตอร์', 'power', [ATTACHMENTS.contactorOutput,[0.184,0.687,0.13],[0.184,0.59,0.18],[0.235,0.54,0.18],[0.245,0.54,0.16],[0.27,0.54,0.16],[0.3,0.54,0.16],[0.33,0.54,0.16],[0.355,0.54,0.16],[0.4,0.58,0.2],ATTACHMENTS.inverterPositive])
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3, x = 0.72 + Math.cos(a) * 0.004, y = 0.31 + Math.sin(a) * 0.004
    route(`phase-${i}`, `สายเฟส ${['U','V','W'][i]} ผ่านช่องเพลาคงที่`, 'power', [[0.25+i*0.065,0.56,0.1405],[0.25+i*0.065,0.55,0.19+i*0.014],[0.45,0.47,0.22+i*0.014],[0.52,0.36,0.22+i*0.014],[0.65,0.315,0.22+i*0.014],[x,y,0.21],[x,y,0.181]], ['drive'], 0.003)
  }
  route('dc-return', 'สายกลับ DC ไปขั้วลบแบตเตอรี่', 'power', [ATTACHMENTS.inverterNegative,[0.32,0.56,-0.24],[0.15,0.35,-0.24],[-0.33,0.34,-0.24],[-0.38,0.365,-0.17],ATTACHMENTS.packNegative])
  route('can-bms-vcu', 'สาย CAN ระหว่าง BMS และ VCU', 'signal', [ATTACHMENTS.bmsPlug,[-0.18,0.43,-0.29],[-0.4,0.55,-0.29],[-0.5,0.7,-0.2],[-0.49,0.712,-0.11],ATTACHMENTS.vcuPlug], ['drive','charge'])
  route('can-vcu-inverter', 'สาย CAN ระหว่าง VCU และอินเวอร์เตอร์', 'signal', [ATTACHMENTS.vcuPlug,[-0.49,0.71,-0.12],[-0.49,0.755,-0.235],[-0.25,0.755,-0.235],[0.17,0.71,-0.235],[0.405,0.65,-0.23],ATTACHMENTS.inverterCan], ['drive','charge'])
  route('throttle-vcu', 'สัญญาณคันเร่ง', 'signal', [[-0.54,0.996,0.225],[-0.51,0.985,0.16],[-0.47,0.93,0.16],[-0.43,0.88,0.19],[-0.5,0.77,0.21],[-0.51,0.7,0.16],[-0.51,0.69,-0.1],ATTACHMENTS.vcuPlug])
  route('hall-inverter', 'สัญญาณตำแหน่งโรเตอร์ผ่านช่องเพลา', 'signal', [[0.72,0.31,-0.181],[0.72,0.31,-0.22],[0.58,0.35,-0.23],[0.48,0.47,-0.23],ATTACHMENTS.inverterCan])
  route('charge-input', 'สายพอร์ตเข้าชุดชาร์จ', 'power', [[0.61,0.73,-0.17],[0.55,0.69,-0.22],[0.29,0.69,-0.2],ATTACHMENTS.chargerInput], ['charge'])
  route('charger-battery', 'สายชาร์จเข้าขั้วบวกแบตเตอรี่', 'power', [ATTACHMENTS.chargerOutput,[0.29,0.7,0.225],[0.18,0.69,0.225],[0.179,0.69,0.12],[0.15,0.663,0.066],ATTACHMENTS.packPositive], ['charge'])
  route('charge-return', 'สายกลับจากขั้วลบแบตเตอรี่ไปชุดชาร์จ', 'power', [ATTACHMENTS.packNegative,[-0.38,0.365,-0.17],[-0.43,0.39,-0.215],[-0.43,0.57,-0.215],[-0.43,0.68,-0.215],[-0.35,0.7,-0.215],[-0.3,0.7,-0.215],[-0.08,0.7,-0.215],[0.14,0.7,-0.215],[0.18,0.7,-0.215],[0.34,0.7,-0.18],[0.34,0.722,-0.098]], ['charge'])
  route('bms-contactor', 'สัญญาณควบคุมคอนแทคเตอร์', 'signal', [ATTACHMENTS.bmsPlug,[-0.1,0.41,-0.29],[-0.1,0.325,-0.2],[0.16,0.325,-0.2],[0.19,0.39,-0.19],[0.188,0.64,-0.19],[0.18,0.69,-0.14],[0.17,0.74,-0.13],[0.11,0.75,0],ATTACHMENTS.contactorControl])
  route('dcdc-low-voltage', 'สายไฟแรงดันต่ำจาก DC-DC ไปจอ', 'signal', [[0.49,0.662,0.08],[0.45,0.7,0.235],[0.15,0.74,0.235],[-0.43,0.78,0.235],[-0.49,0.89,0.18],[-0.53,1.025,0.09],[-0.58,1.045,0.06]], ['drive','charge'])
  route('current-bms', 'สัญญาณเซนเซอร์กระแส', 'signal', [[0.3,0.56,0.185],[0.3,0.52,0.235],[0.1,0.325,0.235],[-0.12,0.325,0.22],[-0.15,0.325,-0.23],[-0.15,0.41,-0.29],ATTACHMENTS.bmsPlug], ['drive','charge'])

  // Visible feedthroughs and brackets terminate the harness on real components.
  function socket(group: string, id: string, p: Point, axis: 'x' | 'y' | 'z' = 'z', sign = Math.sign(p[2]) || 1) {
    const center = [...p] as Point, index = axis === 'x' ? 0 : axis === 'y' ? 1 : 2
    center[index] -= sign * 0.015
    add(group, id, 'ขั้วต่อและยางกันสาย', center, { kind: 'ring', inner: 0.007, outer: 0.014, depth: 0.03 }, 'rubber', { rotation: axis === 'x' ? [0,Math.PI/2,0] : axis === 'y' ? axle : [0,0,0] })
  }
  socket('battery', 'pack-positive-gland', ATTACHMENTS.packPositive, 'y', 1)
  socket('battery', 'pack-negative-gland', ATTACHMENTS.packNegative, 'x', -1)
  tube('battery', 'pack-positive-internal', 'สายขั้วบวกภายในกล่อง', [[0.13,0.601,0.066],[0.15,0.61,0.066],ATTACHMENTS.packPositive], 0.005, 'copper')
  tube('battery', 'pack-negative-internal', 'สายขั้วลบภายในกล่อง', [[-0.29,0.379,-0.066],[-0.33,0.388,-0.066],ATTACHMENTS.packNegative], 0.005, 'copper')
  socket('inverter', 'inverter-dc-positive', ATTACHMENTS.inverterPositive)
  socket('inverter', 'inverter-dc-negative', ATTACHMENTS.inverterNegative)
  socket('inverter', 'inverter-can-plug', ATTACHMENTS.inverterCan)
  socket('vcu', 'vcu-can-plug', ATTACHMENTS.vcuPlug)
  socket('bms', 'bms-harness-plug', ATTACHMENTS.bmsPlug)
  socket('charging', 'charger-input-plug', ATTACHMENTS.chargerInput)
  socket('charging', 'charger-output-plug', ATTACHMENTS.chargerOutput)
  socket('charging', 'charger-return-plug', [0.34,0.722,-0.098])
  socket('charging', 'dcdc-output-plug', [0.49,0.662,0.08])
  socket('protection', 'contactor-control-plug', [0.23,0.42,0.3])
  for (const side of [-1, 1]) {
    add('motor', `motor-cable-gland-${side}`, 'ยางร้อยสายที่ปลายเพลาคงที่', [0.72,0.31,side*0.18], { kind: 'ring', inner: 0.008, outer: 0.018, depth: 0.012 }, 'rubber')
    box('chassis', `pack-support-${side}`, 'ฐานรองถาดแบตเตอรี่', [-0.08,0.348,side*0.14], [0.52,0.018,0.035], 'alloy')
    tube('chassis', `pack-support-link-${side}`, 'ขายึดฐานแบตเตอรี่กับโครง', [[-0.38,0.36,side*0.14],[-0.3,0.348,side*0.14],[0.17,0.348,side*0.14],[0.28,0.38,side*0.14]], 0.012, 'alloy')
    tube('chassis', `inverter-mount-${side}`, 'ขายึดอินเวอร์เตอร์กับโครง', [[0.28,0.38,side*0.14],[0.32,0.47,side*0.13],[0.32,0.53,side*0.11]], 0.013, 'alloy')
    tube('chassis', `charger-mount-${side}`, 'ขายึดชุดชาร์จกับโครงท้าย', [[0.18,0.7,side*0.14],[0.29,0.69,side*0.07],[0.29,0.71,side*0.07]], 0.009, 'alloy')
    tube('chassis', `vcu-mount-${side}`, 'ขายึด VCU กับโครงหน้า', [[-0.48,0.85,side*0.14],[-0.47,0.73,side*0.06],[-0.42,0.7,side*0.05]], 0.009, 'alloy')
    tube('chassis', `seat-support-${side}`, 'ขายึดเบาะกับซับเฟรม', [[0.18,0.7,side*0.14],[0.26,0.77,side*0.12]], 0.012, 'dark')
  }
  tube('chassis', 'bms-mount-upper', 'ขายึด BMS กับโครงซ้าย', [[-0.4,0.54,-0.14],[-0.32,0.55,-0.21],[-0.08,0.55,-0.223]], 0.009, 'alloy')
  tube('chassis', 'bms-mount-lower', 'ขายึด BMS ล่างกับโครงซ้าย', [[-0.38,0.36,-0.14],[-0.3,0.425,-0.21],[-0.08,0.425,-0.223]], 0.009, 'alloy')
  tube('chassis', 'dcdc-mount', 'ขายึด DC-DC กับโครงท้าย', [[0.42,0.58,0.14],[0.49,0.64,0.06],[0.49,0.65,0]], 0.009, 'alloy')
  tube('chassis', 'protection-mount', 'ขายึดแผ่นฐานกับโครงขวา', [[0.1,0.767,0.14],[0.1,0.649,0.1]], 0.009, 'alloy')
  tube('chassis', 'protection-mount-rear', 'ขายึดแผ่นฐานกับโครงซ้าย', [[0.1,0.767,-0.14],[0.1,0.649,-0.1]], 0.009, 'alloy')
  tube('chassis', 'protection-mount-upper', 'ขายึดแผ่นฐานกับซับเฟรม', [[0.18,0.7,0.14],[0.17,0.649,0.1]], 0.009, 'alloy')
  tube('chassis', 'current-sensor-mount', 'ขายึดเซนเซอร์กระแส', [[0.32,0.53,0.11],[0.3,0.518,0.16]], 0.009, 'alloy')
  for (const x of [0.14,0.18]) tube('protection', `precharge-resistor-clip-${x}`, 'ขายึดตัวต้านทานพรีชาร์จ', [[x,0.4,0.255],[x,0.37,0.255]], 0.009, 'dark')
  tube('charging', 'charge-socket-mount', 'ขายึดช่องชาร์จกับโครงท้าย', [[0.61,0.73,-0.15],[0.61,0.75,-0.11],[0.7,0.787,-0.095]], 0.009, 'dark')
  // Hose clips attach to the fork; cable saddles tie the HV bundle to the swingarm.
  for (let i = 0; i < 2; i++) {
    box('chassis', `front-hose-clip-${i}`, 'คลิปยึดสายเบรกหน้า', [-0.595-i*0.06,0.79-i*0.22,0.145], [0.045,0.018,0.035], 'rubber')
    const x = 0.52+i*0.13, y = i === 0 ? 0.36 : 0.315
    tube('chassis', `phase-cable-saddle-${i}`, 'ขายึดสายเฟสบนสวิงอาร์ม', [[x,0.325,0.14],[x,y,0.245]], 0.008, 'dark')
    cylinder('chassis', `phase-cable-clip-${i}`, 'คลิปรวบสายเฟส', [x,y,0.235], 0.006, 0.06, 'rubber', { rotation: axle })
  }
  for (const [index,x] of [-0.3,-0.08,0.14].entries()) {
    add('chassis', `charge-harness-clip-${index}`, 'คลิปรัดสายชาร์จตามโครงซ้าย', [x,0.7,-0.215], { kind: 'ring', inner: 0.006, outer: 0.01, depth: 0.014 }, 'rubber', { rotation: [0,Math.PI/2,0] })
    tube('chassis', `charge-harness-support-${index}`, 'ฐานคลิปสายชาร์จ', [[x,0.85-(x+0.48)*0.12/0.84,-0.14],[x,0.7,-0.215]], 0.005, 'dark')
  }
  vehicleDetails(add, routes, WHEEL_CENTERS)
  for (const part of parts) {
    if (part.systemGroup !== 'protection') continue
    part.position = protectionPoint(part.position)
    part.rotation = protectionRotation(part.rotation)
    part.explode = protectionVector(part.explode)
  }
  return { parts, routes }
}

export const PROCEDURAL_EV = buildModel()
export const assemblyLabel = (id: string) => GROUP_LABELS[id] ?? id
export const assemblyOf = (part: ModelPart) => part.systemGroup
