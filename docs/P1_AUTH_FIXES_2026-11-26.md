# ผลแก้ไข Auth ก่อนส่งมอบ P1

วันที่: 26 พฤศจิกายน 2026

แก้ไขข้อค้นพบ R01–R03 จากการตรวจชุดส่งมอบ P1 แล้ว มี regression tests ถาวรอยู่ใน `apps/education-web/tests/auth-ui.test.tsx`

## R01 Recovery ค้างข้ามบัญชี

- AuthProvider ผูก recovery กับ user ID และใช้ URL recovery marker ได้ครั้งเดียวตอนเริ่ม session ไม่ส่งต่อสิทธิ์ recovery ไปบัญชีที่เข้าสู่ระบบภายหลัง
- ResetPasswordPage แยกฟอร์มตามเจ้าของบัญชี ทำให้รหัสผ่านที่พิมพ์ไว้ถูกทิ้งเมื่อเปลี่ยน owner หรือ recovery ไม่ผ่าน
- แสดงอีเมลบัญชีเป้าหมายในฟอร์ม และไม่ให้ผล update ที่กลับมาจากฟอร์มที่ถูกถอดไปแล้วออกจากระบบของบัญชีใหม่
- Recovery ของบัญชีเดิมยังคงอยู่เมื่อ SDK refresh token ตามปกติ

## R02 ร่างข้อมูลสมาชิกหายเมื่อ token refresh

- รักษา access และ mounted form เฉพาะ automatic TOKEN_REFRESHED ของบัญชีเดิมขณะ API ตรวจสิทธิ์ใหม่
- ProfileRequestForm โหลดเมื่อเปลี่ยน owner หรือกดโหลดข้อมูลล่าสุด ไม่โหลดทับ fields ทุกครั้งที่ JWT เปลี่ยน
- การ submit ใช้ token ปัจจุบันและ revision ของ profile ที่เริ่มแก้ ถ้าเกิด 409 เก็บ input เดิมไว้และให้ผู้ใช้เลือกโหลดใหม่เอง
- เปลี่ยนบัญชีแล้วใช้ฟอร์มใหม่ ไม่เก็บ draft ลง localStorage หรือส่งต่อข้ามบัญชี

## R03 Education Workspace ถูกสร้างใหม่เมื่อ token refresh

- ไม่ทำให้ access กลายเป็น null เพียงเพราะ JWT หมุนสำหรับบัญชีเดิม จึงไม่ถอด workspace ระหว่าง revalidation
- ถ้า API ตรวจสิทธิ์ไม่ผ่าน ถูกระงับ หรือเปลี่ยนบัญชี ยังปิดพื้นที่จำกัดสิทธิ์ตามเดิม
- SIGNED_IN ด้วย token ใหม่ไม่ถูกนับเป็น automatic refresh; ผล refresh เก่าที่กลับมาช้าไม่เปิดสิทธิ์ทับผลปฏิเสธของ token ล่าสุด

## ผลทดสอบ

สร้าง Source ZIP ใหม่ แตกไปโฟลเดอร์ validation แยกจาก repo แล้วติดตั้งด้วย `npm ci` โดยไม่คัดลอก environment จริงหรือ dependencies เดิม

| ชุดตรวจ | ผล |
|---|---|
| Build Contracts/API/Education/Admin | ผ่าน |
| Education Auth | 38 ผ่าน รวม regression cases ใหม่ 13 กรณี |
| Admin | 29 ผ่าน |
| API/worker/recovery | 25 ผ่าน |
| Isolated PostgreSQL | 14 ผ่าน |
| Postman artifacts | 5 ผ่าน |
| รวม suites หลัก | 111 ผ่าน |
| Probes เดิม R01–R03 ที่เคยแดง | 3 ผ่าน ทดสอบแยก ไม่บวกซ้ำกับ suites หลัก |
| Lint | ไม่มี error มี warnings เดิม 4 รายการ |

หลักฐานอยู่ในโฟลเดอร์ชุดส่งมอบนอก repo: `E:\NephroFlow-CP25OR3\APITech-P1-Handoff\evidence\fixed-*.log` และรายงานฉบับรวม `P1_HANDOVER.html`

## ขอบเขตและงานตรวจรับที่ยังเหลือ

- Tests ใช้ mocked Auth/session events และ isolated DB ตามแต่ละ suite ไม่ใช่การเปลี่ยนรหัสผ่าน/ข้อมูลบัญชีจริง
- ยังต้องสาธิต hosted สมัคร–ยืนยันอีเมล–อนุมัติ–เข้าเรียน–Logout และเก็บภาพ 6 หน้าตามขอบเขตตรวจรับ
- Source ZIP เป็น working tree snapshot พร้อม SHA-256 manifest ยังไม่ได้ commit/push หรือกำหนด release tag จากการแก้รอบนี้
- ไม่มี migration หรือการเปลี่ยนฐานข้อมูลจริงในงานแก้ Auth รอบนี้
