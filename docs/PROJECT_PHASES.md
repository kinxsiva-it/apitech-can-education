# แผนพัฒนา 4 เฟส — APITech CAN Studio Education Edition

ข้อตกลงเพิ่มเติม 4 ธันวาคม 2026: เป้าหมายรองรับ 300 ผู้ใช้งานพร้อมกัน พัฒนาเว็บไซต์ให้พร้อมก่อนแล้วตรวจบนเซิร์ฟเวอร์ในงานเตรียมเปิดใช้งาน ใช้ [PERFORMANCE_ACCEPTANCE_300_USERS.md](PERFORMANCE_ACCEPTANCE_300_USERS.md) เป็นเกณฑ์วัด ยังไม่ผ่าน Load Test และไม่ใช่การรับรองกำลังรองรับในปัจจุบัน

วันที่จัดทำ: 16 พฤศจิกายน 2026

Milestone ตรวจ API สัปดาห์ 16–22 พฤศจิกายน 2026: [WEEKLY_MILESTONE_2026-11-16.md](WEEKLY_MILESTONE_2026-11-16.md)

เอกสารนี้แบ่งงานตามสิ่งส่งมอบและเกณฑ์ตรวจรับ โดยอ้างอิง RQM ของลูกค้า ข้อตกลงที่ปรับเพิ่มระหว่างพัฒนา และโค้ดปัจจุบัน เป็นแผนสำหรับจัดลำดับงาน ไม่ใช่การยืนยันว่าทุกความสามารถพร้อมใช้งานหรือเป็นกำหนดส่งที่ลูกค้าอนุมัติแล้ว

## แหล่งอ้างอิงและขอบเขต

- [RQM / Customer Handoff](APITech_CAN_Bus_Education_Simulation_Handoff.md)
- [ข้อตกลงระบบสมาชิกและ Admin CMS](MEMBERSHIP_CMS_AGREEMENTS.md)
- [สถาปัตยกรรมระบบ](ARCHITECTURE.md)
- [คู่มือ Admin CMS](ADMIN_CMS.md)
- [รายงานตรวจและแก้ไขโปรเจกต์](PROJECT_REVIEW_2026-11-14.md)

ระบบจริงเป็น Web App ออนไลน์สำหรับอาจารย์ โดยมี Education Web, Admin Web และ NestJS API อยู่ใน monorepo เดียวกัน ใช้ Supabase Auth, PostgreSQL และ Storage ส่วน Simulation Core และ Decoder เป็น pure TypeScript แยกจาก UI และ Backend

HTML ไฟล์เดียวเป็น Demo สำหรับส่งตรวจงาน ไม่ใช่ระบบสมาชิก/CMS production และไม่ใช่การยืนยันว่าระบบออนไลน์รองรับ offline ข้อมูล CAN ตัวอย่างเป็น synthetic training data ไม่ใช่ข้อกำหนดของผู้ผลิตรถจริง

## ภาพรวม

| เฟส | เป้าหมาย | สถานะปัจจุบัน |
|---|---|---|
| 1. Platform & Membership | โครงสร้างระบบและการเข้าถึง | พัฒนาหลักแล้ว รอปิดการตรวจรับ |
| 2. Content & EV Learning Media | CMS บทเรียนและสื่อ EV/3D | ระบบหลักมีแล้ว รอเนื้อหาและตรวจรับ |
| 3. CAN Simulation MVP | จำลอง EV และแสดงข้อมูล CAN ที่เกิดจาก engine | มี UI และโครงสร้างเริ่มต้น |
| 4. Teaching Tools & Production | เครื่องมือสอนขั้นสูงและพร้อมเปิดใช้งาน | ยังต้องพัฒนาต่อ |

สถานะ “มีแล้ว” หมายถึงพบ implementation ในโค้ด ไม่ได้หมายถึงผ่านการตรวจรับ production ครบทุกกรณี

## เฟส 1 — Platform & Membership

### เป้าหมาย

