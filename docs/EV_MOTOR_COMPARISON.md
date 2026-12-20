# หน้ามอเตอร์: Hub / Mid-drive, พารามิเตอร์ และกระแส U/V/W

อัปเดต: 11 ธันวาคม 2026

## วิธีทดลอง

1. Education → EV SYSTEM EXPLORER → v2 → **มอเตอร์** ชื่อหมวดเปลี่ยนจากมอเตอร์ Hub เป็นมอเตอร์
2. กล้องซูมใน Canvas เดิม เห็น **Hub Motor** ทางซ้ายและ **Mid-drive / มอเตอร์ขับกลาง** ทางขวา แต่ละชุดมีแบตเตอรี่ 1 ก้อนและ Controller 1 ตัว รวม 2 แบตเตอรี่/2 Controller สาย DC ไป–กลับไม่เชื่อมข้ามชุด
3. หน้ารวมไม่มีช่องปรับค่ามอเตอร์หรือกราฟ คลิกโมเดล/ป้าย/ปุ่มรายละเอียดเพื่อซูมเข้าเฉพาะชุดนั้น แล้วจึงปรับ **ตั้งค่าการทดลอง** และดูกราฟ U/V/W กระแส รอบล้อ และความเร็วเชิงทฤษฎี
4. จุดแสงบนสาย U/V/W ใช้สีและเครื่องหมายกระแสชุดเดียวกับกราฟ ค่าบวกไหลจากอินเวอร์เตอร์เข้ามอเตอร์ ค่าลบไหลกลับรายเฟส ขนาดใกล้ศูนย์ซ่อนจุดแสง
5. แถบพลังงานรวมแยกจากทิศกระแส AC รายเฟส: ขับเคลื่อนส่งจากแบตเตอรี่ไปล้อ ส่วนคืนพลังงานแสดงทิศกลับและลดรอบ โหมดชาร์จหยุดมอเตอร์และกระแสเฟส
6. **กลับมอเตอร์ทั้งสองชุด** คืนภาพเทียบคู่และซ่อน inputs โดยเก็บค่าของแต่ละชุดไว้ ส่วน **กลับภาพรวมระบบ** คืนภาพรวม EV ตามเดิม มีคลัง 11 ตัวอย่างผ่าน **สำรวจมอเตอร์ประเภทอื่น** ปุ่ม **กลับหน้ามอเตอร์** ในคลังคืนหน้ามอเตอร์/ชุดที่เลือกไว้
7. ปรับ Hub ไม่เปลี่ยนค่าของ Mid-drive และกลับกัน ปุ่มคืนค่าพารามิเตอร์ reset เฉพาะมอเตอร์ที่เลือก ส่วน reset ฉากรีเซ็ตทั้งสองชุด โหมด Drive/Regen/Charge การเล่น และอัตราชะลอเป็นตัวควบคุมการสาธิตร่วม แต่ละมอเตอร์มี motion clock และสถานะรอบ/มุมแยกกัน

## แหล่งข้อมูลและการตีความ

| แหล่ง | ใช้อ้างอิงอะไร | ขอบเขต |
| --- | --- | --- |
| [API EV Rev.02_2025.pdf](../apps/education-web/public/assets/references/ev/API%20EV%20Rev.02_2025.pdf) หน้า 13–18 | BLDC, Hall sensor, สนามแม่เหล็ก | Hall placement 60°/120° ไม่ใช่สิ่งเดียวกับ phase displacement หรือจำนวน pole pairs |
| เอกสารเดียวกัน หน้า 19–23 | Hub เทียบกับ Mid-drive และการส่งกำลัง | เป็นเกณฑ์ตำแหน่งติดตั้ง ไม่ได้กำหนด rotor topology หรือ waveform แบบเดียวเสมอไป |
| เอกสารเดียวกัน หน้า 24–28 | Controller และ Square Wave / Sine Wave | หน้าเว็บใช้ ideal reference ไม่ได้กู้สัญญาณ PWM/กระแสวัดจากเอกสาร |
| เอกสารเดียวกัน หน้า 67–70 | ความเร็ว รอบล้อ และหน่วยคำนวณ | ใช้สมการหน่วยที่ตรวจแล้ว ไม่คัดความคลาดเคลื่อน W/Wh/A/Ah ในสไลด์มาใช้ |
| [Reverse-engineering formula reference](EV_CALCULATION_REFERENCES.md) §3 | สูตรสเกลแรงดันคันเร่งใน Timer1_Tick | ตรวจขอบเขตเป็นตัวเลขแทน CompareString และคง ties-to-even |
| ชุดศึกษา BMS/telemetry | แยกค่าที่ PC แสดงออกจากสิ่งที่ firmware ควบคุม | ไม่ได้ใช้ calibration current หรือค่าจาก SerialPort เป็นกระแสฟิสิกส์ของมอเตอร์โดยอัตโนมัติ |

