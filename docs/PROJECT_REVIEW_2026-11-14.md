# ตรวจ Education / Admin CMS / API — 14 พฤศจิกายน 2026

ฐานตรวจ: branch `features/admin-cms`, commit `b714d15`
ตรวจโค้ด รัน build/lint/test ที่มีอยู่ ตรวจ dependency ฝั่ง production และอ่าน catalog/permissions บน Supabase จริง
การตรวจฐานเดิมไม่ได้แก้ business logic หรือ deploy; การแก้ไข F01–F04 ภายหลังบันทึกผลไว้ด้านล่าง ไม่มีการเปลี่ยนข้อมูลสมาชิก/บทเรียนหรือส่งอีเมลจริง

## ผลหลังแก้ F01–F04

- F01 ร่างคงอยู่ระหว่าง refresh token สำหรับบัญชีเดิม; F02 เตือน Back/Forward, เมนูและ logout ด้วย dialog ของ CMS
- F03 จำนวนคำขอ/notification เก็บผลสำเร็จล่าสุดเมื่อ refresh ล้มเหลว พร้อมสถานะและ Retry ไม่แทนจำนวนที่ยังไม่ทราบด้วยศูนย์
- F04 เพิ่ม upload intents, cleanup ที่ตรวจสิทธิ์และลงทะเบียนแข่งกันด้วย row lock, และคำสั่งกู้คืนงานค้างแบบ dry run เป็นค่าเริ่มต้น ไม่อ้างว่า Storage และ PostgreSQL อยู่ใน transaction เดียวกัน
- Tests รวม **104 ผ่าน**: Admin 29, Education Auth 25, Motor 6, API/worker/recovery 25, isolated DB 14 และ Postman 5
- Build Contracts/API/Education/Admin ผ่าน; lint ไม่มี error มีคำเตือนเดิม 4 รายการ และ Vite ยังเตือน bundle ขนาดใหญ่
- Apply `20261114000100_cms_upload_recovery.sql` บน Supabase `zkhrylfgslbcgcwhdmpt` แล้ว ตรวจ catalog/permissions แบบ read-only **26/26 ผ่าน** (สมาชิก 11, CMS 7, recovery 8)
- ไม่ได้รัน cleanup --apply บน hosted Storage, ไม่ส่งอีเมล, ยังไม่ commit/push หรือ deploy แอป
- คำสั่ง dry run ของ recovery ยังเรียกจากเครื่องนี้ไม่ได้ เพราะ `apps/api/.env.local` ไม่มี `SUPABASE_SECRET_KEY`; ตั้งค่าฝั่ง server ก่อนใช้งานคำสั่ง/ตั้ง scheduler เท่านั้น ไม่ใส่ secret ใน frontend การ cleanup ของ API ปกติใช้ JWT Admin
- ยังต้องตรวจ flow ภาพบน browser จริง, ตั้ง hosting/monitoring/backup/scheduler และพิจารณาปรับ bundle/ขนาด logo ก่อน production เต็มรูปแบบ; Simulator และ content ของลูกค้าเป็นงานแยก

## ข้อค้นพบ เรียงตามความสำคัญ

### F01 — P1: Refresh token ทำให้ร่าง CMS ที่ยังไม่บันทึกหาย — แก้ไขแล้ว

อัปเดตหลังตรวจ: รักษา Editor เดิมระหว่าง `TOKEN_REFRESHED` เฉพาะบัญชีเดิมที่เคยตรวจสิทธิ์แล้ว และใช้ token ใหม่ในการบันทึก ไม่เขียนทับร่าง/optimistic version จากผลโหลดใหม่ หากเปลี่ยนบัญชี ออกจากระบบ ตรวจสิทธิ์ไม่สำเร็จ หรือสิทธิ์ถูกถอน จะปิดพื้นที่ Admin ตามเดิม

Content loader เปิดการรักษาข้อมูลเฉพาะหน้าแก้ไขและบัญชี/หมวดเดิม รองรับการโหลดล้มเหลวชั่วคราวและ Retry โดยไม่ unmount Editor แต่ไม่เก็บข้อมูลต่อเมื่อ endpoint เนื้อหาตอบ 401/403 ไม่เพิ่มการเก็บร่างลง localStorage และไม่ได้เปลี่ยนพฤติกรรม loader ของหน้ารายการอื่น