ให้ระบบมีโครงสร้างที่ดูแลต่อได้ และอนุญาตให้อาจารย์เข้าถึงเนื้อหาหลังยืนยันอีเมลและผ่านการอนุมัติจาก Admin

### ขอบเขตงาน

- แยก Education, Admin CMS และ NestJS API ภายใน repo เดียวกัน
- เชื่อม Supabase Auth, PostgreSQL และ Storage
- สมัครสมาชิก ยืนยันอีเมล เข้าสู่ระบบ ลืมรหัสผ่าน และตั้งรหัสผ่านใหม่
- แสดงสถานะ pending, approved, rejected และ suspended
- Admin อนุมัติ ปฏิเสธ ระงับ และคืนสิทธิ์ พร้อมเหตุผลและประวัติ
- ผู้ถูกปฏิเสธแก้ข้อมูลและส่งคำขอใหม่จากบัญชีเดิมได้
- จัดการรายชื่อสถาบัน/หน่วยงาน
- แยก Notification ที่ยังไม่อ่านออกจากจำนวนคำขอรออนุมัติ
- ตรวจ JWT และสิทธิ์ที่ API พร้อม constraints, grants, RLS และ checked RPC ที่ฐานข้อมูล
- บันทึก Audit log โดยผู้ใช้ไม่สามารถแก้หรือลบประวัติผ่านระบบได้

### สิ่งส่งมอบ

Education Web และ Admin Web ที่เชื่อม API/ฐานข้อมูล พร้อมระบบสมาชิกและขั้นตอนพิจารณาคำขอ

### เกณฑ์ตรวจรับ

- ผู้ที่ยังไม่ผ่านเงื่อนไขยืนยันอีเมลและอนุมัติ อ่านเนื้อหาที่จำกัดสิทธิ์ไม่ได้
- อนุมัติแล้วเข้า Education ได้ทุกหมวดตามข้อตกลง
- ระงับแล้วการเรียกข้อมูลที่จำกัดสิทธิ์ครั้งถัดไปถูกปฏิเสธ
- สมาชิกอนุมัติตัวเองหรือเพิ่มสิทธิ์ Admin เองไม่ได้
- การพิจารณาคำขอและประวัติถูกบันทึกสอดคล้องกัน
- อ่าน Notification แล้วจำนวนที่ยังไม่อ่านลดลง โดยจำนวนคำขอที่ยังไม่พิจารณายังคงอยู่

### สถานะและงานที่เหลือ

ระบบหลักพัฒนาแล้ว เหลือตรวจรับ flow จริงร่วมกับผู้ใช้และเตรียมสภาพแวดล้อมตรวจรับ บัญชี Admin ให้ Dev จัดการตามข้อตกลง

อีเมลยืนยันบัญชี/กู้รหัสผ่านยังใช้ Supabase Auth ส่วนอีเมลแจ้งผลอนุมัติ/ปฏิเสธพักไว้ช่วงทดลอง ไม่เป็นเงื่อนไขบังคับในการปิดเฟสนี้ตามข้อตกลงปัจจุบัน

## เฟส 2 — Content & EV Learning Media

### เป้าหมาย

ให้อาจารย์ใช้เว็บเป็นสื่อการสอนได้ และให้ Admin จัดการข้อความและรูปภาพโดยไม่ต้องแก้โค้ด

### ขอบเขตงาน