ตัวอย่าง Hub ใช้ BLDC outer-rotor พร้อมวงล้อที่หมุนกับโรเตอร์ Mid-drive ใช้ตัวอย่าง PM inner-rotor พร้อมเพลา สายพาน และ output sprocket ทั้งคู่มี **8 magnetic poles / 4 pole pairs** ตาม geometry เดิมที่สร้างเอง การเลือกนี้มีไว้เทียบโครงสร้าง ไม่สรุปว่า Hub ทุกตัวต้องเป็น outer rotor หรือ Mid-drive ทุกตัวต้องเป็น PMSM แบบเดียวกัน

ในฉากมีแบตเตอรี่และอินเวอร์เตอร์ตัวอย่างแยกสองชุด พร้อม DC ไป–กลับและสายสามเฟสของตัวเอง ค่าเริ่มต้นเหมือนกันเพื่อเริ่มเปรียบเทียบ แต่เก็บพารามิเตอร์และ motion state เป็นคนละชุด ไม่มีการต่อร่วมแหล่งจ่ายหรือสายเฟสระหว่างสองชุด BMS ไม่ได้แสดงในฉากย่อยนี้

## Inputs และหน่วย

| Input | ค่าเริ่มต้น | ช่วง UI | การใช้ในแบบจำลอง |
| --- | --- | --- | --- |
| DC bus | 72 V | 12–120 V | แสดงเงื่อนไขแหล่งจ่าย ไม่ได้คำนวณกระแส/torque จาก DC voltage เพียงค่าเดียว |
| แรงดันคันเร่ง | 2.8 V | 0–5 V | สเกล percent จาก min/max |
| คันเร่ง min / max | 0.8 / 4.8 V | 0–5 V; max > min | clamp 0–100%, ปัด ties-to-even |
| ความถี่ไฟฟ้าสูงสุด | 40 Hz | 0–100 Hz | ความถี่คำสั่ง = ค่าสูงสุด × throttle percent |
| กระแสอ้างอิงสูงสุด | 30 A peak | 0–150 A peak | ขนาดคลื่นคำสั่ง ไม่ใช่ RMS และไม่ใช่ DC bus current |
| อัตราทด Mid-drive | 4:1 | 1–12:1 | `g = n_motor / n_output` |
| เส้นผ่านศูนย์กลางล้อ | 0.55 m | 0.3–0.8 m | คำนวณความเร็วล้อแบบไม่ลื่นไถล |
| Waveform | Sine | Sine / Six-step | ideal current reference สามเฟส |

ค่าผิดช่วง/NaN/Infinity/min ≥ max ไม่ส่งเข้า engine ระหว่างแก้ input ใช้ค่าที่ถูกต้องล่าสุด แจ้งข้อความในแผง เมื่อออกจากช่องคืนค่าถูกต้องล่าสุด มีปุ่ม reset แยกจาก reset ฉาก

Input อัตราทดแสดงเฉพาะ Mid-drive เพราะ Hub ในตัวอย่างเป็น direct drive 1:1 จึงมี numeric inputs 7 ช่องสำหรับ Hub และ 8 ช่องสำหรับ Mid-drive

## สูตรและสมมติฐาน

```text
throttle% = clamp(roundEven((Vthrottle − Vmin) × 100 / (Vmax − Vmin)), 0, 100)
f_command = f_max × throttle% / 100
n_command [RPM] = 60 × f_command [Hz] / pole_pairs
theta_e = pole_pairs × theta_mechanical
f_actual = n_model × pole_pairs / 60

I_peak_reference = I_peak_max × throttle% / 100        // drive reference
I_U = I_peak_reference × sin(theta_e)
I_V = I_peak_reference × sin(theta_e − 120°)
I_W = I_peak_reference × sin(theta_e − 240°)

n_Hub_wheel = n_model                                // direct drive 1:1
n_Mid_wheel = n_model / g
v [km/h] = π × D [m] × n_wheel [RPM] × 60 / 1000
```

Sine phase currents รวมกันเป็นศูนย์ในโมเดลสมดุล Six-step ใช้ conduction 120°/floating 60°: หนึ่งเฟส +I หนึ่งเฟส −I อีกเฟส 0 แล้วสลับทุก 60° ไม่ใช่ simulation switching bridge, phase voltage หรือ current ripple ของ PWM

รอบโมเดลไล่เข้าหา command ด้วย exponential inertia เพื่อให้ปรับค่าแล้วไม่กระโดดมุม เป็นสมมติฐานเพื่อการเคลื่อนไหว ไม่ใช่สมการ torque/load ของอุปกรณ์จริง การลดรอบใน regen ยังหมุนทิศเดิม กระแสอ้างอิง regen ใช้ซองขนาดที่ลดตามรอบ ไม่ได้คำนวณกำลัง DC ที่คืนจริง

