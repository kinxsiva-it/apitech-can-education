# MOTION OF MECHANIC

วันที่อัปเดต: 10 ธันวาคม 2026

เมนูใหม่อยู่ถัดจาก **EV SYSTEM EXPLORER** ใน Education Workspace ตามคำขอเพิ่มเติมของเจ้าของโครงการ อ้างอิงแนวคิดจากหัวข้อเดียวกันใน HTML มอเตอร์ไซค์ของลูกค้า สร้าง geometry และ animation ใหม่ด้วย Three.js / React Three Fiber ไม่โหลดโมเดลหรือรัน HTML ตัวอย่างใน iframe

## สิ่งที่ใช้งานได้

| ส่วน | พฤติกรรม |
| --- | --- |
| กลไกเครื่องยนต์ | สูบเดียว SOHC 2 วาล์ว มีลูกสูบ แหวน สลัก ก้านสูบ ข้อเหวี่ยง ตลับรองเพลา แคม กระเดื่อง สปริง บ่าวาล์ว ไกด์วาล์ว และชุดโซ่ 20:40 |
| หน้าตัด | สลับประกอบครบ / เปิดภายใน ควบคุมกล้องทั้งระบบ ด้านหน้า ห้องเผาไหม้ ชุดราวลิ้น และระบบเชื้อเพลิง |
| วงจรเชื้อเพลิง | ถัง ปั๊ม กรอง เรกูเลเตอร์ สายจ่าย/กลับ และหัวฉีดในพอร์ต มีอนุภาคแสดงทิศทางและช่วงฉีด |
| หัวฉีด | ปรับ EOI เลือกฉีดช่วงไอดีหรือก่อนวาล์วเปิด แสดง SOI, EOI, pulse width, duty และ dead time แยกคำสั่งไฟฟ้าจากช่วงน้ำมันไหล |
| จุดระเบิด | ตั้ง advance °BTDC และ dwell ms แสดงมุมเริ่มชาร์จ มุมตัดกระแส กระแสปฐมภูมิแบบ R–L และพลังงานสะสมตัวอย่าง พร้อมประกายไฟ/สีการเผาไหม้ |
| เซนเซอร์ | TPS, MAP, IAT, CKP, ECT, O₂ wideband และ CMP มีชิ้นหัววัด ป้ายใน 3D รายการค่า ตำแหน่ง สัญญาณและบทบาทต่อ ECU คลิกชิ้น/ป้าย/การ์ดเพื่อเข้าดูตำแหน่ง |
| จังหวะ | กราฟเดียว 720° มี valve lift, injector command/flow, dwell/current, spark, CKP 36−2 และ CMP |
| การควบคุม | เล่น/หยุด เลื่อนองศา +1° / +10° เลือกแต่ละจังหวะ หยุดตรงจุดระเบิด/หัวฉีดไหล ปรับความเร็วภาพแยกจาก RPM จริงในสมการ |
| สภาวะ | ปรับ RPM, TPS, IAT, ECT, เป้าหมาย λ เห็นผลต่อ MAP ตัวอย่าง มวลอากาศ น้ำมัน pulse width และ AFR |

## จุดอ้างอิงและสมการ

