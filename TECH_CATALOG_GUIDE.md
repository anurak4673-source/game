# คู่มือการแก้ไขหรือเพิ่มเทคโนโลยีในอนาคต (Technology Catalog Guide)

คู่มือนี้จัดทำขึ้นสำหรับครูผู้สอนและผู้พัฒนา เพื่อให้สามารถปรับปรุงข้อมูลวิชาการ แก้ไขสถานการณ์จำลอง หรือเพิ่มเทคโนโลยีใหม่เข้าสู่เกม **FUTURE CITY: TECHNOLOGY EVOLUTION** ได้อย่างเป็นระบบ

---

## 1. การแก้ไขข้อมูลเทคโนโลยีที่มีอยู่แล้ว

ข้อมูลเทคโนโลยีทั้ง 35 รายการถูกจัดเก็บไว้ที่ไฟล์:
`src/data/technologies.ts`

แต่ละเทคโนโลยีมีโครงสร้างข้อมูลดังนี้:

```ts
{
  id: 'ev-car',                          // รหัสอ้างอิงภาษาอังกฤษ (ห้ามซ้ำ)
  code: 'TR-01',                         // รหัสแสดงบนการ์ด
  name: 'รถยนต์ไฟฟ้า',                   // ชื่อภาษาไทย
  englishName: 'Electric Vehicle (EV)',  // ชื่อภาษาอังกฤษ
  category: 'transport',                 // หมวดหมู่: transport | industry | energy | agriculture | healthcare | digital | environment
  description: '...',                    // คำอธิบายสั้นกระชับ
  solvableProblems: ['...'],             // ปัญหาที่สามารถแก้ไขได้
  benefits: ['...'],                     // ประโยชน์หลัก
  limitations: ['...'],                  // ข้อจำกัดและข้อควรระวัง
  causeRelevance: {                      // ความสอดคล้องกับ 5 สาเหตุ (0 = น้อย, 1 = บางส่วน, 2 = สูง, 3 = ตรงจุดที่สุด)
    'social-needs': 2,
    'scientific-advancement': 2,
    'economic-social': 2,
    environment: 3,
    culture: 1,
  },
  impacts: {                             // ข้อความผลกระทบเชิงบวก/ลบที่ใช้แสดงในหน้าวิเคราะห์ผล
    society: { positive: ['...'], negative: ['...'] },
    economy: { positive: ['...'], negative: ['...'] },
    environment: { positive: ['...'], negative: ['...'] },
  },
  impactVector: {                        // ค่าน้ำหนักผลกระทบแบบกำหนดตายตัว (0 - 10)
    societyPos: 6,
    societyNeg: 3,
    economyPos: 6,
    economyNeg: 5,
    environmentPos: 8,
    environmentNeg: 4,
    techLevel: 7,
  },
  cityVisual: {                          // โซนและคำอธิบายวัตถุ 3D ในเมือง
    zone: 'transport',                   // residential | transport | industrial | hospital | school | park | energy | community | river | agriculture
    visualId: 'ev-fleet-chargers',
    label: 'รถ EV และสถานีชาร์จไฟฟ้า',
    changeDescription: '...',
  },
  accentColor: '#38bdf8',
  investmentCost: 3,                     // ต้นทุนลงทุนเริ่มต้น (1 - 5)
  maintenanceCost: 2,                    // ค่าบำรุงรักษา (1 - 5)
  energyBalance: -2,                     // สมดุลพลังงาน (-5 กินไฟมาก ... +5 ผลิตไฟฟ้าสะอาด)
}
```

---

## 2. ขั้นตอนการเพิ่มเทคโนโลยีใหม่ (4 ขั้นตอน)

### ขั้นตอนที่ 1: เพิ่มข้อมูลลงใน `src/data/technologies.ts`
เพิ่ม Object เทคโนโลยีใหม่ต่อท้ายอาร์เรย์ `TECHNOLOGIES` โดยตั้งค่า `id` และ `code` ให้ไม่ซ้ำกับรายการเดิม

