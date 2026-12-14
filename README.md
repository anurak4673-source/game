# FUTURE CITY: TECHNOLOGY EVOLUTION
## เกมจำลองการเปลี่ยนแปลงเทคโนโลยีและผลกระทบต่อสังคมในโลก 3 มิติ

เว็บไซต์เกมการเรียนรู้ 3 มิติ (3D Educational Simulation Game) สำหรับนักเรียนระดับมัธยมศึกษา เพื่อเรียนรู้เรื่อง **สาเหตุของการเปลี่ยนแปลงเทคโนโลยี 5 ด้าน** และ **ผลกระทบทั้งเชิงบวกและเชิงลบต่อมนุษย์และสังคม เศรษฐกิจ และสิ่งแวดล้อม**

---

## จุดเด่นของระบบ
- **โลกเมืองแห่งอนาคต 3 มิติแบบโต้ตอบได้ (Three.js + React Three Fiber + Drei)**: หมุนกล้อง ซูม เลื่อนมุมมอง กลับมุมมองเริ่มต้น และคลิกอาคาร/โซนต่าง ๆ เพื่อตรวจสอบเทคโนโลยีที่ติดตั้ง
- **คลังเทคโนโลยี 35 รายการ ครบ 7 หมวดหมู่**: ทุกเทคโนโลยีมีภาพประกอบ SVG ภายในโปรเจกต์ คำอธิบาย ปัญหาที่แก้ได้ ประโยชน์ ข้อจำกัด ผลกระทบ 3 ด้าน และองค์ประกอบ 3D ที่เปลี่ยนแปลงจริงในเมือง
- **ระบบคำนวณผลกระทบแบบ Deterministic (ไม่สุ่ม)**: ประมวลผลจากข้อมูลจริง พร้อมระบบ **Synergy (ส่งเสริมกัน)** และ **Conflict (ขัดแย้ง/ความเสี่ยงร่วม)** รวมถึงบทลงโทษหากลงทุนเกินความเหมาะสม
- **ระบบประเมินผล 100 คะแนน**: แยกตามเกณฑ์ 5 ด้าน, คะแนนแยก 5 สาเหตุ, คะแนน 3 ด้านผลกระทบ, จุดแข็ง, ปัญหาที่ต้องแก้ไข และข้อเสนอแนะ
- **Local-First & Offline PWA**: บันทึกอัตโนมัติในเครื่องด้วย **IndexedDB (Dexie.js)** และ **LocalStorage** ไม่ต้องสมัครสมาชิก ไม่ส่งข้อมูลออกนอกเครื่อง และสามารถใช้งานแบบออฟไลน์ได้หลังโหลดครั้งแรก
- **ส่งออกและพิมพ์รายงาน**: รองรับพิมพ์รายงาน (Print Layout), ส่งออก JSON, ส่งออก CSV (เปิดใน Excel ได้ทันที) และสำรอง/กู้คืนประวัติการเล่นทั้งหมด

---

## ความต้องการของระบบ
- **Node.js** เวอร์ชัน 18 ขึ้นไป (แนะนำ Node.js 22 LTS)
- **เบราว์เซอร์สมัยใหม่ที่รองรับ WebGL** เช่น Google Chrome, Microsoft Edge, Firefox

---

## คู่มือการติดตั้งและเปิดใช้งาน

### 1. ติดตั้งแพ็กเกจ (ทำครั้งแรกครั้งเดียวขณะเชื่อมต่ออินเทอร์เน็ต)
เปิด Terminal / Command Prompt หรือ PowerShell ในโฟลเดอร์โปรเจกต์ `e:\game` แล้วรันคำสั่ง:

```bash
npm install
```

*(หมายเหตุ: บน Windows PowerShell ที่ปิด Execution Policy สามารถใช้ `npm.cmd install` แทนได้)*

### 2. เปิดใช้งานโหมดพัฒนา (Development Mode)
```bash
npm run dev
```
จากนั้นเปิดเบราว์เซอร์ไปที่ URL ที่แสดงใน Terminal (โดยปกติคือ `http://localhost:5173`)

### 3. สร้างไฟล์สำหรับใช้งานจริงและทดสอบโหมดออฟไลน์ (Production & PWA Preview)
```bash
npm run build
npm run preview
```
เมื่อเปิดเว็บไซต์ผ่าน `npm run preview` (หรือนำไปวางบน Web Server ภายในโรงเรียน) เบราว์เซอร์จะติดตั้ง **Service Worker** และแคช Assets ทั้งหมด (โค้ด ฟอนต์ภาษาไทย ไอคอน และภาพประกอบ) ไว้ในเครื่อง หลังจากนั้นสามารถปิดอินเทอร์เน็ตและใช้งานแบบออฟไลน์ได้อย่างสมบูรณ์

---