- CMS สำหรับ CAN Education และคำอธิบายใน EV Component Lab
- เพิ่ม แก้ไข ลบ และจัดลำดับบทเรียน รายการ หัวข้อ และบล็อกข้อความ/รูปภาพ
- ตรวจข้อมูลและไฟล์ที่อัปโหลด ไม่รับ HTML, JavaScript หรือ CSS ที่ Admin เขียนเอง
- Draft → Preview → Publish โดยร่างไม่เปลี่ยนฉบับที่เผยแพร่
- นำเวอร์ชันเก่ากลับมาเป็นร่างใหม่ โดยไม่ลบประวัติเดิม
- อัปโหลดรูปแบบ private พร้อมคำอธิบายภาพ และมีกระบวนการกู้คืนอัปโหลดที่ล้มเหลว
- ป้องกันร่างสูญหายจาก token refresh และเตือนก่อนเปลี่ยนหน้าขณะยังไม่บันทึก
- พัฒนาสื่อ EV System Explorer และ EV Component Lab ตามเนื้อหาที่ตกลง
- Motor 3D: Assembled, Cutaway, Exploded และการเลือก/ซ่อนกลุ่มชิ้นส่วน
- รับเนื้อหาจากลูกค้า ให้ผู้สอนตรวจ แล้วจัดลงระบบ
- Export HTML Demo สำหรับส่งตรวจงาน

### สิ่งส่งมอบ

เว็บสื่อการสอนพร้อม CMS สำหรับข้อความ/รูปภาพ และสื่อมอเตอร์ 3D ตามขอบเขตที่ตกลง

### เกณฑ์ตรวจรับ

- แก้และบันทึกร่างแล้วเว็บจริงยังแสดงฉบับเผยแพร่เดิม
- Preview ใช้รูปแบบแสดงผลร่วมกับ Education และเผยแพร่ฉบับที่ตรวจแล้วได้
- อาจารย์อ่านได้เฉพาะ published content และรูปที่มีสิทธิ์อ่าน
- Restore สร้างร่างใหม่และยังมีประวัติเวอร์ชันเดิม
- เปลี่ยนโหมดมอเตอร์กลับไปมาแล้วตำแหน่งไม่คลาดสะสม
- อัปโหลดล้มเหลวมีกระบวนการกู้คืน โดยไม่ลบรูปที่ลงทะเบียนแล้วหรือรูปที่เก็บเพื่อประวัติ
- ลูกค้า/ผู้สอนตรวจความถูกต้องของข้อความ รูป และคำอธิบายชิ้นส่วน

### สถานะและงานที่เหลือ

CMS และ Motor 3D มี implementation แล้ว แต่ยังต้องตรวจ flow อัปโหลด/Preview/Publish/Restore ผ่าน browser และ hosted Storage จริง รวมถึงรับเนื้อหาจากลูกค้า

EV System Explorer ยังเป็น UI ต้นแบบ และ Component Lab ไม่ได้มีโมเดล GLB ครบทุกชิ้น ส่วน Cutaway ของมอเตอร์ใช้การซ่อนชิ้นส่วนตามรายการ ไม่ใช่การตัดหน้าตัดทางเรขาคณิต

Dev ดูแลไฟล์ GLB, config ของ Cutaway/Exploded และ simulation logic; CMS รุ่นนี้ไม่เปิดให้แก้ส่วนเหล่านั้น HTML Demo ไม่มีระบบแก้และบันทึกเนื้อหากลับเข้า CMS

## เฟส 3 — CAN Simulation MVP

### เป้าหมาย

ให้ผู้สอนปรับ input แล้วเห็นความสัมพันธ์ระหว่างพฤติกรรม EV, raw CAN frames และค่าที่ถอดรหัสจากเฟรมจริงในระบบจำลอง

### ขอบเขตงาน

- Simulation engine แบบ deterministic และกำหนดเวลาจำลองชัดเจน
- Virtual VCU, BMS และ Motor Controller
- CAN scheduler และ synthetic training frames ตาม RQM
- เชื่อม ignition, throttle, brake, initial SOC และ scenario เข้ากับ engine
- Encoder/Decoder รองรับ little/big endian, signedness, factor, offset และหน่วย
- ตรวจ ID, DLC, payload, signal overlap และ configuration ก่อนใช้งาน
- Dashboard แสดงค่าที่สัมพันธ์กับ CAN frames ผ่าน decoder
- CAN Monitor: timestamp, ID, IDE, DLC, raw hex, source และตัวกรอง
- Frame Inspector สำหรับอธิบาย byte/bit ที่ใช้คำนวณ
- Pause, Resume, Reset และ scenario ตัวอย่างที่เล่นซ้ำได้
- กำหนดและพัฒนา DBC import subset สำหรับไฟล์ตัวอย่างที่ตกลง ไม่ถือว่า JSON mapping เท่ากับรองรับไฟล์ .dbc

