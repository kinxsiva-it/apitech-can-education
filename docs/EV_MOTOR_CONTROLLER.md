# Motor Controller — Square Wave vs Sine Wave

อัปเดต 15 ธันวาคม 2026 · Education → EV SYSTEM EXPLORER → v2 → **Motor Controller / อินเวอร์เตอร์**

## สิ่งที่อ้างจากเอกสารลูกค้า

ตรวจทั้งข้อความและภาพหน้า **23–24** ของ [API EV Rev.02_2025.pdf](../apps/education-web/public/assets/references/ev/API%20EV%20Rev.02_2025.pdf)

| หน้า | ข้อมูลจริงในสไลด์ | นำมาใช้ในงาน |
|---|---|---|
| 23 · Motor | Hub Motor, Motor Phase, Hall sensor, สายเชื่อม Controller, BLDC Tester และ Throttle Grips | แยกสายกำลัง U/V/W จากสาย Hall; อธิบายหน้าที่และข้อมูลตำแหน่งที่ย้อนกลับเข้ากล่อง |
| 24 · Controller | กล่องควบคุมรถไฟฟ้า พร้อมภาพ Fardriver, VOTOL และ APT | ตำแหน่งบทเรียน Controller และแนวคิดกล่องควบคุมระหว่างแบตเตอรี่กับมอเตอร์ |

สองหน้านี้ **ไม่ได้ให้ตาราง Square/Sine, firmware, gate timing, ค่า efficiency หรือผลทดสอบเฉพาะรุ่น** จึงไม่จัดประเภท Controller ตามยี่ห้อจากรูป และไม่อ้างว่าสูตรเพิ่มเติมทั้งหมดมาจากสไลด์

