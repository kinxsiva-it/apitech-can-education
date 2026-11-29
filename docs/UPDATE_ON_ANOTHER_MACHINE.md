# อัปเดตงานบนโน้ตบุ๊กอีกเครื่อง

30 พฤศจิกายน 2026 · branch `features/admin-cms`

งานรอบนี้แบ่ง commit ตามส่วน: API/ฐานข้อมูลกู้คืนรูป, CMS navigation/session, Education auth/สมัครโดยรอ Admin และเอกสารส่งมอบ ไม่ได้ merge เข้า main

## ดึงโค้ด

ตรวจ `git status` ก่อน หากมีงานแก้ค้างให้เก็บเป็น commit บน branch ของงานนั้นก่อน ไม่ใช้ reset หรือ force pull ทับงาน

```powershell
git fetch origin
git switch features/admin-cms
git pull --ff-only origin features/admin-cms
npm ci
```

ใช้ Node.js 22.12 ขึ้นไปตาม engines ใน package.json หาก fast-forward ไม่ได้ให้ตรวจ commit ที่ต่างกันก่อน ไม่ใช้ force push

## Environment ที่ต้องมีในเครื่องนั้น

ไฟล์ต่อไปนี้ถูก ignore และไม่มากับ Git:

- `apps/education-web/.env.local` อ้างอิง `apps/education-web/.env.example`
- `apps/admin-web/.env.local` อ้างอิง `apps/admin-web/.env.example`
- `apps/api/.env.local` อ้างอิง `apps/api/.env.example`

ถ้ามีอยู่แล้วให้ตรวจค่าของเดิม ไม่คัดลอก example ทับไฟล์จริง ทั้งสามแอปต้องชี้ Supabase project เดียวกัน ห้ามใส่ secret/service-role key ใน frontend และไม่ส่ง credentials ผ่าน commit หรือเอกสารนี้

## เปิดระบบ

```powershell
npm run dev:all
```

- Education: http://localhost:5173
- Admin CMS: http://localhost:5174
- API health: http://localhost:3000/api/health

รอบนี้ปิด Confirm Email บน hosted Supabase ของโปรเจกต์แล้ว เป็นค่ากลางของโปรเจกต์ ไม่ต้องปิดซ้ำบนโน้ตบุ๊ก สมัครใหม่ → รอ Admin → เข้า Education ดู [นโยบาย](AUTH_ADMIN_APPROVAL_ONLY.md)

Migration กู้คืนรูปที่อยู่ใน commit นี้ apply บน hosted project เดิมแล้ว ไม่ reset ฐานข้อมูลหรือ apply ซ้ำเพียงเพราะเปลี่ยนเครื่อง หากใช้ Supabase project ใหม่ต้องวางแผน deploy migrations และตั้ง Auth configuration แยกต่างหาก

## ตรวจหลังเปิด

กรณี 401 ที่ยังไม่รู้สาเหตุ ให้รัน `npm run diagnose:auth` จาก root ของ repo แล้วส่งผลได้ คำสั่งอ่านค่า development env ของ Admin ตามลำดับ Vite และ API ตามลำดับไฟล์/ตัวแปร shell ตรวจ URL/Key ว่าตรงกันและเรียก Auth settings แบบอ่านอย่างเดียว ไม่แสดง Key ไม่รับรหัสผ่าน ไม่สมัครหรือส่งเมล และไม่ตรวจ session ผู้ใช้ ค่า `key_accepted` แปลเพียงว่า settings endpoint รับ key ไม่ได้ยืนยันว่า Login/session ใช้ได้ หากแก้ environment ต้อง restart โปรแกรมที่รันอยู่ก่อน

หาก CMS แสดง 401 `Invalid or expired access token` หลังตรวจ env/restart/Login ใหม่แล้ว ให้ดู Terminal ฝั่ง API: ตอนเริ่มมี `Supabase Auth target: <host>` แสดงค่า server ที่ใช้จริง และเมื่อ Auth ปฏิเสธมี `Supabase Auth rejected: host=... status=... code=...` ส่งเฉพาะสองบรรทัดนี้ให้ Dev ได้ ไม่มี token/key/password หรือข้อความ upstream ดิบอยู่ใน log นี้ ค่า status เป็นค่าที่ SDK ส่งกลับ (เช่น session_not_found ถูก SDK แปลงเป็น 400) ไม่ใช่การยืนยันว่า token หมดอายุเสมอ รหัส unspecified ยังต้องตรวจ gateway/provider เพิ่ม ไม่เปลี่ยนสิทธิ์ Admin หรือข้ามการตรวจ token เพื่อแก้ 401

เปิดหน้าเว็บใหม่ ตรวจสมัครด้วยอีเมลทดสอบที่ยังไม่มีบัญชี เห็นคำขอใน CMS และให้ Admin อนุมัติ บัญชี pending ต้องเปิด `/learn` ไม่ได้ ทดสอบนี้ยังต้องใช้บัญชีจริง ไม่ถือว่า automated tests ยืนยันการส่งมอบครบแล้ว

ชุดตรวจอัตโนมัติที่รันล่าสุด: Auth 74, Admin 29, DB 14, API 25 รวม 142 ผ่าน; build ผ่าน; lint ไม่มี error มี warnings เดิม 4 รายการ การตรวจเหล่านี้ไม่ส่งเมลและไม่สร้างบัญชี hosted เพิ่ม