### Training network ตาม RQM

| ID | ผู้ส่ง | คาบส่ง | ตัวอย่างสัญญาณ |
|---|---|---|---|
| 0x180 | Motor Controller | 100 ms | RPM, Motor temperature |
| 0x280 | BMS | 500 ms | Pack voltage, SOC |
| 0x380 | VCU | 100 ms | Throttle, Brake, Drive enable |

เริ่มจาก Classical CAN, standard 11-bit IDs, 500 kbit/s และ payload ไม่เกิน 8 bytes ค่าเหล่านี้ใช้สำหรับเครือข่ายฝึก ไม่ใช่การอ้างอิง OEM

### สิ่งส่งมอบ

Virtual EV + CAN Monitor + Decoder ที่เชื่อมข้อมูลกัน และบทเรียนตัวอย่างสำหรับทดลอง flow

### เกณฑ์ตรวจรับ

- `0x280: E0 01 50 00 00 00 00 00` แสดง Pack voltage **48.0 V** และ SOC **80%** พร้อมอธิบายการคำนวณ
- แต่ละเฟรมส่งตามช่วงเวลาที่กำหนด และ timestamps ไม่ย้อนกลับ
- Pause หยุดเวลา สถานะ และการสร้างเฟรม
- Reset คืนสถานะ engine/ECU/queue/log ตามขอบเขตที่นิยาม และรัน input เดิมให้ผลซ้ำได้
- การถอดรหัส endian และ signedness ผ่าน fixtures ที่ตรวจคำตอบแล้ว
- ค่าใน Dashboard ตรงกับเฟรมที่แสดงใน Monitor
- Configuration ผิดถูกปฏิเสธด้วยข้อความที่เข้าใจได้
- ไม่มีการส่ง CAN control frames ไปยังรถหรืออุปกรณ์จริง

### สถานะและงานที่เหลือ

มี SimulationClock, types, Zustand store, SignalConfig และ BMS JSON mapping ตัวอย่าง ส่วน EV Simulation ยังเป็น local UI inputs ยังไม่คำนวณ telemetry หรือสร้าง CAN frames

ยังต้องพัฒนา engine, ECU models, scheduler, encoder/decoder และ Monitor/Inspector พร้อมการเชื่อมต่อทั้งระบบ พฤติกรรม EV เช่น RPM, การเร่ง/เบรก, SOC drain และ drive-enable rules ต้องนิยามเป็น training model และให้ผู้สอนตรวจรับ

## เฟส 4 — Teaching Tools & Production

### เป้าหมาย

ขยายจาก MVP ให้ใช้สอนและวิเคราะห์สถานการณ์ได้ พร้อมเตรียมระบบสำหรับเปิดใช้งานตามขอบเขตที่ตกลง

### ขอบเขตงาน

- Fault Lab เช่น missing BMS messages และ timeout ที่กำหนด threshold ได้
- ภาพประกอบ termination/physical layer แยกจากแบบจำลองระดับข้อความอย่างชัดเจน
- บันทึก นำเข้า ส่งออก CSV และ Replay
- ขยาย DBC Lab/Editor ตามขอบเขตที่ตกลงหลัง MVP
- Guided workshops, แบบทดสอบ, worksheets และ Instructor presets
- จัดเนื้อหาตาม content map 8 หน่วยใน handoff และตรวจ mapping กับหลักสูตรต้นทางร่วมกับลูกค้า
- ให้ผู้สอนตรวจความถูกต้องทางเทคนิคและผลลัพธ์แบบจำลอง
- ตรวจ browser/device เป้าหมาย ประสิทธิภาพ การใช้งาน และความปลอดภัย
- เตรียม staging/production, domain, HTTPS, Auth redirects และ CORS
- เตรียม monitoring, backup/restore, recovery scheduler และคู่มือใช้งาน/ดูแลระบบ
- ตั้งค่าผู้ให้บริการและเปิดอีเมลแจ้งผลพิจารณาเมื่อเจ้าของพร้อม โดยตรวจคิวช่วงทดลองก่อนเปิดส่ง

