# Weekly Milestone — API Verification & Integration

โปรเจกต์: APITech CAN Studio — Education Edition\
สัปดาห์: 16–22 พฤศจิกายน 2026\
วันที่จัดทำ: 18 พฤศจิกายน 2026\
เชื่อมโยงแผนหลัก: [เฟส 1–2 ใน PROJECT_PHASES.md](PROJECT_PHASES.md)

## ข้อความสรุปสำหรับส่งรายงาน

สัปดาห์นี้มุ่งตรวจสอบ API ของระบบสมาชิกและ Admin CMS รวมถึงการเชื่อมต่อกับ Supabase เพื่อเตรียมความพร้อมสำหรับการตรวจรับเฟส 1–2 โดยไล่ทดสอบการตรวจสอบตัวตนและสิทธิ์ การอนุมัติสมาชิก การจัดการสถาบัน บทเรียน รูปภาพ การแจ้งเตือน และประวัติการทำรายการ ครอบคลุมทั้งกรณีใช้งานปกติ ข้อมูลไม่ถูกต้อง และผู้ใช้ไม่มีสิทธิ์ พร้อมรวบรวมข้อผิดพลาด แก้ไขตามความสำคัญ และทดสอบซ้ำ ผลส่งมอบปลายสัปดาห์คือสรุปผลทดสอบ API รายการปัญหาและสถานะการแก้ไข รวมถึงประเด็นที่ต้องดำเนินการต่อก่อนตรวจรับบนเว็บไซต์จริง

## เป้าหมายประจำสัปดาห์

ยืนยันว่า API กลุ่มที่มี implementation แล้วให้ผลถูกต้องตามกติกาสมาชิกและ CMS ปฏิเสธการเข้าถึงที่ไม่ได้รับอนุญาต และสามารถใช้งานร่วมกับหน้า Education/Admin ได้ตาม flow ที่กำหนด

เอกสารนี้เป็นแผนทดสอบและสิ่งส่งมอบ ไม่ใช่การยืนยันว่า API ทั้งหมดผ่านการทดสอบในสัปดาห์นี้แล้ว ผลจากรอบก่อนใช้เป็นข้อมูลตั้งต้นเท่านั้น

## Milestones และเกณฑ์ผ่าน

API ของ NestJS ใช้ prefix `/api` รายการด้านล่างเป็นกลุ่ม endpoint สำคัญที่ต้องตรวจ ไม่ใช่รายการ test case ทั้งหมด

| Milestone | ขอบเขตตรวจสอบ | เกณฑ์ผ่าน / หลักฐาน |
|---|---|---|
| M1 — API readiness & access | Health, Supabase Auth session, JWT และสิทธิ์ของ guest/instructor/admin | บริการตอบได้ ผู้ไม่มี token หรือสิทธิ์ถูกปฏิเสธ และ response ไม่เผยข้อมูลภายใน |
| M2 — Membership workflow | ข้อมูลสมาชิก คำขอ อนุมัติ/ปฏิเสธ ระงับ/คืนสิทธิ์ และประวัติ | สถานะเปลี่ยนถูกต้อง ผู้สมัครยกระดับสิทธิ์เองไม่ได้ ข้อมูลเก่าที่ขัดกับเวอร์ชันล่าสุดถูกปฏิเสธ |
| M3 — CMS content lifecycle | Education และ Component Lab: อ่านร่าง บันทึก Preview/Publish และ Restore | ร่างไม่กระทบ published content เผยแพร่เฉพาะเวอร์ชันที่ตรวจ และ Restore ไม่ลบประวัติ |
| M4 — Media & recovery | อัปโหลดภาพ อ่านภาพแบบจำกัดสิทธิ์ และเส้นทางกู้คืนอัปโหลดล้มเหลว | ตรวจชนิด/ขนาดภาพ สิทธิ์อ่านถูกต้อง และ cleanup ไม่ลบ asset ที่ลงทะเบียนแล้ว |
| M5 — Supporting admin APIs | สถาบัน Notification จำนวนคำขอ Audit และสถานะอีเมล | ข้อมูลและสิทธิ์ถูกต้อง อ่าน noti ไม่เปลี่ยนสถานะคำขอ และมีประวัติการเปลี่ยนแปลงที่สำเร็จ |
| M6 — Regression & report | ทดสอบซ้ำหลังแก้ และตรวจ flow FE → API → Supabase | มีผล Pass/Fail/Blocked พร้อมหลักฐาน ข้อผิดพลาดคงค้างระบุผลกระทบและงานถัดไป |

## กลุ่ม API ที่ต้องไล่ทดสอบ