คำอธิบายเรื่อง Trapezoidal/Sinusoidal/PWM ใช้ [TI: The Importance of the BLDC Driver Control Method](https://www.ti.com/document-viewer/lit/html/SSZT667/GUID-6111C505-D59E-4F93-BADC-5ABE7021CE1C) ประกอบ ส่วนค่าตั้งและการจับคู่ Hall เป็นตัวอย่างของบทเรียนนี้

## ปรับอะไรบ้าง

1. เปลี่ยนชื่อระบบย่อยจาก “อินเวอร์เตอร์สามเฟส” เป็น **Motor Controller / อินเวอร์เตอร์** โดยใช้ system ID `inverter` เดิม ไม่เพิ่มหน้าหลักหรือเปลี่ยน navigation หลัก
2. คลิกเข้าแล้วซูมใน Canvas เดิม เห็นชุดแบตเตอรี่ + กล่อง Controller + PM motor **สองชุดโครงสร้างเดียวกัน** แยกไฟฟ้ากัน ซ้าย Square / ขวา Sine กลับภาพรวมได้
3. สร้างแผง Controller ด้วย Three.js: heatsink/ครีบ PCB, MCU/gate driver, DC-link capacitor, MOSFET 6 ตัว และสายเฟส/Hall ไม่ใช้รูปยี่ห้อเป็นโมเดลวงจรจริง
4. จุดแสง U/V/W กลับทิศตามเครื่องหมายกระแส; เฟสที่ floating ไม่มีจุดแสงกำลัง มีสาย DC และสาย Hall feedback แยกจากสายเฟส
5. แสดงกราฟกระแสสามเฟสคู่กัน ใช้แกนกระแสและมุมเดียวกัน พร้อมเส้นมุมปัจจุบัน ตัวเลขกระแสทันที และภาพ high-side/low-side แต่ละเฟส
6. แสดงลำดับ Hall และ Source/Sink/Floating 6 sectors เลื่อนตามภาพ กดหยุดและเดินทีละ 60° ไฟฟ้าได้
7. เพิ่ม inputs ร่วม 6 ค่า: DC voltage, electrical frequency, phase RMS, throttle %, modulation index และ phase resistance
8. คำนวณ RMS, Peak, copper loss และ torque-ripple ตัวอย่างจากสมมติฐานที่กำกับไว้ พร้อมอธิบาย PWM แยกจากกระแสเฟส
9. จำกัดอัตรา publish UI ประมาณ 5 Hz ใช้ refs/instancing ใน Three.js พักเมื่อซ่อนแท็บหรือออกจากบทเรียน ใช้ demand rendering เมื่อหยุด; จอเล็กเรียง controls ต่อจากฉากก่อนเนื้อหารายละเอียด

## Square กับ Sine ที่เปรียบเทียบ

| ประเด็น | Square Wave / Six-step | Sine Wave |
|---|---|---|
| กระแสอ้างอิง | +I, 0, −I · นำกระแส 120° ต่อขั้ว และ floating 60° ระหว่างช่วง | ไซน์สามเฟส เหลื่อมกัน 120° |
| การสลับคู่เฟส | ทุก 60° ไฟฟ้า มี Source/Sink อย่างละหนึ่งและ Floating อีกหนึ่ง | เปลี่ยนคำสั่งต่อเนื่องตามมุมไฟฟ้า |
| ตำแหน่งโรเตอร์ | ตัวอย่างใช้ Hall; อุปกรณ์จริงอาจใช้ sensorless | ใช้ sensor หรือ estimator ได้ มี Hall จึงไม่ได้ยืนยันว่าเป็น Square |
| MOSFET | ตัวอย่าง source-side PWM / sink-side ON อีกขาไม่ขับ | ตัวอย่าง SPWM แบบ complementary duty ไม่ใช่เปิด high/low พร้อมกัน |
| PWM | ใช้ได้ | ใช้ได้เช่นกัน แม้กระแสเป้าหมายเป็นไซน์ ขาสวิตช์ยังเป็นพัลส์ |
| FOC | ไม่ใช่ FOC | คลื่นไซน์เพียงอย่างเดียวไม่ได้พิสูจน์ว่าเป็น FOC |

การเปรียบเทียบ ripple ในตัวเลขใช้ **sinusoidal back-EMF อุดมคติเดียวกัน** ทั้งสองแบบ จึงไม่ควรสรุปว่าผลนี้ใช้กับ motor ทุกชนิด รวมถึงมอเตอร์ trapezoidal back-EMF หรือทุกวิธีตั้งค่า/จังหวะ commutation

## สูตรและการเปรียบเทียบที่ยุติธรรม

ให้ `p=4` คู่ขั้วแม่เหล็ก, `u=throttlePercent/100` เมื่อเปิดใช้งาน

```text
f_effective = f_input × u
n_reference = 60 × f_effective / p
I_rms_effective = I_rms_input × u
M_effective = M_input × u
theta_e = p × theta_m
phi = theta_e + 60°   // เลือกจุดอ้างอิงให้ตรงกับ Hall sector ตัวอย่าง

Sine:
  I_peak = sqrt(2) × I_rms_effective
  iU = I_peak × sin(phi)
  iV = I_peak × sin(phi − 120°)
  iW = I_peak × sin(phi − 240°)
  d_phase = 0.5 + 0.5 × M_effective × sin(phi_phase)

Square / 120° conduction:
  I_peak = sqrt(3/2) × I_rms_effective
  phase signs = ตาราง commutation
  source duty = M_effective
  sink high-side duty = 0 (low-side ON)
  floating duty = null (ไม่แปลเป็น 0 V)

V_pole_average = duty × V_dc   // วัดอ้างอิง DC− ไม่ใช่แรงดัน phase-neutral
P_copper = 3 × I_rms_effective² × R_phase
```

ใช้ **RMS เท่ากัน** แทนการตั้ง Peak เท่ากัน เพราะสองรูปคลื่นมีเวลานำกระแสต่างกัน ที่ 10 A RMS, R=0.1 Ω ตัวอย่างได้:

| ผล | Square | Sine |
|---|---:|---:|
| Phase RMS | 10 A | 10 A |
| Peak | ≈12.25 A | ≈14.14 A |
| Copper loss | 30 W | 30 W |

นี่ไม่ใช่ประสิทธิภาพรวมของ Controller ยังไม่รวม switching loss, iron loss, hardware limits หรือ loss ของวงจรอื่น จึงไม่แสดงตัวเลขประสิทธิภาพที่สมมติขึ้น

### Torque ripple ตัวอย่าง

```text
e_normalized_phase = sin(phi_phase)
torque_proxy(theta) = sum(i_phase(theta) × e_normalized_phase(theta))
ripple_% = (proxy_max − proxy_min) / proxy_mean × 100
```

คำนวณตัวอย่าง 720 จุดต่อรอบไฟฟ้า ไม่ได้ระบุหน่วย Nm และไม่ใช่คำสั่ง torque ที่ป้อนเข้าตัวแก้สมการกลศาสตร์ ภาพมอเตอร์ทั้งสองหมุนจากมุมอ้างอิงร่วมกัน ไม่ได้จำลองความเร็วกระเพื่อมจากโหลด/แรงบิด

### Hall ตัวอย่าง

| Sector | Hall | Source | Sink | Floating |
|---|---|---|---|---|
| 1 | 001 | U | V | W |
| 2 | 101 | U | W | V |
| 3 | 100 | V | W | U |
| 4 | 110 | V | U | W |
| 5 | 010 | W | U | V |
| 6 | 011 | W | V | U |

Sector 1 อยู่ที่ θe = −30° ถึง +30°; เปลี่ยนที่ 30°, 90°, 150° ... Hall mapping เป็นตัวอย่าง ไม่ใช่การรับรองสีสายหรือ pinout ทุกกล่อง 000/111 ไม่ใช่สถานะใช้งานของ mapping นี้ ยังไม่มีฟังก์ชันฉีด Hall fault

## Inputs ส่งผลอย่างไร

- **DC V:** สเกลแรงดันเฉลี่ยที่ขาอินเวอร์เตอร์ ไม่แอบเพิ่มคำสั่งกระแสจากแรงดันโดยอัตโนมัติ
- **Hz:** ความเร็วอ้างอิงและอัตราการเดินมุมไฟฟ้า; 20 Hz / 4 คู่ขั้ว = 300 RPM เมื่อคันเร่ง 100%
- **RMS A:** แอมพลิจูดกระแสทั้งคู่ ค่าสูญเสียทองแดง และขนาด proxy แรงบิด
- **Throttle %:** สเกลความถี่ กระแส และ modulation ของทั้งคู่
- **Modulation:** duty และแรงดันเฉลี่ย; 0 ให้ปิดเอาต์พุตในแบบฝึกนี้
- **R phase:** เปลี่ยน copper loss ตาม 3I²R ไม่ได้ใช้แก้กระแสจากสมการ R–L

ค่าเริ่มต้น 72 V, 20 Hz, 10 A RMS, 100% throttle, M=0.75, R=0.1 Ω ค่า 0 ของความถี่/คันเร่ง/modulation ถือว่าหยุดเอาต์พุตตามนโยบายการสอน ไม่ได้สอนการสร้าง holding torque ที่ 0 RPM

ภาพชะลอ **50 เท่า** ให้เห็นลำดับชัด ตัวเลขความถี่และ RPM ยังเป็นค่าคำสั่งตามสูตร ไม่ใช่ความเร็วจริงของวิดีโอ ข้อมูล input จะใช้เมื่อออกจากช่องหรือกด Enter; นอกช่วงแจ้งเตือนและคงค่าถูกต้องล่าสุด กด Esc คืนค่า

## ขอบเขตการจำลอง

- กระแสเป็น imposed reference ไม่ได้ integrate สมการ winding R–L, current-loop หรือ FOC และไม่ได้ยืนยันว่า Vbus/modulation ที่ตั้งจะสร้างกระแสเป้าหมายได้จริงในทุกภาระ
- ไม่จำลอง dead-time switching transient, body diode, back-EMF estimator, การกลับทางหรือ regen ในบทเรียนเปรียบเทียบนี้
- แสงสายกำลังสื่อทิศทางกระแสอ้างอิง วงแสงรอบมอเตอร์เป็นตัวบอกเฟส ไม่ใช่อุปกรณ์ลอยเพิ่มเติม ความสว่าง MOSFET แสดง duty เฉลี่ย ไม่ใช่สถานะ gate พร้อมกัน
- สาย Hall เป็น feedback ตำแหน่ง แยกจากสายกำลัง ไม่แสดงว่าแบกกระแสเฟส
- หมวด Motor เดิมและ BMS ยังใช้ชุดพารามิเตอร์/แบบฝึกของตนเอง ไม่เปลี่ยนค่าตาม inputs ของ Controller

## โครงสร้างและผลตรวจ

- Pure calculation / store: `apps/education-web/src/simulator/motor/controllerLesson.ts`
- UI: `src/ui/ev-system-explorer-v2/controller/ControllerPanels.tsx`, `controller.css`
- Three.js: `controller/ControllerAssembly.tsx` ใช้ motor geometry เดิมชนิด SPM เหมือนกันทั้งสองชุด พร้อมแผง Controller ใหม่
- Integration: `EvSystemExplorerV2.tsx`, `ProceduralScene.tsx`, ชื่อหมวดใน `model.ts`
- Tests ใหม่: `controller-lesson.test.ts`, `controller-ui.test.tsx` และ integration case ใน `ev-explorer-v2-ui.test.tsx`
- `npm run test:explorer`: **89 เคส** (53 pure/geometry + 36 UI) รวม 11 เคสใหม่ของ Controller
- `npm run build:education` ผ่าน; lint ไม่มีคำเตือนใหม่ในส่วน Controller มีคำเตือนเดิมในไฟล์อื่นและ bundle ขนาดใหญ่เดิม
- ตรวจ Chromium/WebGL: สองชุดใน Canvas เดิม, pause/60°/Hall, กรอกคันเร่งแล้วได้ 150 RPM/5 A RMS, modulation=0 ปิดกระแส, หน้าจอ 390 px และกลับภาพรวม ไม่พบ uncaught JS exception หรือ WebGL error

ยังต้องให้ผู้สอนตรวจวิธีอธิบายและทดสอบบนเครื่องที่ใช้สอนจริง ไม่มีการเปลี่ยน Backend/CMS หรือสร้าง Demo/HTML export