### ขั้นตอนที่ 2: เพิ่มภาพประกอบเวกเตอร์ใน `src/components/TechIllustration.tsx`
เพิ่ม `case 'your-new-tech-id':` ในฟังก์ชัน `renderGlyph()` เพื่อวาดไอคอน SVG เฉพาะตัวของเทคโนโลยีนั้น (หากยังไม่เพิ่ม ระบบจะใช้ไอคอนเริ่มต้นให้อัตโนมัติโดยไม่เกิดข้อผิดพลาด)

### ขั้นตอนที่ 3: เพิ่มโมเดล 3D ในเมือง
เลือกไฟล์ที่ตรงกับหมวดหมู่ในโฟลเดอร์ `src/components/city3d/`:
- หมวดคมนาคม → `TransportTech3D.tsx`
- หมวดอุตสาหกรรม / พลังงาน → `IndustryEnergyTech3D.tsx`
- หมวดเกษตร / การแพทย์ / ดิจิทัล / สิ่งแวดล้อม → `AgriHealthDigitalEnvTech3D.tsx`

ห่อโมเดล 3D ด้วย `<AnimatedTechWrapper>` เพื่อให้มีแอนิเมชันการก่อสร้างอัตโนมัติ:

```tsx
<AnimatedTechWrapper
  visible={selectedTechIds.has('your-new-tech-id')}
  buildOrder={buildOrderMap.get('your-new-tech-id') ?? 0}
  buildTrigger={buildTrigger}
  ringPosition={[x, 0, z]}
  ringColor="#38bdf8"
>
  {/* วาง <mesh> หรือ <group> โมเดล 3D ของคุณที่นี่ */}
</AnimatedTechWrapper>
```

### ขั้นตอนที่ 4: (ทางเลือก) เพิ่มกฎความสัมพันธ์ส่งเสริมหรือขัดแย้ง
เปิดไฟล์ `src/data/synergies.ts` และเพิ่มกฎใน `SYNERGY_RULES`:
- `type: 'synergy'` เมื่อเทคโนโลยีหลายชนิดส่งเสริมกัน (เช่น `requiredTechs: ['ev-car', 'solar-energy']`)
- `type: 'conflict'` เมื่อเกิดความขัดแย้งหรือขาดระบบรองรับ (สามารถกำหนด `excludedTechs` เป็นเทคโนโลยีที่ช่วยแก้ความขัดแย้งนั้นได้)

---

## 3. การปรับโจทย์สถานการณ์ทั้ง 5 สาเหตุ
สามารถแก้ไขข้อความโจทย์ คำถามนำ และประเด็นท้าทายของทั้ง 5 ด้านได้ที่ไฟล์:
`src/data/causes.ts`

---

## 4. การปรับเกณฑ์การให้คะแนน (100 คะแนน)
เครื่องคำนวณอยู่ที่ไฟล์ `src/engine/simulationEngine.ts` โดยมีสัดส่วนคะแนนปัจจุบันดังนี้:
1. ความสอดคล้องระหว่างสาเหตุกับเทคโนโลยี: **30 คะแนน**
2. ความหลากหลายและขอบเขตที่พอเหมาะ (ไม่เลือกมากเกินกำลัง): **15 คะแนน**
3. ความสามารถในการแก้ปัญหาและพลังร่วม (Synergy): **20 คะแนน**
4. การเขียนเหตุผลประกอบและวิเคราะห์ผลกระทบ: **15 คะแนน**
5. ความสมดุลระหว่างสังคม เศรษฐกิจ และสิ่งแวดล้อม: **20 คะแนน**

---

## 5. การตรวจสอบหลังแก้ไข
หลังแก้ไขโค้ดทุกครั้ง ให้รันคำสั่งเพื่อตรวจสอบความถูกต้องของ TypeScript และสร้างไฟล์ใช้งานจริง:

```bash
npm run typecheck
npm run build
```