ผลตรวจหลังแก้: Admin tests **21/21 ผ่าน** (เพิ่ม 10 regression cases), `npm run build:admin` ผ่าน, `npm run lint` ไม่มี error และมี warning เดิม 4 รายการ ครอบคลุม token ใหม่, HTTP 503/Retry, 401/403, เปลี่ยนบัญชี, ถอนสิทธิ์/ตรวจสิทธิ์ล้มเหลว, optimistic version conflict และผล refresh เก่าที่กลับมาช้า เป็น mocked Auth/HTTP tests ไม่ใช่การทดสอบ browser จริง

รายละเอียดสาเหตุเดิมก่อนแก้ (เลขบรรทัดอ้างอิงฐานตรวจ):

- `apps/admin-web/src/auth/AdminProvider.tsx:100` ใช้ access token เป็น key ของผลสิทธิ์ เมื่อ token เปลี่ยน `current` เป็น null และ `checking` เป็น true
- `apps/admin-web/src/app/App.tsx:147` คืน Busy แทน Outlet ทำให้ Shell/Editor unmount
- `apps/admin-web/src/features/content/ContentPage.tsx:60` เก็บร่างใน component state; เมื่อ mount ใหม่โหลดเฉพาะร่างที่เคยบันทึก จึงสูญเสียข้อความที่ยังไม่บันทึก
- แม้แก้ Provider อย่างเดียว ก็ต้องดู resource loader ที่ `ContentPage.tsx:675` ด้วย เพราะ token เปลี่ยนทำให้ data เป็น undefined และ Editor ถูกถอดได้อีกทาง
- **ยืนยันด้วย probe:** เพิ่มรายการและแก้ชื่อโดยไม่ Save แล้ว emit `TOKEN_REFRESHED` สำหรับ user เดิม พบว่ารายการและข้อความหายหลังตรวจสิทธิ์รอบใหม่
- แนะนำรักษาสถานะ editor สำหรับ user เดิมระหว่าง refresh พร้อมแยกการตรวจสิทธิ์ออกจาก lifecycle ของร่าง และยังต้องปิดสิทธิ์ทันทีเมื่อเปลี่ยน user/ตรวจไม่ผ่าน

### F02 — P2: Browser Back ข้ามการเตือนร่างที่ยังไม่บันทึก — แก้ไขแล้ว

อัปเดตหลังตรวจ: ใช้ data router (`app/router.tsx`) และ `useBlocker` ผ่าน `shared/UnsavedChangesGuard.tsx` แทนการดัก click ทั่ว document ครอบคลุมเมนู, Browser Back/Forward และการออกจากระบบที่ผู้ใช้กดเอง โดยไม่ขัดขวางการปิดสิทธิ์เมื่อ session/สิทธิ์ไม่ผ่าน

คำเตือนภายใน CMS ใช้ native dialog แบบ smoky glass, ไอคอนสีอำพัน, ข้อความผลกระทบ และปุ่ม “กลับไปแก้ไข” / “ออกโดยไม่บันทึก” พร้อมชื่อและคำอธิบายสำหรับ screen reader ปิดหรือ Escape เท่ากับยกเลิกการเปลี่ยนหน้า ปุ่มกลับไปแก้ไขรับ focus เริ่มต้น และไม่อนุญาตให้ออกระหว่างกำลังบันทึก การ Reload/ปิดแท็บ/ออกไปนอกแอปยังใช้ `beforeunload` แบบมาตรฐานของ browser ซึ่งเว็บปรับข้อความและหน้าตาไม่ได้และมีข้อจำกัดตาม browser

ผลตรวจหลังแก้: Admin **27/27 tests ผ่าน** (เพิ่ม 6 กรณีจาก F01) รวม history Back/Forward จริงใน JSDOM, ยกเลิก/ยืนยันออก, ปิด/Escape, เมนู, logout, การถอดคำเตือนหลัง Save และ beforeunload; build ผ่าน, lint มีเฉพาะ 4 warnings เดิม ยังไม่ได้ตรวจภาพและ focus trap บน browser/device จริง

รายละเอียดสาเหตุเดิมก่อนแก้:

- `apps/admin-web/src/features/content/ContentPage.tsx:90` ป้องกันก่อน unload และ `:97` ดักเฉพาะการคลิกลิงก์
- Browser history Back/Forward เป็น navigation ของ SPA ไม่ได้คลิกลิงก์และไม่ unload เอกสาร จึงไม่ผ่านการยืนยัน
- **ยืนยันด้วย probe:** สร้างร่างที่ยังไม่บันทึก แล้วใช้ history.back() พบว่ากลับ Dashboard ได้ และ confirm ไม่ถูกเรียก แม้กำหนดให้ confirm ตอบยกเลิกไว้
- แนะนำ route blocker ที่ครอบคลุม history navigation และทดสอบ reload, menu link, Back/Forward, logout แยกกัน

### F03 — P2: เลขคำขอหายเมื่อ API นับคิวโหลดไม่สำเร็จ — แก้ไขแล้ว

รักษาข้อมูลเดิมเฉพาะ resource ของ count โดยผูก user/path และไม่รักษาข้อมูลเมื่อ 401/403 แสดงข้อความเตือนและปุ่ม Retry; หากยังไม่มีข้อมูลสำเร็จจะแจ้งว่ายังไม่ทราบจำนวน ทดสอบ refresh ล้มเหลว, token refresh ระหว่าง outage, การกู้คืนค่าใหม่เป็นศูนย์ และ first-load failure ผ่าน

รายละเอียดสาเหตุเดิมก่อนแก้:

- `apps/admin-web/src/shared/useResource.ts:23` บันทึก error โดยทิ้งข้อมูลเดิม
- `apps/admin-web/src/app/App.tsx:209` จึงได้ pendingCount undefined และ `:335` ซ่อน badge เช่นเดียวกับกรณีไม่มีคำขอ
- การ refresh ปกติมี previousData ช่วยแล้ว แต่เมื่อ request ล้มเหลวจะไม่เหลือค่าเดิม
- **ยืนยันด้วย probe:** เริ่มจากคำขอ pending 1 รายการ แล้วให้เฉพาะ endpoint รายการสมาชิกตอบ 503 และ refresh counts พบว่า badge หายทั้งที่ไม่มีการอนุมัติ/ปฏิเสธ
- แนะนำเก็บ last successful count เฉพาะบัญชี/endpoint เดิม พร้อมสถานะแจ้งว่า refresh ไม่สำเร็จ ห้ามแทน unknown ด้วยศูนย์ และต้องล้าง cache เมื่อเปลี่ยนบัญชี

### F04 — P2: อัปโหลดรูปและลงทะเบียน metadata ยังไม่เป็นงาน atomic — เพิ่มการกู้คืนแล้ว

สร้าง intent ก่อน Storage; registration กับ cleanup ใช้ row lock เดียวกัน หาก metadata commit แต่ response สูญหายจะไม่ลบรูป หาก claim cleanup ก่อน จะห้าม registration ที่กลับมาช้า Delete policy อนุญาตเฉพาะ path ของ owner ที่ claim แล้วและไม่มี asset การลบใช้ Storage API ไม่ลบ metadata ของ Storage ด้วย SQL

เพิ่มคำสั่ง `recover:media` (ค่าเริ่มต้น read-only; `--apply` ลบหลัง claim สูงสุด 50 งาน) service-only listing และ grace period 15 นาทีสำหรับ uploading มี audit log และเก็บ intent สำหรับ Retry รวมถึง late Storage write ผ่านการทดสอบ mocked Storage/isolated DB ทั้ง success, failure, lost response, ownership, late registration และ service permissions รายละเอียดการตั้งค่าอยู่ใน [ADMIN_CMS.md](ADMIN_CMS.md)

ยังไม่ได้รันคำสั่งลบไฟล์ hosted หรือทดสอบภาพบน browser จริง ต้องตั้ง server secret/scheduler หากต้องการ periodic recovery ไฟล์เก่าก่อน migration ที่ไม่มี intent และรูปที่ลงทะเบียนแล้วแต่ไม่ได้ผูกบทเรียนไม่ถูกลบอัตโนมัติ ต้องวางแผน retention แยกเพื่อเก็บประวัติอย่างถูกต้อง

รายละเอียดสาเหตุเดิมก่อนแก้:

- `apps/api/src/modules/content/content.controller.ts:199` อัปโหลด object ก่อน แล้ว `:208` เรียก register_cms_asset
- หาก upload สำเร็จแต่ลงทะเบียนล้มเหลว จะมีไฟล์ที่ไม่มี metadata หรือไม่ได้ผูกกับร่าง ขณะที่ UI รายงานล้มเหลวและอาจอัปโหลดซ้ำ
- เป็นข้อจำกัดจากการอ่านโค้ดและมีบันทึกไว้ใน ADMIN_CMS.md แล้ว ไม่ได้จงใจทำให้ Storage จริงล้มเหลวเพื่อทดสอบ
- แนะนำสถานะการอัปโหลด/กระบวนการกู้คืนหรือ cleanup แบบจำกัดสิทธิ์ โดยต้องไม่ลบรูปที่เวอร์ชันเก่าอ้างอิง