| กลุ่ม | Endpoint สำคัญ |
|---|---|
| ความพร้อมระบบ | `GET /api/health` |
| สมาชิกของตนเอง | `GET /api/members/me`, `GET/PATCH /api/members/me/profile`, `GET/POST /api/members/me/requests` |
| สมาชิกและการอนุมัติ | `GET /api/admin/members`, `PATCH /api/admin/membership-requests/:requestId`, `PATCH /api/admin/members/:userId/status`, `GET /api/admin/members/:id/history` |
| สถาบัน | `GET /api/institutions`, `GET/POST /api/admin/institutions` |
| เนื้อหา CMS | `GET /api/admin/content/:key`, `POST /api/admin/content/:key/draft`, `POST /api/admin/content/:key/publish`, `POST /api/admin/content/:key/restore`, `GET /api/admin/content/:key/versions` |
| เนื้อหาที่เผยแพร่ | `GET /api/content/:key` |
| รูปภาพ | `POST /api/admin/media`, `GET /api/media/:id` |
| แจ้งเตือนและประวัติ | `GET /api/admin/notifications`, `PATCH /api/admin/notifications/:id/read`, `GET /api/admin/audit` |
| สถานะอีเมล | `GET /api/admin/email-deliveries` |

`:key` คือ `education` หรือ `components` การสมัคร เข้าสู่ระบบ ยืนยันอีเมล และกู้รหัสผ่านใช้ Supabase Auth ไม่ใช่ NestJS `/api/login` หรือ `/api/register`

## แนวทางทดสอบ

- ใช้ Postman ตรวจ request/response และ flow ร่วมกับบัญชีทดสอบที่แยกบทบาท
- ตรวจ success case, invalid input, missing/expired token, forbidden access, pagination/filter และ stale version ตามที่แต่ละ endpoint รองรับ
- แยกผล local/mocked automated tests ออกจากผล hosted integration และ browser tests อย่างชัดเจน
- กรณีทำให้ Storage/ฐานข้อมูลขัดข้องเพื่อทดสอบ recovery ให้ใช้สภาพแวดล้อมจำลอง ไม่ทำ fault injection บนข้อมูลใช้งานจริง
- บันทึกข้อมูลทดสอบที่สร้างหรือเปลี่ยนสถานะ และใช้ชุดข้อมูลทดสอบที่ตกลงกัน
- ไม่ใส่รหัสผ่าน JWT, secret key หรือข้อมูลส่วนตัวลงในเอกสารรายงาน/ภาพหลักฐาน

## แผนดำเนินการช่วงที่เหลือของสัปดาห์

| ช่วง | งานที่วางแผน |
|---|---|
| 18 พฤศจิกายน | ตรวจ environment/บัญชีทดสอบ จัด checklist และเริ่ม M1–M2 |
| 19 พฤศจิกายน | ไล่ M3–M5 บันทึกข้อผิดพลาดและแยกตามความสำคัญ |
| 20 พฤศจิกายน | แก้ไขและ regression test สรุปผล M6 พร้อมรายการคงค้าง |

เป็นแผนดำเนินการ ไม่ใช่บันทึกว่างานในวันที่ระบุเสร็จแล้ว หากมี dependency ขัดข้องให้ระบุ Blocked และแผนต่อในรายงาน ไม่เปลี่ยนเป็น Pass โดยไม่มีหลักฐาน

## สิ่งส่งมอบปลายสัปดาห์

1. API checklist พร้อมผล Pass / Fail / Blocked / Not tested และ environment ที่ใช้
2. หลักฐาน response/status และผลทดสอบที่ไม่เปิดเผยข้อมูลลับ
3. Bug list: ปัญหา ผลกระทบ สถานะแก้ไข และผล retest
4. สรุปความพร้อมของ flow สมาชิกและ CMS สำหรับตรวจรับผ่านเว็บไซต์
5. รายการตั้งค่าและงานคงค้าง พร้อมลำดับความสำคัญสำหรับสัปดาห์ถัดไป

## เงื่อนไขและขอบเขต

- เนื้อหาจริงยังรอลูกค้า ใช้บทเรียนและภาพตัวอย่างที่แยกเป็นข้อมูลทดสอบได้
- อีเมลแจ้งผลอนุมัติ/ปฏิเสธยังพักไว้ ตรวจเฉพาะสถานะและการป้องกันการส่งตามข้อตกลง; การส่งจริงไม่เป็นเกณฑ์ผ่านสัปดาห์นี้
- คำสั่ง periodic upload recovery ต้องมี server secret และ migration ที่เกี่ยวข้องก่อนทดสอบ integration หากยังไม่พร้อมให้บันทึก Blocked; ไม่ถือว่าผล unit test แทน hosted test
- งาน CAN engine, decoder, fault simulation และการเชื่อม hardware ไม่อยู่ใน milestone API รอบนี้
- การทดสอบรอบนี้ไม่เท่ากับการอนุมัติ deploy หรือรับรองความพร้อม production ทั้งระบบ

## แบบบันทึกผลสำหรับกรอกหลังทดสอบ

| รายการ | ผล / รายละเอียด |
|---|---|
| วันที่และผู้ทดสอบ | รอกรอก |
| Branch / commit หรือ working tree ที่ทดสอบ | รอกรอก |
| Environment / API base URL | รอกรอก โดยไม่ใส่ credentials |
| จำนวน test cases ทั้งหมด | รอกรอก |
| Pass / Fail / Blocked / Not tested | รอกรอก |
| ปัญหาที่แก้แล้วและผล retest | รอกรอก |
| ปัญหาสำคัญที่ยังเหลือ | รอกรอก |
| Flow ที่พร้อมให้ตรวจรับ | รอกรอก |
| งานสัปดาห์ถัดไป | รอกรอก |
