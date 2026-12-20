# EV Motor Library

อัปเดต 11 ธันวาคม 2026 — ส่วนเพิ่มเติมใน **EV SYSTEM EXPLORER v2**

## วิธีใช้

1. เปิด EV SYSTEM EXPLORER → v2 → เลือก **มอเตอร์** ดู Hub Motor/Mid-drive พร้อมแบตเตอรี่และ Controller แยกสองชุด คลิกชุดที่สนใจจึงเปิด inputs และกราฟ U/V/W ใน Canvas เดิม ดู [EV_MOTOR_COMPARISON.md](EV_MOTOR_COMPARISON.md)
2. ถ้าต้องการดูประเภทอื่น กด **สำรวจมอเตอร์ประเภทอื่น ↗** แล้วเลือกจากโมเดล 3D 11 โครงสร้าง ป้ายชื่อ หรือการ์ดด้านล่าง
3. หมุน ซูม คลิกชิ้นส่วนอ่านชื่อ และสลับประกอบครบ / เปิดดูภายใน / แยกชิ้น
4. เปรียบเทียบ 2 แบบใน Canvas เดียว พร้อมตารางเทียบโรเตอร์ สเตเตอร์ แม่เหล็ก ขดลวด แปรง และวิธีขับ
5. ปุ่ม “กลับหน้ามอเตอร์” กลับภาพเปรียบเทียบ Hub/Mid-drive ส่วน “กลับภาพรวมระบบ” อยู่มุมซ้ายบนภายในพื้นที่โมเดล ใช้ได้ทั้งหน้ารวม รายละเอียด และเทียบคู่ เพื่อคืนโหมด/มุมภาพรวม EV ก่อนเข้า

หน้ารวมหยุดการหมุนไว้เพื่อสังเกต รายละเอียดเปิดเล่นการหมุนและตัวชี้สนาม/เฟสได้ โหมดแยกชิ้นพักการหมุน สำหรับ Axial-flux เริ่มที่แยกชิ้นเพื่อให้เห็นจานและขดลวด

## โครงสร้างที่มี

| แบบศึกษา | จุดต่างภายใน |
| --- | --- |
| PMDC | แม่เหล็กอยู่สเตเตอร์ อาร์เมเจอร์พันขดลวด คอมมิวเตเตอร์แบ่งซี่และแปรง |
| Series-wound DC | ขดลวดทั้งสเตเตอร์และอาร์เมเจอร์ มีคอมมิวเตเตอร์และแปรง |
| BLDC outer-rotor / Hub example | แม่เหล็กบนดรัมด้านนอก สเตเตอร์และเพลาคงที่ มี Hall ตัวอย่าง |
| SPM / PMSM | แม่เหล็กติดบนผิวโรเตอร์ด้านใน ขดลวด 3 เฟสอยู่สเตเตอร์ |
| IPMSM | แม่เหล็กฝังในช่อง V และสะพานเหล็กของโรเตอร์ |
| PMa-SynRM | ช่องกั้นฟลักซ์หลายชั้นพร้อมแม่เหล็กช่วย |
| Induction | กรงตัวนำ 24 แท่งและวงแหวนลัดวงจร ใช้กรงทองแดงในตัวอย่าง ไม่มี PM |
| EESM / WRSM | โรเตอร์พันขดลวดสนาม ตัวอย่างใช้ slip rings 2 วงและแปรง ไม่ใช่คอมมิวเตเตอร์แบ่งซี่ |
| SRM | ขั้วสเตเตอร์ 6 / โรเตอร์ 4 ตัวอย่าง เน้นคู่ขั้วเป็นลำดับ ไม่มี PM/ขดลวดโรเตอร์ |
| SynRM | เหล็กโรเตอร์มีช่องกั้นฟลักซ์ 12 ช่องในตัวอย่าง ไม่มี PM/ขดลวดโรเตอร์ |
| Axial-flux PM | สเตเตอร์แบนและโรเตอร์ 2 จาน มีแม่เหล็กด้านใน แยกจานเพื่อดูตำแหน่งสัมพัทธ์ |

เป็น 11 **โครงสร้างตัวอย่าง** ใน 6 หมวดการศึกษา ไม่อ้างว่าเครื่องจักรไฟฟ้าทั้งหมดมีเพียง 11 ชนิด:

- BLDC กับ PMSM มีโครงสร้าง PM เกี่ยวข้องกัน ชื่อมักสัมพันธ์กับ back-EMF และวิธีขับ ไม่ใช่หมวดตัดขาดกันเสมอ
- IPM กับ PMa-SynRM อาจคาบเกี่ยว ต้องดูโครงสร้างและการสร้างแรงบิด
- Hub / mid-drive บอกตำแหน่งติดตั้ง, inner / outer rotor บอกส่วนที่หมุน, radial / axial flux บอกทิศฟลักซ์
- EESM ตัวอย่างใช้แปรง/slip ring แต่มีแนวทาง brushless excitation ด้วย
- บางแบบมีเพื่อเทียบหลักการและพัฒนาการ ไม่ได้อ้างว่าทุกแบบใช้แพร่หลายในรถ EV รุ่นปัจจุบันเท่ากัน

## โค้ด