## สถานะแต่ละส่วน

| ส่วน | ผลตรวจ | สิ่งที่ยังต้องทำ |
|---|---|---|
| Education | TypeScript/Vite build ผ่าน, Auth 25 tests และ Motor GLB 6 tests ผ่าน | CAN engine, ECU/scheduler/scenarios, decoder และ Monitor ยังไม่สมบูรณ์; ไม่ถือเป็น simulator พร้อมส่งมอบครบ |
| Admin CMS | หลังแก้ F01–F03 มี 29 tests ผ่าน | ทดสอบ browser จริงและ content ที่ลูกค้าจะส่ง |
| API/DB | API/worker/recovery 25 tests, isolated PostgreSQL 14 tests, Postman 5 tests ผ่าน | ตั้ง recovery server secret/scheduler, hosting/monitoring/backup และทดสอบ hosted image flow |

ฐานตรวจเดิมรวม **76 tests ผ่าน**; หลังแก้รวม **104 tests ผ่าน**
เพิ่ม probe ชั่วคราว 3 กรณีเพื่อยืนยัน F01–F03 แล้วนำไฟล์ probe ออก ไม่เพิ่มการทดสอบที่ยืนยันพฤติกรรมผิดเป็น baseline ถาวร
Probe ทั้งสามยืนยันพฤติกรรมปัจจุบัน ไม่ใช่ผลตรวจว่าปัญหาได้รับการแก้แล้ว

## Build / Lint / Dependency / Export

- `npm run build` ผ่าน Contracts, API, Education และ Admin
- `npm run lint` ไม่มี error มี warning 4 รายการ: สองรายการจากการแก้ camera ใน MotorCameraRig และสองรายการจากการใช้ ref.current ใน effect cleanup ของ mobile drawer
- Camera warnings ต้องประเมินร่วมกับรูปแบบ imperative ของ Three.js ไม่ถือว่าเป็น bug จาก warning เพียงอย่างเดียว
- Production dependency audit (`npm audit --omit=dev`) รายงาน 0 known vulnerabilities ณ เวลาตรวจ ไม่ได้หมายความว่าทดสอบ security ครบทุกมิติ
- Vite เตือน JS chunk เกิน 500 kB ในทั้งสอง frontend; logo PNG ประมาณ 1 MB ควรปรับขนาดสำหรับเว็บภายหลัง
- `npm run export:html` ผ่าน ได้ standalone HTML ขนาดประมาณ 6.88 MiB

## Supabase จริง — ผลตรวจฐานเดิมแบบอ่านอย่างเดียว

- `supabase/checks/verify-cms.sql`: 7/7 ผ่าน
- `supabase/checks/verify-member-access.sql`: 11/11 ผ่าน
- ยืนยัน RLS, grants, checked RPC, audit/Auth triggers, private image bucket และ service-only worker RPC
- ไม่มีการเปลี่ยนข้อมูลจริงหรือ claim คิวอีเมลจากการตรวจ catalog

## ขอบเขตและลำดับแก้ไข

1. F01 แก้ไขและเพิ่ม regression tests แล้ว; ยังควรทดสอบ token refresh บน browser จริงก่อน deploy
2. F02–F03 แก้ไขพร้อม regression tests แล้ว
3. F04 เพิ่ม intent/compensation/recovery แล้ว; ตั้ง scheduler/secret และกำหนด retention พร้อมพิจารณาลด asset/bundle ก่อนขยายการใช้งาน
4. ทดสอบบน browser/device จริงและ hosted integration เพิ่มก่อน deploy
5. แยกงาน Simulator/Decoder ที่ยังขาดออกจากการตรวจรับ CMS

รอบนี้ไม่ได้ตรวจด้วย browser automation, ไม่ใช่ penetration test, และ automated API/UI tests ใช้ mocked Auth/HTTP ร่วมกับ isolated DB ตามโครงทดสอบเดิม
ไม่มีการยืนยันว่าทุกกรณีบน browser/Storage/SMTP จริงผ่านจากผล tests ชุดนี้