ใช้ clock ช้าลง `playback × 0.1` (เริ่มที่ `0.25 × 0.1 = 0.025`) ทั้งการหมุนและตำแหน่ง cursor/กระแส เพื่อให้เห็นการสลับเฟส ค่า RPM/Hz เป็นค่าในเวลาจำลอง ไม่ใช่รอบต่อเวลาจริงที่ตาเห็น ภาพและ readout กำกับอัตราชะลอเดียวกัน

## ขอบเขตที่ยังไม่ได้จำลอง

- ไม่คำนวณแรงบิด โหลด ความต้านทาน/inductance/back-EMF ประสิทธิภาพ แรงต้านอากาศ slip หรือความร้อน
- DC bus voltage ยังไม่ถูกใช้สร้างแรงดัน PWM หรือแก้ current loop จึงปรับ DC อย่างเดียวแล้วกราฟกระแสอ้างอิงไม่เปลี่ยน
- ไม่ใช้เครื่องหมายกระแสรายเฟสสรุปว่าระบบคืนพลังงาน: AC สามเฟสมีทั้งค่าบวกและลบแม้ขับเคลื่อนอยู่ ต้องดูเส้นทางพลังงานรวมด้วย
- ไม่รับรองว่าสเปก/รูปคลื่นของ Hub และ Mid-drive จริงเหมือนกัน ใช้กติกาคำนวณ reference ชุดเดียวกัน แต่ค่า input และสถานะการเคลื่อนไหวของแต่ละตัวแยกกัน
- สายพานและ output sprocket เป็นแผนภาพส่งกำลัง หมุน output ตามอัตราทด แต่ขนาดรัศมี/จำนวนฟันในฉากไม่เปลี่ยนเป็น CAD ของทุกอัตราทดที่เลือก
- การดูแยกชิ้นพักการเคลื่อนไหวและซ่อนวงจรประกอบ/จุดกระแส ไม่ใช่สถานะเดินเครื่องขณะถอดชิ้นส่วน

## โค้ดและการตรวจ

- Pure TypeScript: `apps/education-web/src/simulator/motor/motorLesson.ts` ไม่มี dependency ต่อ React/Three/UI
- ฉาก 3D ใน Canvas เดิม: `src/ui/ev-system-explorer-v2/MotorPair.tsx` และ `motorInstallations.ts` ใช้ geometry pool ของคลังเดิม สร้าง root Hub/Mid-drive แยกกัน พร้อมล้อ ชุดส่งกำลัง ฐาน แบตเตอรี่ Controller และสายกระแสในแต่ละ root
- Inputs / กราฟ: `MotorLessonPanel.tsx`, `motor-lesson.css` ค่าบนกราฟอ่านจาก telemetry store แยก จึงไม่ทำให้ Canvas/Workspace rerender ทุกครั้งที่ telemetry เปลี่ยน
- กล้องเดิมซูมเข้า bounds ของสองตัวอย่าง ไม่มีการนำทางหรือสร้าง Canvas ใหม่เมื่อเข้าหน้ามอเตอร์
- อัปเดตตำแหน่ง/จุดแสงผ่าน refs; instancing 50 current markers สำหรับสายสามเฟสและขาไป/กลับ DC ของอินเวอร์เตอร์สองชุด ใช้ demand rendering ตอนหยุดและพักเมื่อซ่อนแท็บ
- `npm run test:explorer`: **52 เคสผ่าน** (32 pure/geometry + 20 UI) ตรวจเพิ่มว่าแต่ละ root มีแบตเตอรี่/Controller ของตนเอง ไม่มีสายข้ามชุด และปรับ/reset ค่าตัวหนึ่งไม่กระทบอีกตัว
- ตรวจ graph balance/offset/120° conduction, หน่วย RPM/Hz/อัตราทด, frame independence, angle continuity, pause/charge/regen, input validation และ telemetry ไม่ rerender ฉาก
- `npm run build:education` ผ่าน; `npm run lint` มีคำเตือนเดิม 7 รายการจากไฟล์อื่น
- Chromium/WebGL: หน้ารวมเห็น 2 ชุด ไม่มี inputs คลิกโมเดล Hub จริงด้วย raycast แล้วเห็น 7 ช่องและซ่อน Mid-drive เลือก Mid-drive เห็น 8 ช่องและซ่อน Hub เปลี่ยน Hub เป็น 96 V แล้ว Mid-drive ยัง 72 V และกลับ Hub ยังคง 96 V จอ 390 px ไม่ล้นแนวนอน ไม่พบ JS exception, WebGL error 0

ไม่มีการ export demo/HTML เพิ่ม และยังไม่ใช่ benchmark FPS บนเครื่องผู้ใช้หรือผลทดสอบอุปกรณ์จริง