- 0° = TDC เริ่มดูด, 180° = BDC, 360° = TDC สิ้นอัด, 540° = BDC, 720° = กลับ TDC เริ่มดูด
- แคมหมุน 360° ต่อข้อเหวี่ยง 720° อัตราทดเฟือง 2:1 ทิศและระยะเลื่อนโซ่อ้างอิงรัศมีเฟืองเล็กและมุมข้อเหวี่ยง
- Bore 67 mm, stroke 46 mm, rod 95 mm, displacement ประมาณ 162.18 cc, compression ratio ตัวอย่าง 10.5:1
- Slider-crank: `pinY = r*cos(theta) + sqrt(L² - (r*sin(theta))²)` ใช้คำนวณตำแหน่งลูกสูบและก้านสูบ ไม่ใช้การเลื่อนแบบ sine ล้วน
- Valve timing ตัวอย่าง: IVO 8° BTDC (712°), IVC 38° ABDC (218°), EVO 42° BBDC (498°), EVC 6° ATDC (6°) ระยะเปิด 226° / 228° และ overlap 14° ใช้โปรไฟล์ sin² เพื่อการสอน
- `spark = 360 - advance`; `degrees/ms = RPM * 0.006`; `dwellStart = spark - dwellMs * degrees/ms`
- ตัวอย่าง 2400 RPM, advance 18°, dwell 2.5 ms: เริ่ม dwell 306°, จุดประกาย 342° ก่อน TDC รอบอัด 18° และ dwell กว้าง 36°
- มวลอากาศใช้ speed-density: `rho = MAP/(R*T)`, `airMg = rho * sweptCc * VE` โดยหน่วย kg/m³ × cm³ เท่ากับ mg แผนที่ MAP และ VE เป็นสูตรตัวอย่างที่ระบุในโค้ด
- `fuelMg = airMg / (14.7 * lambdaTarget) * enrichment`; หัวฉีดตัวอย่าง 180 cc/min, density 0.745 g/cc, ΔP คงที่, dead time 0.8 ms, จำกัด command duty ไม่เกิน 85%
- มวลน้ำมันไหลจริงคำนวณจาก pulse หลังหัก dead time แล้ว ค่า λ/AFR ที่แสดงเป็นผลส่วนผสมที่คำนวณ ไม่ใช่สัญญาณจากฮาร์ดแวร์
- คอยล์ตัวอย่าง 13.8 V, 1.2 Ω, 4 mH: `I(t) = V/R * (1-exp(-t*R/L))`, `E = 0.5*L*I²` ไม่รวม saturation/current limit และพลังงานสะสมไม่เท่ากับพลังงานที่ส่งถึงประกายไฟทั้งหมด

## ความหมายของเซนเซอร์ที่ต้องแยกให้ถูก

- TPS อยู่ที่แกนลิ้น ไม่ใช่มาตรวัดมวลอากาศ; ตัวอย่างแรงดัน 0.5–4.5 V
- MAP อยู่หลังลิ้นเร่งและอ่านความดันสัมบูรณ์ IAT ใช้ร่วมในการประมาณความหนาแน่น
- CKP แสดง 36−2 แบบ Hall: ฟันจริง 34 ซี่ต่อรอบ ตำแหน่งอ่านฟันอ้างอิงตำแหน่งหัววัด 95° บนโมเดล ช่องฟันหายไม่ถือเป็น TDC โดยอัตโนมัติ
- CKP ซ้ำทุก 360° จึงใช้ CMP อ้างอิงเฟส 720° ในตัวอย่าง sequential นี้ ไม่สรุปว่ารถทุกคันต้องติด CMP
- ECT อยู่ที่ช่องน้ำหล่อเย็น เครื่องระบายความร้อนด้วยอากาศอาจใช้หัววัดฝาสูบแทน
- O₂ ตัวอย่างเป็น wideband พร้อม controller ไม่แปลง λ เป็นแรงดัน narrowband 0.1–0.9 V; `AFR = lambda * stoich` ใช้ฐานเบนซิน 14.7:1 ที่ระบุชัด ไม่เหมารวมกับเชื้อเพลิงทุกชนิด

แหล่งข้อมูลสำหรับตรวจแนวคิด:

- [DENSO: MAP sensors — ตำแหน่งหลังลิ้นเร่งและการใช้ร่วมกับอุณหภูมิไอดี](https://www.denso-am.eu/products/engine-management-systems/map-sensors)
- [DENSO: Spark Plug Technical Manual — การจุดระเบิดล่วงหน้าและการแพร่เปลวไฟ](https://www.denso.com/global/en/products-and-services/automotive-service-parts-and-accessories/plug/pdf/t-manual.pdf)
- [Bosch Motorsport: LSU 4.9 — ตัวอย่าง wideband lambda และความจำเป็นของ controller](https://www.bosch-motorsport.com/content/downloads/Raceparts/en-GB/51865867208058251.html)

ค่าคาลิเบรชันในโปรเจกต์เป็นชุดที่สร้างเพื่ออธิบาย ไม่ได้คัดลอกค่าจูนจากแหล่งข้อมูลเหล่านี้

## โครงสร้างโค้ด

```text
apps/education-web/src/
├── simulator/engine/fourStroke.ts        # สมการ มุมจังหวะ เวลาไฟฟ้า และ readout store; ไม่ขึ้นกับ UI
└── ui/motion-mechanic/
    ├── MotionMechanic.tsx               # หน้าเรียน การควบคุม และคำสั่ง seek/reset
    ├── EngineScene.tsx                  # Canvas, camera, frame loop และป้ายตำแหน่ง
    ├── engineModel.ts                   # สร้าง geometry/material/instances และอัปเดตชิ้นเคลื่อนที่
    ├── EngineReadouts.tsx               # HUD, timeline, sensor atlas และรายละเอียด timing
    ├── sensors.ts                       # ตำแหน่งและคำอธิบายเซนเซอร์
    └── mechanic.css                     # รูปแบบหน้าและ responsive
```

จุดเพิ่มเมนู: `src/ui/workspace/navigation.ts` และ `EducationWorkspace.tsx` เปิดหน้าด้วย lazy import และโหลด Canvas แยกจากหน้าควบคุม

## ประสิทธิภาพและการตรวจ

- ชิ้นคงรูปภายในกลุ่มเคลื่อนที่เดียวกันรวมเป็น InstancedMesh; รุ่นที่ตรวจมี 62 batches และ geometry ร่วม 33 ชุด ตัวเลขนี้ไม่ใช่ draw calls รวมทั้ง scene และไม่ใช่ผล FPS
- แก้ transform ผ่าน Three refs ต่อเฟรม ส่วน React readouts อัปเดตประมาณ 13 Hz ไม่ render parent Canvas ตาม telemetry
- DPR ไม่เกิน 1.25, environment สร้างในเครื่องเพียงเฟรมแรก ไม่มีไฟล์โมเดล/texture/font ที่ต้องโหลดภายนอก และไม่เปิด shadow map ต่อเนื่อง
- Pause ใช้ demand loop; เมื่อซ่อนแท็บหยุด loop; frame delta จำกัด 0.1 s การเลื่อนองศาไม่รีเซ็ตกล้องที่ผู้สอนเลือก
- SVG timing มีพื้นที่เลื่อนแนวนอนบนจอแคบ เพื่อคงตัวหนังสือและสัญญาณที่อ่านได้

```powershell
npm run test:mechanic
npm run test:explorer
npm run build:education
npm run lint
```

ชุดทดสอบใหม่ 20 กรณี: engine/geometry 15 และ UI 5 ครอบคลุม TDC/BDC, rod length, CR, phase, overlap, dwell/องศา, R–L coil, หน่วยมวล, dead time, closed-valve injection, CKP/CMP, frame independence, pause, raycast sensor, การ seek/reset และการไม่ render Canvas ตาม telemetry

ตรวจพบและแก้ race ของ RAF กับการ seek: คำสั่งหยุดที่องศาเป้าหมายตั้ง transport hold ทันที จึงไม่ถูกเลื่อนไปอีกหนึ่งเฟรมขณะ React กำลัง commit ปุ่มหยุด เล่นต่อจะปลด hold อย่างชัดเจน

ตรวจบน Chromium/WebGL ผ่าน Education Workspace: เมนูอยู่ถัดจาก EV Explorer, เปิดโมเดลและมุมห้องเผาไหม้, เลือก O₂ เพื่อย้ายกล้อง, เปลี่ยน EOI เป็น 700°, ตรวจกราฟ/ข้อมูลเซนเซอร์ และ viewport 390×844 ไม่ล้นหน้า (document width 390 px; กราฟมีกรอบเลื่อน 760 px) ไม่พบ runtime error ใน flow ที่ตรวจ ยืนยันคำสั่งหยุดที่ spark 342.0° ซ้ำ 3 ครั้งและคงมุมหลังหยุด WebGL error code = 0 ผลนี้ไม่ใช่ benchmark FPS หรือผลทดสอบอุปกรณ์ผู้ใช้ทุกเครื่อง

## ขอบเขตของรุ่นนี้

เป็นสื่อการสอนแบบโต้ตอบ ไม่ใช่แบบผลิตหรือ ECU calibration tool กลไกบางส่วนใช้รูปทรงสาธิต ไม่มี CFD, crank torsion, valve contact dynamics, transient wall wetting, injector hydraulics, combustion pressure/torque/knock, O₂ heater/transport delay หรือ lambda PID จึงไม่ควรตีความตัวเลขเป็นผลทดสอบเครื่องจริง

ภาพไหล/ประกายไฟขยายเพื่อมองเห็น และสีแก๊สใช้บอกจังหวะ ไม่มีการประมาณอุณหภูมิหรือความดันจากสี ไม่มีการส่งคำสั่งไปฮาร์ดแวร์ และยังไม่สร้าง CAN frame จากเครื่องยนต์นี้

ตามคำสั่งเจ้าของโครงการ รอบนี้ไม่สร้างไฟล์ HTML ส่งออกหรือ demo ใหม่ ไม่ commit/push อัตโนมัติ
