import type { CityZoneId } from '../types/game';

export interface ZoneMeta {
  id: CityZoneId;
  name: string;
  subtitle: string;
  baseDescription: string;
  upgradedDescription: string;
  position: [number, number, number];
  color: string;
}

export const CITY_ZONES: ZoneMeta[] = [
  {
    id: 'residential',
    name: 'เขตที่อยู่อาศัยและชุมชน',
    subtitle: 'Residential District',
    baseDescription:
      'อาคารบ้านเรือนและคอนโดมิเนียมของประชาชนในเมือง กำลังเผชิญปัญหาขยะสะสม ค่าไฟฟ้าสูง และชุมชนสูงวัย',
    upgradedDescription:
      'ย่านที่พักอาศัยได้รับการพัฒนาให้สะอาด ปลอดภัย ใช้พลังงานสะอาด และเชื่อมโยงบริการดิจิทัลเพื่อทุกช่วงวัย',
    position: [-8.5, 0, -6.5],
    color: '#38bdf8',
  },
  {
    id: 'transport',
    name: 'ระบบคมนาคมและโครงข่ายถนน',
    subtitle: 'Mobility & Transit Hub',
    baseDescription:
      'ถนนสายหลักของเมืองที่เคยมีรถติดและปล่อยไอเสียจำนวนมากในชั่วโมงเร่งด่วน',
    upgradedDescription:
      'โครงข่ายการเดินทางยุคใหม่ด้วยยานยนต์ไฟฟ้า ขนส่งมวลชนอัจฉริยะ และโลจิสติกส์ทางอากาศ',
    position: [0, 0, 0],
    color: '#06b6d4',
  },
  {
    id: 'industrial',
    name: 'นิคมอุตสาหกรรมและการผลิต',
    subtitle: 'Industrial & FabLab Zone',
    baseDescription:
      'โรงงานแบบดั้งเดิมที่ใช้แรงงานหนัก มีต้นทุนการผลิตสูง และปล่อยควันเสียสู่ชั้นบรรยากาศ',
    upgradedDescription:
      'ศูนย์อุตสาหกรรมอัจฉริยะที่ใช้หุ่นยนต์ AI เครื่องพิมพ์ 3 มิติ และเทคโนโลยีลดคาร์บอนอย่างมีประสิทธิภาพ',
    position: [9.5, 0, -7.5],
    color: '#f59e0b',
  },
  {
    id: 'hospital',
    name: 'โรงพยาบาลและศูนย์สุขภาพ',
    subtitle: 'Smart Medical Center',
    baseDescription:
      'โรงพยาบาลกลางของเมืองที่ผู้ป่วยแออัดและบุคลากรทางการแพทย์มีภาระงานหนัก',
    upgradedDescription:
      'ศูนย์การแพทย์อัจฉริยะพร้อม AI วินิจฉัย หุ่นยนต์ผ่าตัด การแพทย์ทางไกล และเวชระเบียนดิจิทัล',
    position: [-8.5, 0, 5.5],
    color: '#f43f5e',
  },
  {
    id: 'school',
    name: 'โรงเรียนและศูนย์เรียนรู้ชุมชน',
    subtitle: 'Future Learning Campus',
    baseDescription:
      'สถานศึกษาระดับมัธยมและศูนย์เรียนรู้ที่ต้องการสื่อดิจิทัลและพื้นที่สืบสานวัฒนธรรมท้องถิ่น',
    upgradedDescription:
      'แคมปัสแห่งการเรียนรู้ตลอดชีวิต เชื่อมต่อโลกดิจิทัลเข้ากับภูมิปัญญาท้องถิ่นและลดความเหลื่อมล้ำ',
    position: [-1.5, 0, -7.5],
    color: '#ec4899',
  },
  {
    id: 'park',
    name: 'สวนสาธารณะและพื้นที่สีเขียว',
    subtitle: 'Eco Park & Wellness Plaza',
    baseDescription:
      'พื้นที่พักผ่อนสีเขียวกลางเมือง ช่วยดูดซับมลพิษและเป็นจุดรวมตัวของชุมชนทุกวัย',
    upgradedDescription:
      'สวนอัจฉริยะที่มีจุดตรวจสุขภาพ เครื่องตรวจวัดคุณภาพอากาศ และสถานีรีไซเคิลชุมชน',
    position: [0.5, 0, 5.5],
    color: '#10b981',
  },
  {
    id: 'energy',
    name: 'เขตพลังงานของเมือง',
    subtitle: 'Clean Energy Sector',
    baseDescription:
      'สถานีจ่ายไฟฟ้าเดิมที่พึ่งพาเชื้อเพลิงฟอสซิลและมีค่าใช้จ่ายด้านพลังงานสูง',
    upgradedDescription:
      'ศูนย์กลางพลังงานสะอาดจากแสงอาทิตย์ ลม ชีวมวล แบตเตอรี่กักเก็บ และ Smart Grid อัจฉริยะ',
    position: [9.5, 0, 1.5],
    color: '#eab308',
  },
  {
    id: 'community',
    name: 'ศูนย์กลางชุมชนและดิจิทัล',
    subtitle: 'Civic & Cultural Plaza',
    baseDescription:
      'ลานกิจกรรม ศาลากลาง และศูนย์กลางการสื่อสารของประชาชนในเมือง',
    upgradedDescription:
      'ศูนย์กลางเมืองอัจฉริยะที่เชื่อมโยง 5G, IoT, Cloud และ AI เพื่อบริการประชาชนอย่างทั่วถึง',
    position: [0.5, 0, -1.5],
    color: '#a855f7',
  },
  {
    id: 'river',
    name: 'แม่น้ำสายหลักและระบบน้ำ',
    subtitle: 'City River & Waterworks',
    baseDescription:
      'แม่น้ำสายสำคัญของเมืองที่เคยได้รับผลกระทบจากน้ำเสียชุมชนและโรงงาน',
    upgradedDescription:
      'แม่น้ำใสสะอาดพร้อมระบบบำบัดน้ำเสียอัจฉริยะ ฟื้นฟูระบบนิเวศและวิถีชีวิตริมน้ำ',
    position: [-2, 0, 10.5],
    color: '#14b8a6',
  },
  {
    id: 'agriculture',
    name: 'พื้นที่เกษตรกรรมและแหล่งอาหาร',
    subtitle: 'Urban Smart Farm Zone',
    baseDescription:
      'พื้นที่เกษตรชานเมืองที่เผชิญภัยแล้ง การขาดแคลนแรงงาน และต้นทุนการผลิตสูง',
    upgradedDescription:
      'แหล่งผลิตอาหารปลอดภัยด้วยเกษตรอัจฉริยะ โดรนเกษตร เซ็นเซอร์ความชื้น และโรงเรือนควบคุมสภาพอากาศ',
    position: [9, 0, 9],
    color: '#22c55e',
  },
];

export const ZONE_MAP: Record<CityZoneId, ZoneMeta> = CITY_ZONES.reduce(
  (acc, z) => {
    acc[z.id] = z;
    return acc;
  },
  {} as Record<CityZoneId, ZoneMeta>,
);