### สิ่งส่งมอบ

ระบบพร้อมทดลองสอนและเปิดใช้งาน พร้อมเนื้อหาที่ผ่านตรวจรับ เครื่องมือสอน และคู่มือสำหรับอาจารย์/Admin/Dev

### เกณฑ์ตรวจรับ

- ผู้สอนทำ workshops ที่ตกลงได้ครบ โดยเป้าหมาย Teaching phase ตาม RQM คืออย่างน้อย 6 workshops
- Fault scenarios แสดงอาการและคำอธิบายถูกต้องตาม training model
- CSV replay รักษาลำดับเหตุการณ์และค่าที่ decode; แยกจากการ replay scenario inputs
- บทเรียนมี objective, instructor note, interaction และ knowledge check ตาม RQM
- ผ่านการตรวจรับบน browser/device และสภาพแวดล้อม hosted จริง
- ทดสอบสิทธิ์ผู้ใช้ การกู้คืนข้อมูล และการดูแลระบบก่อนเปิดใช้งาน
- อาจารย์และ Admin มีคู่มือที่ใช้งานตาม flow จริงได้

### สถานะและงานที่เหลือ

ยังต้องพัฒนาฟังก์ชันการสอนขั้นสูงหลังมี engine จากเฟส 3 และเตรียม infrastructure สำหรับ production

มีโค้ด email worker และ upload recovery แล้ว แต่ยังต้องตั้งค่า server secrets และ scheduler ตามการใช้งานจริง อีเมลแจ้งผลพิจารณายังพักไว้ตามข้อตกลงช่วงทดลอง

## Dependencies และลำดับดำเนินงาน

1. ปิดการตรวจรับเฟส 1 และ flow CMS หลักของเฟส 2 ก่อน เพื่อให้ใช้ระบบสมาชิกและจัดเนื้อหาได้อย่างมั่นใจ
2. เริ่มเฟส 3 ระหว่างรอเนื้อหาลูกค้าได้ โดยใช้ synthetic fixtures และบทเรียนตัวอย่างที่แยกจากเนื้อหาตรวจรับ
3. การลงเนื้อหาจริงและตรวจวิชาการของเฟส 2 ดำเนินต่อได้ระหว่างพัฒนา engine
4. Fault Lab, Replay และเครื่องมือสอนในเฟส 4 ต้องอาศัย engine/decoder/data contracts ที่เสถียรจากเฟส 3 ส่วนการเตรียม staging/backup สามารถเริ่มก่อนหน้านั้นได้
5. ใช้ feature branch อายุสั้นตามงานที่กำลังทำ ไม่สร้าง branch ถาวรแยกทุกเฟสหรือทุกเมนู ดู [BRANCH_GUIDE.md](BRANCH_GUIDE.md)

ไม่กำหนดวันส่งจาก estimate เดิมใน handoff โดยอัตโนมัติ ให้ประเมินหลังยืนยันขอบเขต เกณฑ์ตรวจรับ เนื้อหา และทรัพยากรในแต่ละเฟส

## งานขยายหลัง 4 เฟสนี้

- เชื่อม hardware CAN จริงผ่าน isolated trainer โดยเริ่ม listen-only ตามขอบเขตที่ตรวจรับ
- CAN FD, UDS, AI log explanation และ OEM-specific diagnostics
- LMS integration และระบบประเมินผลเพิ่มเติมที่ยังไม่ได้กำหนด

งานเหล่านี้ต้องมีข้อกำหนด การประเมิน และการตรวจรับแยก ไม่รวมโดยอัตโนมัติจากการมีเมนูหรือต้นแบบ UI
