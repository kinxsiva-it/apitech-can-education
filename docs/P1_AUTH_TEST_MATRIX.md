# ตารางผลทดสอบสมาชิกและความปลอดภัย P1

> ตารางนี้เป็นผลตามนโยบายวันที่ 29 พฤศจิกายน 2026 ก่อนเปลี่ยนการสมัคร วันที่ 30 พฤศจิกายนเจ้าของยกเลิกการยืนยันอีเมลสำหรับสมัครใหม่ ดู [นโยบายและผลทดสอบล่าสุด](AUTH_ADMIN_APPROVAL_ONLY.md) เคสที่บังคับยืนยันอีเมลในตารางเดิมต้องปรับเกณฑ์ก่อนตรวจรับ ไม่ใช้เป็นหลักฐาน flow ใหม่ผ่าน end-to-end

วันที่ตรวจ: 29 พฤศจิกายน 2026

ครอบคลุมรายการที่เจ้าของให้มา 65 เคส: Register 14, Login 14, Logout 6, Password 9, Security 12 และ UI/UX 10

## วิธีอ่านผล

- **ผ่าน local**: มี automated assertion ผ่านในขอบเขตหน้าเว็บจำลอง, HTTP fixture หรือ isolated PostgreSQL ที่ระบุ ไม่ใช่ hosted end-to-end
- **บางส่วน**: ตรวจบางชั้นได้แล้ว แต่ยังขาดการยืนยันจาก Supabase/SMTP/session/browser จริง หรือยังต้องยืนยัน expected result ที่ปรับให้ตรงสถาปัตยกรรม
- **รอระบบจริง**: ยังไม่ได้ทดสอบเงื่อนไขจริงในรอบนี้
- **ยืนยันเกณฑ์**: ต้องตกลงวิธีตรวจให้ตรงสถาปัตยกรรมก่อนรับรองผล ไม่ถือว่า Pass หรือ Fail โดยอัตโนมัติ

จำนวน 65 เคสธุรกิจไม่เท่ากับจำนวน automated tests เพราะหนึ่งเคสอาจมีหลาย assertions และหนึ่ง test อาจครอบคลุมหลายเคส

ผลจัดกลุ่ม: ผ่าน local 29 เคส, บางส่วน 25 เคส, รอระบบจริง 10 เคส และยืนยันเกณฑ์ 1 เคส ไม่ใช่ 65 เคสที่ผ่าน end-to-end แล้วทั้งหมด

## ผลชุดทดสอบที่รัน

| ชุดตรวจ | ผล |
|---|---|
| Education Auth/UI | 72 ผ่าน (เดิม 53 เพิ่ม 19) |
| Admin | 29 ผ่าน |
| API/worker/recovery | 25 ผ่าน |
| Isolated PostgreSQL | 14 ผ่าน |
| Postman artifacts | 5 ผ่าน |
| รวม automated tests | 145 ผ่าน |
| Build | ผ่าน Contracts/API/Education/Admin |
| Lint | ไม่มี error มี warnings เดิม 4 รายการ |