## โครงสร้างโปรเจกต์
```text
e:\game
├── public/                     # ไอคอน PWA (favicon.svg, pwa-192.svg, pwa-512.svg)
├── src/
│   ├── components/
│   │   ├── city3d/             # ระบบโลกเมือง 3 มิติทั้งหมด
│   │   │   ├── FutureCityCanvas.tsx
│   │   │   ├── CityBaseWorld.tsx
│   │   │   ├── TransportTech3D.tsx
│   │   │   ├── IndustryEnergyTech3D.tsx
│   │   │   ├── AgriHealthDigitalEnvTech3D.tsx
│   │   │   └── AnimatedTechWrapper.tsx
│   │   ├── WelcomeScreen.tsx          # ขั้นที่ 1: หน้าเริ่มเกมและลงทะเบียนกลุ่ม
│   │   ├── MissionBriefingPanel.tsx   # ขั้นที่ 2: รับภารกิจ 5 สาเหตุ
│   │   ├── TechSelectionWorkspace.tsx # ขั้นที่ 3: คลังเทคโนโลยีและการเลือก
│   │   ├── ConfirmReviewPanel.tsx     # ขั้นที่ 4: ตรวจสอบและยืนยัน
│   │   ├── SimulationStageOverlay.tsx # ขั้นที่ 5: จำลองเมือง 3 มิติ
│   │   ├── ImpactAnalysisPanel.tsx    # ขั้นที่ 6: วิเคราะห์ผลกระทบ 3 ด้าน
│   │   ├── SummaryDashboard.tsx       # ขั้นที่ 7: แดชบอร์ดสรุปผล พิมพ์/ส่งออก
│   │   ├── TopBar.tsx                 # แถบสถานะเมือง เสียง และนำทาง
│   │   ├── TechDetailModal.tsx        # หน้าต่างรายละเอียดเทคโนโลยี
│   │   ├── ZoneInspectorCard.tsx      # หน้าต่างตรวจสอบอาคาร/โซน 3 มิติ
│   │   ├── HistoryModal.tsx           # จัดการประวัติและสำรองข้อมูล
│   │   └── TechIllustration.tsx       # ภาพประกอบเวกเตอร์ SVG 35 เทคโนโลยี
│   ├── data/
│   │   ├── categories.ts       # หมวดหมู่เทคโนโลยี 7 หมวด
│   │   ├── causes.ts           # สถานการณ์จำลอง 5 สาเหตุ
│   │   ├── technologies.ts     # คลังเทคโนโลยี 35 รายการ
│   │   ├── synergies.ts        # กฎความสัมพันธ์ส่งเสริม/ขัดแย้ง
│   │   └── zones.ts            # ข้อมูลโซนอาคารในเมือง 3 มิติ
│   ├── db/
│   │   └── database.ts         # ฐานข้อมูล IndexedDB (Dexie.js) + LocalStorage
│   ├── engine/
│   │   └── simulationEngine.ts # เครื่องคำนวณผลกระทบและคะแนน 100 คะแนน
│   ├── types/
│   │   └── game.ts             # TypeScript Interfaces
│   └── utils/
│       ├── exportUtils.ts      # ส่งออก JSON / CSV / Backup
│       └── soundEffects.ts     # ระบบเสียงประกอบ Web Audio API (ออฟไลน์)
├── README.md                   # คู่มือการติดตั้งและเปิดใช้งาน
└── TECH_CATALOG_GUIDE.md       # คู่มือการแก้ไขหรือเพิ่มเทคโนโลยีในอนาคต
```

---

## การ Deploy ขึ้น GitHub Pages
โปรเจกต์นี้เตรียมไฟล์ Workflow สำหรับ Deploy ขึ้น GitHub Pages อัตโนมัติไว้แล้วที่ `.github/workflows/deploy.yml`

1. สร้าง Repository ใหม่บน GitHub (เช่น `future-city-3d`)
2. รันคำสั่งในโฟลเดอร์ `e:\game`:
   ```bash
   git init
   git branch -M main
   git add .
   git commit -m "Initial commit: Future City Technology Evolution 3D"
   git remote add origin https://github.com/<USERNAME>/<REPO_NAME>.git
   git push -u origin main
   ```
3. เข้าไปที่หน้า GitHub Repository → **Settings** → **Pages** → เลือก Source เป็น **GitHub Actions**
4. รอประมาณ 1–2 นาที เว็บไซต์เกม 3D จะเปิดใช้งานได้ที่ `https://<USERNAME>.github.io/<REPO_NAME>/`

---

## การแก้ไขหรือเพิ่มเทคโนโลยีในอนาคต
สามารถดูขั้นตอนอย่างละเอียดได้ที่ไฟล์ [TECH_CATALOG_GUIDE.md](./TECH_CATALOG_GUIDE.md)