```text
apps/education-web/src/ui/ev-system-explorer-v2/
├── EvSystemExplorerV2.tsx          # ทางเข้าและกลับ Hub บนรถ
└── motor-library/
    ├── motorTypes.ts              # หมวด คุณสมบัติ และคำอธิบาย
    ├── motorGeometry.ts           # topology และ animation ของแต่ละแบบ
    ├── MotorLibraryScene.tsx      # Canvas กล้อง และป้าย DOM overlay
    ├── MotorLibrary.tsx           # เลือกแบบ ตัวกรอง เทียบคู่ และรายละเอียด
    └── motor-library.css          # รูปแบบและ responsive
```

เพิ่มประเภทต้องเพิ่ม metadata และ builder ที่สร้างชิ้นส่วนต่างจริง IPM มีช่อง V ใน extruded geometry; SynRM/PMa-SynRM มีช่องโค้งกั้นฟลักซ์จริงและทดสอบ raycast ผ่านช่อง ไม่ใช่กระบอกทึบเปลี่ยนสี

## ประสิทธิภาพและภาพสาธิต

- ใช้ Canvas เดียวสำหรับหน้ารวม/เดี่ยว/เทียบคู่ และโหลดแบบ lazy
- Geometry/material pool ร่วมกัน: geometry 77 ชุด / material 10 ชุดเมื่อเปิดครบ 11 แบบ มีประมาณ 19–37 instance batches ต่อแบบ ตัวเลขนี้ไม่ใช่ draw calls รวม scene หรือผล FPS
- DPR ไม่เกิน 1 ไม่ใช้ shadow map ต่อเนื่อง หยุดใช้ demand loop และหยุด loop เมื่อซ่อนแท็บ
- เปลี่ยน presentation อัปเดต instance visibility/bounds เฉพาะตอนเปลี่ยน ไม่วนแก้ matrices ทุกเฟรม ส่วนการหมุนแก้กลุ่มประกอบผ่าน refs
- ป้ายใช้ DOM overlay เดียวใน React root ปกติแล้ว project ตำแหน่งตามกล้อง เพื่อหลีกเลี่ยง nested-root removal race ตอนเปลี่ยนจาก 11 โมเดลเป็น 1

สร้างทุกชิ้นใหม่ด้วย Three.js ไม่เพิ่ม GLB หรือคัดลอกโมเดลลูกค้า ขนาด normalize เพื่อจัดแสดง ไม่ใช้เทียบขนาดจริง กำลัง ประสิทธิภาพ หรือราคา

วงสีเขียวเป็น annotation ไม่ใช่เส้นฟลักซ์จาก FEM ตัวอย่าง IM ใช้ slip คงที่ 3% เพื่อสาธิต ไม่ได้คำนวณจากโหลด/แรงบิด BLDC แสดง six-step แบบย่อ SRM เน้นคู่ขั้วเป็นลำดับ ภาพอื่นเป็นการหมุนเชิงหลักการ ไม่มีการคำนวณแรงดัน กระแส หรือแรงบิดแม่เหล็กไฟฟ้าจริง

## การตรวจ

```powershell
npm run test:explorer
npm run build:education
npm run lint
```

Explorer suite ล่าสุดผ่าน 52 เคส: pure/geometry 32 และ UI 20 รวม Motor Comparison/Battery ด้วย ตรวจ taxonomy, topology, ช่อง IPM/SynRM, geometry finite, picking, การซ่อนฝา, แยก/คืนตำแหน่ง, เข้าคลังจากปุ่มสำรวจประเภทอื่น, กลับหน้ามอเตอร์, ตัวกรอง และคู่เทียบไม่ซ้ำ

ตรวจ Chromium/WebGL: เข้า Motor จากรถเดิม, หน้ารวม 11 แบบ, IPM, เทียบคู่, Axial-flux, กลับ Hub, กลับภาพรวม และเข้าจากภาพรวม exploded ตรวจ viewport 390 px ไม่ล้นหน้า ไม่พบ runtime error ใน flow ที่ตรวจ และ WebGL error code = 0 ยังไม่ได้ benchmark FPS บนอุปกรณ์ผู้ใช้

ไม่ได้ export HTML/demo ใหม่ และไม่ได้ commit/push ในงานรอบนี้

## แหล่งทวนหลักการ

- [Nidec: Classification of Motors](https://www.nidec.com/en/products/small-precision-motors/contents/technology/motor/basic/00003/)
- [Nidec: Brushless DC Motor](https://www.nidec.com/en/products/small-precision-motors/contents/technology/motor/basic/00005/)
- [Nidec: AC Motor](https://www.nidec.com/en/products/small-precision-motors/contents/technology/motor/basic/00006/)
- [Renesas: Motor Types — SPM, IPM และหลักการขับ](https://www.renesas.com/en/key-technologies/motor-control-robotics/motor-types)
- [ABB: Synchronous reluctance — rotor without magnets or windings](https://new.abb.com/news/detail/80775/ie5-synchronous-reluctance-motors)
- [YASA: Axial-flux motor technology](https://yasa.com/technology/)

ใช้ทวนหลักการและคำศัพท์ ไม่ได้นำแบบผลิตหรือ asset ของแหล่งอ้างอิงมาใช้
