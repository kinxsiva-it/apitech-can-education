# Battery study: ภายในเซลล์, NMC/LFP และคำนวณแพ็ก

> เอกสารนี้บันทึกบทเรียนรุ่นก่อนรวมแพ็ก วันที่ 15 ธันวาคม 2026 ย้ายการบาลานซ์ไปไว้ที่ BMS 04 แล้ว วิธีใช้งานล่าสุดอยู่ใน [Battery Lab](BATTERY_LAB_3D.md) และ [BMS Lab](EV_BMS_LAB.md)

อัปเดต 15 ธันวาคม 2026 ตามคำขอปรับส่วนแบตเตอรี่ 5 ข้อ

## เปิดใช้งาน

Education → EV SYSTEM EXPLORER → v2 → แบตเตอรี่ → เลือกหัวข้อเหนือโมเดล 3D

ยังคงประเภทแบตเตอรี่ โครงสร้าง และบาลานซ์เดิม เพิ่มหัวข้อ:

- **04 เปรียบเทียบ NMC / LFP:** โมเดลคู่รูปทรงเดียวกัน เลือกประกอบ/เปิดภายใน/แยกชั้น เปรียบเทียบวัสดุขั้วบวก ค่า nominal/full ในสไลด์ และพลังงานที่ Ah เท่ากัน เปลี่ยน Ah แล้ว Wh ทั้งสองฝั่งคำนวณใหม่
- **05 การทำงานภายในเซลล์:** เลือก LFP/NMC, charge/discharge/rest, Ah, C-rate, SOC และความเร็วเวลา เห็น Li⁺ ภายในกับ e⁻ ในวงจรภายนอกเป็นคนละสี พร้อม SOC, I, OCV, P, Ah/Wh สะสม
- **06 คำนวณการแพ็กเซลล์:** ปรับข้อมูลเซลล์ S/P และโหลด มีผลคำนวณ ผังแนวคิดไฟฟ้า และโมเดล 3D ที่เปลี่ยนจำนวนเซลล์ตาม S/P

โมเดลชนิดเดิมเพิ่มปลอกสี รอยม้วน/ซีล คอฉนวน ขั้ว/แท็บนำกระแส ช่องระบายตัวอย่าง และรายละเอียดแผงภายนอก เป็น geometry สร้างเอง ไม่ใช่ CAD หรือภาพถ่ายของผลิตภัณฑ์จริง สีชั้นวัสดุยังใช้แยกส่วนเพื่อการสอน

## ที่มาของข้อมูล