หลักฐาน log บนเครื่องเจ้าของ: `E:\NephroFlow-CP25OR3\APITech-P1-Test-Results\2026-11-29\` แยก `auth.log`, `admin.log`, `api.log`, `database.log`, `postman.log`, `build.log`, `lint.log`

ทดสอบใน repo working tree ปัจจุบัน ยังไม่สร้าง Source ZIP ส่งมอบฉบับใหม่จากการเปลี่ยน flow สมัครรอบนี้ ZIP ส่งมอบวันที่ 26 พฤศจิกายนเป็นเวอร์ชันก่อนปรับ dropdown และ registration UX ล่าสุด

## Expected results ที่ต้องใช้ให้ตรงระบบ

1. **REG-006**: บัญชีซ้ำต้องไม่ถูกสร้างเพิ่ม แต่ไม่บังคับให้เปิดเผยว่าอีเมลมีในระบบ Supabase อาจปกปิดข้อมูลบัญชีซ้ำตามการตั้งค่า ทดสอบข้อความเมื่อ Auth ตอบ `user_already_exists` แล้ว; ยังต้องตรวจ no-duplicate บน provider จริง ไม่เพิ่ม API ตรวจว่าอีเมลใดมีบัญชี
2. **REG-013**: เมื่อปิดหน้า คำขอที่ถึง server แล้วอาจสร้างบัญชี unconfirmed สำเร็จได้ ไม่สามารถรับประกันว่าจะไม่มีบัญชีค้างโดยยกเลิกฝั่ง browser เพียงอย่างเดียว เกณฑ์ที่เหมาะสมคือข้อมูลไม่เสียหาย ไม่มีการ redirect จาก component ที่ออกไปแล้ว และบัญชี unconfirmed กลับมายืนยัน/ขอเมลใหม่ได้ การล้างบัญชีที่ไม่ยืนยันเป็น retention แยก
3. **LOG-010**: สมาชิก suspended อาจยังยืนยันรหัสผ่านผ่าน Auth ได้ แต่ต้องถูกปิด Education และ API ที่จำกัดสิทธิ์ และเห็นสถานะระงับ นโยบายปัจจุบันไม่ได้ ban บัญชีที่ Supabase Auth
4. **SEC-010**: ปัจจุบัน React SPA ใช้ Supabase SDK session ใน browser storage ไม่ได้ใช้ application auth cookie แบบ HttpOnly จึงต้องตรวจการจัดเก็บ token/XSS/HTTPS ตามสถาปัตยกรรม หากกำหนดให้ใช้ HttpOnly cookies เป็นข้อบังคับ ต้องออกแบบ Backend session เพิ่ม ไม่กรอกว่า cookie flags ผ่านทั้งที่ระบบไม่ใช้

## 1 Register

| ID | Test case | Expected result สำหรับระบบนี้ | Priority | ผล | หลักฐานและสิ่งที่ยังขาด |
|---|---|---|---|---|---|
| REG-001 | สมัครด้วยข้อมูลถูกต้อง | รับคำขอและไปหน้ายืนยันอีเมล | High | บางส่วน | UI ส่ง metadata/redirect ถูก; ยังไม่สร้างบัญชีและรับเมลจริงในรอบนี้ |
| REG-002 | ไม่กรอกชื่อ | Required ใต้ช่องและ focus ช่องชื่อ | High | ผ่าน local | `shows field errors and focuses the first invalid field` |
| REG-003 | ไม่กรอก Email | Required และไม่เรียก Auth | High | ผ่าน local | test ชื่อ REG-003 |
| REG-004 | ไม่กรอก Password | Required และไม่เรียก Auth | High | ผ่าน local | test ชื่อ REG-004 |
| REG-005 | Email ผิด format | แจ้ง Email Invalid | High | ผ่าน local | test ชื่อ REG-005 |
| REG-006 | Email ซ้ำ | ไม่สร้างบัญชีเพิ่ม พร้อมข้อความตามนโยบายไม่เปิดเผยบัญชี | High | บางส่วน | ทดสอบ UI เมื่อ Auth ตอบ existing-account error ผ่าน; no-duplicate บน provider ยังรอตรวจ |
| REG-007 | Password สั้น | ปฏิเสธต่ำกว่า 8 ตัวอักษร | High | ผ่าน local | `rejects short passwords` |
| REG-008 | Confirm ไม่ตรง | แจ้งใต้ช่องยืนยันและไม่ส่ง | High | ผ่าน local | tests mismatch และการแก้ค่าแล้ว error หาย |
| REG-009 | Password มีอักขระพิเศษ | ส่งค่าตามที่กรอกโดยไม่เปลี่ยนตามนโยบาย | Medium | บางส่วน | test REG-009 ส่งค่าพิเศษครบ; policy จริงของ provider ยังไม่ได้ทดสอบ |
| REG-010 | Email ตัวใหญ่/เล็ก | ส่งค่าอย่างถูกต้องและ provider ไม่สร้างบัญชีซ้ำจาก case | Medium | บางส่วน | UI ไม่เปลี่ยน password/email โดยไม่ตั้งใจ; normalization/uniqueness ที่ Auth ต้องตรวจจริง |
| REG-011 | ช่องว่างล้วน | ปฏิเสธชื่อ อีเมล รหัสผ่านที่ว่าง | High | ผ่าน local | name/password probes และ validation; รหัสผ่านมีช่องว่างร่วมกับตัวอื่นไม่ถูก trim |
| REG-012 | กดสมัครซ้ำเร็ว | ส่งคำขอเดียวระหว่าง pending | High | บางส่วน | double-click UI ผ่าน; provider uniqueness ต้องยืนยันแยก |
| REG-013 | ออก/ปิดหน้าระหว่างสมัคร | ไม่มี late redirect; บัญชีที่ server อาจสร้างแล้วต้องกลับมาดำเนินการต่อได้ | Medium | บางส่วน | late navigation regression ผ่าน; close-tab/SMTP/provider consistency รอตรวจ |
| REG-014 | สมัครแล้วแสดงสถานะ | แสดงอีเมลเดิม ขั้นตอน และ cooldown โดยไม่เปิดสิทธิ์เรียนทันที | High | ผ่าน local | verification flow, read-only email และ countdown tests |

## 2 Login

| ID | Test case | Expected result | Priority | ผล | หลักฐานและสิ่งที่ยังขาด |
|---|---|---|---|---|---|
| LOG-001 | Email/Password ถูก | เข้าได้หลัง Auth และ API ตรวจสิทธิ์ | High | บางส่วน | sign-in + API approval UI ผ่าน; actual Auth ยังไม่ตรวจ |
| LOG-002 | Password ผิด | ไม่เข้าเรียนและแจ้งข้อความปลอดภัย | High | บางส่วน | invalid_credentials handler ผ่าน ไม่ใช่การเทียบ password จริง |
| LOG-003 | Email ไม่มี | ไม่เข้าเรียน ไม่เปิดเผยรายละเอียดภายใน | High | บางส่วน | ใช้ handler เดียวกับ invalid credentials; ต้องทดสอบ provider จริง |
| LOG-004 | ไม่กรอก Email | Browser validation หยุด request | High | ผ่าน local | test LOG-004 |
| LOG-005 | ไม่กรอก Password | Browser validation หยุด request | High | ผ่าน local | test LOG-005 |
| LOG-006 | Email format ผิด | Browser validation หยุด request | Medium | ผ่าน local | test LOG-006 |
| LOG-007 | Email ตัวใหญ่/เล็ก | ส่งค่าและ provider จัดการ identity ถูกต้อง | Medium | บางส่วน | test LOG-007 ตรวจค่า request; actual matching รอ Auth จริง |
| LOG-008 | Password case ผิด | Auth ปฏิเสธ; UI ไม่เปลี่ยน case | High | บางส่วน | ส่ง password case เดิม; actual comparison ต้อง provider |
| LOG-009 | กด Login ซ้ำ | ไม่ส่งซ้ำระหว่าง pending | Medium | ผ่าน local | test LOG-009 และ UI-005 |
| LOG-010 | บัญชี suspended | ห้ามเข้า Education/protected API แม้มี Auth session | High | บางส่วน | UI/API fixture/DB deny ผ่าน; ใช้เกณฑ์ปรับข้างต้นและรอ hosted |
| LOG-011 | ยังไม่ Verify | แสดงยืนยันอีเมลและไม่เปิดเนื้อหา | High | บางส่วน | test LOG-011 เมื่อ provider แจ้ง email_not_confirmed; ต้องตรวจการตั้งค่า confirm email จริง |
| LOG-012 | Redirect หลัง Login | approved ไป learn; pending/rejected/suspended ไปหน้าสถานะ | High | ผ่าน local | AuthRoutes gate tests |
| LOG-013 | Refresh หน้า | คืน session แล้วตรวจ API ก่อนเปิดสิทธิ์ | High | บางส่วน | getSession bootstrap/revalidation tests ผ่าน แต่ไม่ยืนยัน SDK persistence จาก browser reload |
| LOG-014 | เปิดแท็บใหม่ | คืนสถานะและแยกบัญชีถูกต้อง | Medium | รอระบบจริง | ยังไม่ได้ทดสอบ browser tabs + SDK storage จริง |

## 3 Logout

| ID | Test case | Expected result | Priority | ผล | หลักฐานและสิ่งที่ยังขาด |
|---|---|---|---|---|---|
| OUT-001 | กด Logout | ซ่อน protected UI และล้าง session ของแอป | High | ผ่าน local | Education/Admin logout tests รวม remote failure |
| OUT-002 | กลับ Protected หลัง Logout | ไม่มี session แล้วเข้าเนื้อหาไม่ได้ | High | ผ่าน local | logout UI + guest route gate + API default-deny |
| OUT-003 | Back หลัง Logout | ต้องไม่กลับมาใช้งาน protected state | High | รอระบบจริง | ต้องตรวจ browser history/BFCache ของ Education จริง ไม่ใช้ผล Admin unsaved-navigation มาแทน |
| OUT-004 | Refresh หลัง Logout | ไม่คืน session ที่ออกแล้ว | High | บางส่วน | ตรวจการล้าง storage แล้ว แต่ SDK reload จริงยังต้องตรวจ |
| OUT-005 | Token หมดอายุ | refresh ตามนโยบาย หรือปิดสิทธิ์เมื่อ refresh/ตรวจไม่ได้ | High | บางส่วน | token refresh, denied/error และ fixture 401 ผ่าน; JWT หมดอายุจริงต้อง hosted |
| OUT-006 | Logout หลายแท็บ | แท็บอื่นตอบสนองต่อ session change | Medium | รอระบบจริง | ต้องใช้ browser 2 แท็บที่แชร์ auth storage จริง |

## 4 Forgot และ Reset Password

| ID | Test case | Expected result | Priority | ผล | หลักฐานและสิ่งที่ยังขาด |
|---|---|---|---|---|---|
| PWD-001 | Email มีจริง | รับคำขอ reset และส่งขั้นตอนตาม provider | High | บางส่วน | SDK request/redirect ถูก; การส่งเมลจริงยังไม่ตรวจ |
| PWD-002 | Email ไม่มี | ตอบข้อความกลาง ไม่บอกว่ามีบัญชีหรือไม่ | High | บางส่วน | success copy เป็นข้อความกลาง ไม่มี lookup เอง; ต้องตรวจ actual Auth response |
| PWD-003 | Recovery token ถูก | เปลี่ยน password ของ owner แล้วออกไป Login | High | บางส่วน | mocked recovery flow และ owner isolation ผ่าน; ไม่เปลี่ยน credentials จริง |
| PWD-004 | Token หมดอายุ | ไม่เปิดฟอร์มเปลี่ยน password ที่ใช้งานได้ | High | บางส่วน | expired link parser/UI guards ผ่าน; token อายุจริงยังไม่ตรวจ |
| PWD-005 | Token ใช้แล้ว | provider ปฏิเสธ reuse | High | รอระบบจริง | ต้องใช้ลิงก์จริงและทดสอบใช้ซ้ำ |
| PWD-006 | Password ใหม่ผิด policy | ปฏิเสธต่ำกว่า 8 ตัว ช่องว่างล้วน หรือเกิน 72 bytes | High | ผ่าน local | tests PWD-006 และ byte limit guards; policy เสริมของ provider แยกตรวจ |
| PWD-007 | Confirm ไม่ตรง | ไม่เรียก updateUser | Medium | ผ่าน local | test PWD-007 |
| PWD-008 | Login รหัสเก่า | Auth ปฏิเสธหลัง reset สำเร็จ | High | รอระบบจริง | ไม่ใช้ mock มายืนยัน cryptographic password change |
| PWD-009 | Login รหัสใหม่ | Auth ยอมรับตามสิทธิ์สมาชิก | High | รอระบบจริง | ต้องทำต่อจาก reset บัญชีทดสอบจริง |

## 5 Security

| ID | Test case | Expected result | Priority | ผล | หลักฐานและสิ่งที่ยังขาด |
|---|---|---|---|---|---|
| SEC-001 | ไม่ Login เปิด Dashboard | Route redirect และข้อมูล API ตอบ 401 | Critical | ผ่าน local | Auth gate + real Nest HTTP fixture default-deny |
| SEC-002 | แก้ User ID | ไม่อ่าน/เขียนข้อมูลผู้อื่น | Critical | ผ่าน local | owner filters, strict input และ isolated DB RLS/direct-write tests |
| SEC-003 | แก้ Role ใน client | ไม่เพิ่มสิทธิ์ | Critical | ผ่าน local | API ไม่เชื่อ metadata role และ SQL ป้องกัน self-promotion |
| SEC-004 | Expired token | Auth ตรวจไม่ผ่านและ API ปฏิเสธ | High | บางส่วน | HTTP fixture 401 ผ่าน; ยังไม่ตรวจ JWT อายุจริงกับ Supabase |
| SEC-005 | Forged token | signature/identity ไม่ผ่านแล้ว API ปฏิเสธ | Critical | บางส่วน | API เรียก getUser ไม่ใช่ decode เชื่อเอง; fixture ไม่ใช่การตรวจ signature จริง |
| SEC-006 | SQL injection ใน Login | ไม่ bypass Auth/สิทธิ์หรือรั่ว SQL | Critical | บางส่วน | รูปแบบ email/strict schemas/parameterized RPC และ safe errors ตรวจแล้ว; ไม่ใช่ penetration test ของ provider |
| SEC-007 | XSS ผ่าน Input | payload แสดงเป็นข้อความ ไม่สร้าง script/unsafe link | High | ผ่าน local | Admin ContentBody malicious input test และ React rendering; ไม่ครอบคลุมทุก sink/ทุก browser |
| SEC-008 | Brute force | provider/server rate limit หรือ protection ทำงาน | High | รอระบบจริง | มีเอกสาร provider แต่ยังไม่ยืนยัน config/enforcement ของ project ไม่ยิง brute force บน production |
| SEC-009 | Password ใน DB | Auth เก็บ hash ไม่มี plaintext ใน app tables | Critical | บางส่วน | ตรวจ catalog พบ 0 password-named app columns; Auth มี 0 บัญชี จึงไม่มี hash ให้ตรวจรูปแบบจริง ใช้เอกสาร Supabase ประกอบ ไม่อ่านค่า hash ออกมา |
| SEC-010 | Cookie flags | ตรวจ storage model ให้ตรง SPA หรือเพิ่ม cookie session หากบังคับ | High | ยืนยันเกณฑ์ | ปัจจุบัน session ใช้ browser storage ไม่ใช่ HttpOnly auth cookie; ต้องตกลงเกณฑ์ตามหมายเหตุ |
| SEC-011 | Sensitive API response | ไม่ส่ง password hash/secret/session tokens ใน business responses | Critical | ผ่าน local | explicit selects/response schemas และ safe error tests; ไม่ได้อ้างว่าข้อมูลสมาชิกที่ Admin มีสิทธิ์อ่านต้องหายไปทั้งหมด |
| SEC-012 | User เรียก Admin API | 403 โดยไม่ทำรายการ | Critical | ผ่าน local | HTTP tests ทุก Admin route ที่กำหนด และ DB require_admin |

## 6 UI และ UX

รายการต้นทางไม่ได้กำหนด Priority สำหรับ UI จึงไม่ตั้งระดับแทนเจ้าของ

| ID | Test case | Expected result | ผล | หลักฐานและสิ่งที่ยังขาด |
|---|---|---|---|---|
| UI-001 | หน้า Login | Layout ถูกต้องบน browser เป้าหมาย | รอระบบจริง | DOM tests ไม่ยืนยันภาพ/ขนาดหน้าจอ |
| UI-002 | หน้า Register | Layout ถูกต้องและอ่านง่าย | รอระบบจริง | มี DOM validation/flow tests ต้องตรวจ screenshot จริง |
| UI-003 | Show/Hide Password | เปลี่ยน type โดยไม่เปลี่ยนค่า | ผ่าน local | test UI-003 |
| UI-004 | Enter เพื่อ Login | ส่ง Login ได้ | ผ่าน local | test UI-004; Enter ใน dropdown สถาบันเลือกตัวเลือก ไม่ส่งสมัคร |
| UI-005 | Loading ตอน Login | แสดง busy และ disabled ป้องกันซ้ำ | ผ่าน local | test UI-005 |
| UI-006 | API Error | ข้อความเข้าใจได้ ไม่แสดง internal details | ผ่าน local | error mapping/API failure tests |
| UI-007 | Mobile | Responsive และใช้งาน dropdown/keyboard ได้ | รอระบบจริง | ต้องตรวจมือถือหรือ viewport/touch จริง |
| UI-008 | Tab/Focus | ลำดับ focus เหมาะสมและไม่สูญค่า | บางส่วน | combo Tab/Escape และ invalid-field focus ผ่าน; full-page/browser keyboard walkthrough ยังขาด |
| UI-009 | Validation Message | อยู่ใต้ช่องและมี accessible association | ผ่าน local | aria-invalid/describedby, first-invalid focus และ field message tests |
| UI-010 | Double Click | ไม่ส่ง request ซ้ำระหว่าง pending | ผ่าน local | Login/Register double-click tests |

## จุดที่พบและแก้ระหว่างเพิ่ม cases

- REG-011: รหัสผ่านช่องว่าง 8 ตัวเคยผ่าน client validation แก้ให้ปฏิเสธ whitespace-only ทั้ง Register และ Reset โดยไม่ trim รหัสผ่านที่มีอักขระอื่น
- REG-013: signup response ที่กลับมาหลังออกจากหน้าสมัครเคย redirect ไป verify-email แก้ lifecycle guard ไม่ให้ response จาก component ที่ถอดแล้ว navigate หรือเขียน local state ไม่ได้ยกเลิกบัญชีที่ server อาจสร้างสำเร็จไปแล้ว
- เพิ่ม regression assertions ใน `apps/education-web/tests/auth-ui.test.tsx` เคสสำคัญมี ID ของผู้ใช้ในชื่อ test

## ขั้นตอนตรวจรับต่อ

1. ใช้บัญชีทดสอบที่เจ้าของจัดเตรียม ตรวจ real Auth/signup/email/reset และการปฏิเสธ password เก่า
2. ตรวจ reload, Back/BFCache และ session หลายแท็บใน Education กับ Admin โดย storage ของสองเว็บยังแยกกัน
3. ตรวจภาพ Login/Register ที่ desktop/mobile พร้อม keyboard/touch walkthrough
4. ยืนยัน password policy, duplicate-email semantics, pending signup เมื่อปิดหน้า, suspended status และ cookie requirement ก่อนลงนาม
5. ตรวจ rate-limit configuration แบบอ่านอย่างเดียวก่อนวางแผน controlled test ใน environment ทดสอบ ไม่ทำ brute force กับ production

## อ้างอิง provider

- [Supabase signUp และการปกปิดข้อมูลบัญชีที่มีอยู่](https://supabase.com/docs/reference/javascript/auth-signup)
- [Supabase Password Security และ bcrypt storage](https://supabase.com/docs/guides/auth/password-security)
- [Supabase Auth Rate Limits](https://supabase.com/docs/guides/auth/rate-limits)

รอบนี้ไม่สร้างบัญชี ไม่ส่งเมล ไม่ reset password จริง ไม่เปลี่ยน hosted configuration และไม่ทำการทดสอบโจมตี production การอ่าน catalog แสดงเฉพาะจำนวน ไม่มีการเปิดเผย password/hash/token
