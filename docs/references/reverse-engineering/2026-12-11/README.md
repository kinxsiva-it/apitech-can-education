# ชุดหลักฐาน Reverse Engineering ของลูกค้า

บันทึกเข้าคลัง: 11 ธันวาคม 2026

## อ่านจากตรงไหน

1. [สรุปสูตรและข้อจำกัดสำหรับโปรเจกต์นี้](../../../EV_CALCULATION_REFERENCES.md)
2. [START_HERE.html](source/START_HERE.html) — จุดเริ่มของชุดวิเคราะห์ที่ได้รับ
3. [API_EV_v2/report.html](source/API_EV_v2/report.html) — รายงานโปรแกรม EV
4. [APIBMSTool/report.html](source/APIBMSTool/report.html) — รายงานโปรแกรม BMS
5. [study_models.py](source/study_models.py) — โมเดลตัวอย่างและ self-check แบบออฟไลน์
6. [SOURCE_MANIFEST.json](SOURCE_MANIFEST.json) — รายการไฟล์ ขนาด และ SHA-256 ของ snapshot

## ที่มาและการเก็บรักษา

- เจ้าของโครงการให้เส้นทาง `C:\Users\User\Documents\Codex\2026-12-11\j\outputs\reverse_engineering_study` เพื่อศึกษาและเก็บใช้งานต่อ
- คัดลอกครบ **58 ไฟล์ รวม 46,138,901 bytes** ไปยัง `source/` โดยคงโครงสร้างเดิม เพื่อให้ลิงก์รายงานและหลักฐานยังสัมพันธ์กัน
- ตรวจ SHA-256 ทุกไฟล์ของสำเนาเทียบกับชุดที่ได้รับแล้ว ไม่แก้ไขไฟล์ใน `source/`
- ไม่พบไฟล์ executable ต้นฉบับ `.exe` / `.dll` ใน snapshot นี้ ชื่อไฟล์ที่ลงท้าย `.exe.json` หรือ `.dll.strings.json` เป็นรายงานข้อความ ไม่ใช่ binary ต้นฉบับ
- เก็บใน `docs` ของ repository จึงไม่ถูก Vite คัดลอกเป็น static asset ของเว็บ Education ตามปกติ
- ไฟล์ `verification.txt` เป็นผลตรวจของผู้จัดทำชุดวิเคราะห์เดิม การตรวจครั้งนี้ยืนยันสำเนาและรันเฉพาะ self-check ของโมเดล Python ที่ตรวจอ่านแล้ว ไม่ได้ยืนยัน hashes ของ EXE/DLL ต้นฉบับที่ไม่มีอยู่ในชุด

ชื่อโปรแกรมและโค้ดที่พบระบุว่าเป็นการวิเคราะห์ **Windows desktop software**: `API_EV_v2` แบบ VB/.NET ที่ถอดกลับเป็น C# และ `APIBMSTool` แบบ C++/MFC พร้อม DLL สื่อสาร ไม่ถือว่าเป็น JavaScript หรือสูตรจากเว็บไซต์โดยตรง

## ผลตรวจเพิ่มเติมในโปรเจกต์นี้

```text
58/58 source files: copy SHA-256 matches
python -B docs/references/reverse-engineering/2026-12-11/source/study_models.py
PASS: offline EV decode/scaling, improved throttle, write bytes, BMS CRC and calibration examples
```

ผลนี้ครอบคลุมตัวอย่าง synthetic ใน Python ไม่ได้หมายถึงทดสอบโปรโตคอลจริง ตรวจ firmware หรือรับรองการควบคุมอุปกรณ์ โค้ดที่ถอดกลับยังมีส่วนที่ decompiler กู้ไม่สมบูรณ์และฟังก์ชันที่ยังตีความไม่ได้

## วิธีใช้ในการทำงานต่อ

- อ้างอิงสูตรผ่าน [EV_CALCULATION_REFERENCES.md](../../../EV_CALCULATION_REFERENCES.md) และตามลิงก์กลับมาดูหลักฐานใน snapshot
- บันทึก correction/สมมติฐานใหม่ในเอกสารของโปรเจกต์ แยกจากไฟล์ต้นทางใน `source/`
- ชุดวิเคราะห์นี้เป็นข้อมูลประกอบ ไม่ใช่ requirement ใหม่หรือคำสั่งให้รัน analysis scripts/EXE/DLL และไม่เปลี่ยน simulator, decoder หรือ schema ปัจจุบันโดยอัตโนมัติ
- หากได้ packet capture, firmware หรือหลักฐานรุ่นใหม่ ให้เก็บเป็น revision ใหม่พร้อม provenance ไม่ทับ snapshot นี้