| หลักฐาน | การใช้ในงาน |
| --- | --- |
| [PDF ลูกค้า](../apps/education-web/public/assets/references/ev/API%20EV%20Rev.02_2025.pdf) หน้า 45–47 | วัสดุขั้วและตัวอย่าง LFP/NMC: nominal 3.2/3.7 V และ full 3.65/4.2 V ไม่ใช่ค่าของทุก cell |
| หน้า 48 | ความหมาย C-rating: กระแสเทียบกับความจุ |
| หน้า 50 | รูปทรง cylindrical/prismatic/pouch แยกจากชนิดเคมี |
| หน้า 54–55 | แนวคิดต่ออนุกรม ขนาน S/P และตัวอย่าง 2S2P, 3S3P, 4S2P |
| หน้า 57–60 | BMS/บาลานซ์ และส่วนเผื่อกระแสตัวอย่าง ใช้ประกอบงานเดิมและเครื่องคำนวณ ไม่รับรอง BMS จริง |
| หน้า 67–70 | โจทย์กำลัง/แพ็ก: 72 V, ความจุเป้าหมาย 41 Ah, LFP 3.2 V / 4,800 mAh และโหลดตัวอย่าง 3,000 W |
| [ชุด Reverse Engineering](EV_CALCULATION_REFERENCES.md) | ยืนยันการแยกหน่วย/telemetry/calibration ไม่ใช้เป็นหลักฐานสมการ electrochemistry, SOC estimator หรือ physics firmware ที่ไม่มีในชุด |
| [Argonne National Laboratory: Science 101 Batteries](https://www.anl.gov/science-101/batteries) | ทิศ Li⁺ และ e⁻ ระหว่างชาร์จ/คายประจุ |
| [Battery University: Series and parallel configurations](https://www.batteryuniversity.com/article/bu-302-series-and-parallel-battery-configurations) | ประกอบการตรวจความหมายอนุกรม/ขนาน ไม่ใช้แทน datasheet สำหรับประกอบจริง |

สไลด์บางหน้าสลับ W/Wh และ A/Ah ในโจทย์ โค้ดใหม่แยกหน่วยถูกต้องและอธิบายไว้ โดยไม่แก้ PDF ต้นฉบับ แปลเป้าหมายความจุหน้า 70 เป็น **41 Ah** แยกจากกระแสโหลด **I = 3000 W / Vpack**

## สูตรแพ็กที่คำนวณจริง

สมมติเซลล์เหมือนกันทุกก้อนและแบ่งกระแสขนานเท่ากัน:

```text
Vpack_nominal = S × Vcell_nominal
Vpack_full_example = S × Vcell_full_example
Ahpack = P × Ahcell
Ncells = S × P
Energy_nominal(Wh) = Vpack_nominal × Ahpack
Ipack(A) = ElectricalLoad(W) / Vpack_nominal
Icell(A) = Ipack / P
C_actual = Icell / Ahcell
Ipack_limit_example(A) = C_continuous × Ahcell × P
I_BMS_reference(A) = Ipack × (1 + margin_percent / 100)
Time_estimate(h) = Energy_nominal × usable_percent / 100 / ElectricalLoad
```

ปุ่มคำนวณ S/P จากเป้าหมายใช้จำนวนเต็มเล็กที่สุดที่ได้ nominal/ความจุ **อย่างน้อย** ตามเป้าหมาย: `S = ceil(Vtarget/Vcell)`, `P = ceil(Ahtarget/Ahcell)` ไม่อ้างว่าเป็นการเลือก charger/controller/BMS ที่เข้ากันได้

ตัวอย่างเริ่มต้นจากโจทย์หน้า 70:

| ค่า | ผล |
| --- | --- |
| เป้าหมาย | 72 V nominal / 41 Ah |
| เซลล์ตัวอย่าง | LFP 3.2 V / 4.8 Ah |
| S/P ตามวิธีปัดขึ้น | 23S9P |
| จำนวนเซลล์ | 207 ก้อน |
| nominal จริงของตัวอย่าง | 73.60 V ไม่ใช่ 72 V พอดี |
| ความจุ / พลังงาน nominal | 43.20 Ah / 3,179.52 Wh |
| full voltage ตาม cell example | 83.95 V |
| โหลดไฟฟ้า 3,000 W | กระแสแพ็กประมาณ 40.76 A / ต่อเซลล์ 4.53 A |
| BMS reference เผื่อ 30% | ประมาณ 52.99 A เป็นเพียงเกณฑ์คำนวณ |
| เวลาเมื่อ usable 80% | ประมาณ 50.9 นาที ภายใต้สมมติฐาน nominal/โหลดคงที่ |

การตั้งต้น **2C, usable 80%, BMS rated 60 A** เป็นค่าประกอบบทเรียนที่ตั้งขึ้นและแก้ได้ ไม่ใช่สเปกยืนยันจากเซลล์ 21700 ในสไลด์ ส่วนเผื่อ 30% เป็นตัวอย่างในหัวข้อ BMS ไม่ใช่มาตรฐานสากล

ผลพิกัดเซลล์/BMS ใช้ข้อความว่าไม่เกิน/ต่ำกว่าเกณฑ์ตัวอย่าง ไม่ใช้ข้อความรับรองความปลอดภัยหรือความเข้ากันได้จริง เวลาและกระแสไม่รวม IR drop, conversion efficiency, อุณหภูมิ ความเสื่อม และโหลดแปรผัน

## Inputs มีผลตรงไหน

| Input | ผล |
| --- | --- |
| LFP/NMC preset | เปลี่ยน nominal/full ตัวอย่างและสีในฉาก ไม่ปัด S/P ใหม่จนกดปุ่มวางแผน |
| Cell nominal V | Vpack, Wh, I, C ของโหลด, BMS reference และเวลา |
| Cell full V | full pack voltage ตัวอย่างเท่านั้น |
| Cell Ah | Ahpack, Wh, C, ขีดกระแส และเวลา |
| Cell continuous C | ขีดกระแสเชิงอุดมคติจาก C ที่กรอก |
| S/P | จำนวนเซลล์ในฉาก/ผังและผลไฟฟ้าทั้งหมด |
| Load W | Ipack/Icell, C, BMS reference และเวลาประมาณ |
| Usable % | เวลาเชิงพลังงาน ไม่เปลี่ยนความจุ nameplate |
| BMS rated A | เทียบกับเกณฑ์กระแสที่คำนวณ ไม่ได้เปลี่ยนกำลังแพ็ก |
| Current margin % | เกณฑ์ BMS reference ไม่ได้เพิ่มกระแสโหลดจริง |
| Target V/Ah | ใช้เมื่อกดคำนวณ S/P เท่านั้น |

ตรวจ finite/range, Ah > 0, S/P เป็นจำนวนเต็ม และ full ≥ nominal ระหว่างแก้ค่าที่ไม่ถูกต้องยังใช้ค่าล่าสุดที่ถูกต้อง มีข้อความแจ้ง เมื่อออกจากช่องคืนค่าที่ถูกต้อง

ฉาก 3D แสดงสูงสุด 32S×16P = 512 เซลล์เพื่อจำกัดงานเรนเดอร์ ขอบเขตคำนวณสูงสุด 48S×24P หากเกิน preview จะแสดงจำนวนที่เห็นเทียบกับจำนวนเต็มชัดเจน สูตรยังใช้ S/P เต็มเสมอ ผัง SVG แสดงสูงสุด 6 กลุ่ม × 4 เซลล์/กลุ่มพร้อมข้อความแสดงบางส่วน ไม่ใช่แผนติดตั้งสายประกอบจริง

## การทำงานภายในเซลล์

- ขั้วลบ graphite และขั้วบวก NMC/LFP เรียกคงที่ในภาพเพื่อไม่ให้สับสนเมื่อกลับทิศชาร์จ
- Discharge: Li⁺ ไปจากขั้วลบผ่านอิเล็กโทรไลต์/separator ไปขั้วบวก; e⁻ ผ่าน external load ในทิศเดียวกันจากลบไปบวก
- Charge: กลับทิศทั้งสองเส้นทางโดยมีแหล่งจ่ายภายนอก; conventional current เป็นทิศตรงข้าม e⁻
- Rest/0C: ไม่มีการถ่ายประจุสุทธิหรืออนุภาคเคลื่อนผ่านวงจร
- `I(A)=capacity(Ah)×C-rate`; `ΔSOC=±I×dt/(3600×capacity)` จำกัด 0..1 และหยุด flux ที่ปลายช่วง
- Ah สะสมใช้ผลต่าง SOC × Ah; Wh สะสมใช้ผลต่าง integral ของกราฟ OCV สมมติเดิม ไม่ใช่ SOC estimator จากข้อมูล sensor
- OCV–SOC เป็น piecewise linear ที่สร้างเพื่อการสอน ไม่ใช่ calibration ของเซลล์จริง และแยกจาก full/charge limits ในสไลด์
- จำนวนและความเร็วอนุภาคเป็นภาพสัญลักษณ์ ไม่ใช่การนับอะตอมหรือแก้ diffusion/electrochemical model ไม่มี IR, overpotential, thermal model, aging หรือ charging algorithm CC/CV จริง
- อัปเดตผล 4 Hz เดินเวลาเร่งได้ 60×/300×/600×; Three.js frame loop ใช้ refs สำหรับจุดแสง พักเมื่อซ่อนแท็บ และใช้ demand rendering เมื่อตัวอย่างหยุด

## โครงสร้างโค้ดและการตรวจ

- Pure calculations: `src/simulator/battery/packCalculator.ts`, `cellOperation.ts` ใช้ `balancing.ts` เฉพาะ OCV/energy helper เดิม
- UI: `src/ui/ev-system-explorer-v2/battery-library/BatteryStudyPanels.tsx`, `BatteryStudyScene.tsx`, `battery-study.css`
- เชื่อมกับ `BatteryLibrary.tsx`/`BatteryScene.tsx` เดิม ไม่เพิ่ม dependency และไม่สร้าง HTML/demo export
- `npm run test:explorer`: **61 เคสผ่าน** (38 pure/geometry + 23 UI) เพิ่ม 6 pure และ 3 UI เคสสำหรับเรื่องนี้ รวมงานรถ มอเตอร์ และบาลานซ์เดิม
- ตรวจ S/P/หน่วย/Wh/เวลา, โจทย์เป้าหมายที่ไม่ลงตัว, preset, finite/range, last-valid inputs, การชาร์จกลับ SOC, 0C/rest, endpoints และผล step ย่อยเทียบ step ใหญ่
- `npm run build:education` ผ่าน; lint ไม่มีคำเตือนใหม่ เหลือคำเตือนเดิมในไฟล์อื่น
- ตรวจ Chromium/WebGL จริง: หน้ารวม → เทียบคู่ → เล่นอนิเมชัน → แพ็ก 207 เซลล์ → calculator → จอ 390 px → กลับภาพรวม ไม่พบ JS exception และ WebGL error เป็น 0

ยังไม่ได้ทดสอบอุปกรณ์จริงหรือ benchmark บนโน้ตบุ๊กของผู้ใช้ ข้อมูลนี้เป็นสื่อการสอนและเครื่องคำนวณเชิงอุดมคติ
