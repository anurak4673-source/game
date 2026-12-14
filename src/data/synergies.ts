import type { SynergyRule } from '../types/game';

/**
 * กฎความสัมพันธ์แบบส่งเสริมกัน (Synergy) และความขัดแย้ง/ความเสี่ยงร่วม (Conflict)
 * ใช้คำนวณผลกระทบอย่างมีหลักการทางวิชาการ ไม่สุ่ม
 */
export const SYNERGY_RULES: SynergyRule[] = [
  // ============ SYNERGIES (ส่งเสริมกัน) ============
  {
    id: 'syn-clean-ev',
    name: 'การคมนาคมไฟฟ้าพลังงานสะอาด',
    type: 'synergy',
    requiredTechs: ['ev-car', 'solar-energy'],
    dimension: 'environment',
    deltaPositive: 10,
    deltaNegative: -4,
    summary: 'รถยนต์ไฟฟ้าชาร์จไฟจากพลังงานแสงอาทิตย์ ลดคาร์บอนได้ตลอดห่วงโซ่',
    academicExplanation:
      'การใช้รถยนต์ไฟฟ้าร่วมกับพลังงานแสงอาทิตย์แก้จุดอ่อนเรื่องคาร์บอนทางอ้อมจากการผลิตไฟฟ้า ทำให้การลดก๊าซเรือนกระจกเกิดผลเต็มที่',
  },
  {
    id: 'syn-renewable-storage',
    name: 'ระบบพลังงานหมุนเวียนเสถียร 24 ชม.',
    type: 'synergy',
    requiredTechs: ['energy-storage', 'smart-grid'],
    dimension: 'environment',
    deltaPositive: 10,
    deltaNegative: -3,
    summary: 'Smart Grid + ระบบกักเก็บพลังงาน ช่วยจ่ายพลังงานสะอาดได้เสถียรทั้งวัน',
    academicExplanation:
      'ระบบกักเก็บพลังงานช่วยชดเชยความผันผวนของแดดและลม ขณะที่ Smart Grid จัดสรรไฟฟ้าให้สมดุล ลดการพึ่งพาโรงไฟฟ้าฟอสซิล',
  },
  {
    id: 'syn-reskill-automation',
    name: 'การปรับทักษะแรงงานรับยุคอัตโนมัติ',
    type: 'synergy',
    requiredTechs: ['industrial-robot', 'online-learning'],
    dimension: 'society',
    deltaPositive: 9,
    deltaNegative: -7,
    summary: 'ระบบการเรียนรู้ออนไลน์ช่วย Reskill แรงงาน ลดผลกระทบการว่างงานจากหุ่นยนต์',
    academicExplanation:
      'เมื่อนำหุ่นยนต์อุตสาหกรรมมาใช้ควบคู่กับระบบการเรียนรู้ตลอดชีวิต แรงงานสามารถยกระดับทักษะไปคุมเครื่องจักรและงานบริการใหม่ได้',
  },
  {
    id: 'syn-5g-telemedicine',
    name: 'การแพทย์ทางไกลความเร็วสูง',
    type: 'synergy',
    requiredTechs: ['network-5g', 'telemedicine'],
    dimension: 'society',
    deltaPositive: 9,
    deltaNegative: -2,
    summary: 'อินเทอร์เน็ต 5G ทำให้การตรวจรักษาทางไกลคมชัด ไร้ความหน่วง',
    academicExplanation:
      'ความหน่วงต่ำของ 5G ช่วยให้แพทย์ดูข้อมูลผู้ป่วยและภาพทางการแพทย์แบบเรียลไทม์ เพิ่มคุณภาพการดูแลผู้สูงอายุที่บ้าน',
  },
  {
    id: 'syn-precision-agri',
    name: 'เกษตรแม่นยำประหยัดน้ำครบวงจร',
    type: 'synergy',
    requiredTechs: ['moisture-sensor', 'auto-irrigation'],
    dimension: 'environment',
    deltaPositive: 8,
    deltaNegative: -2,
    summary: 'เซ็นเซอร์ความชื้นสั่งงานระบบรดน้ำอัตโนมัติ ประหยัดน้ำและเพิ่มผลผลิต',
    academicExplanation:
      'ข้อมูลความชื้นในดินแบบเรียลไทม์สั่งเปิด-ปิดวาล์วรดน้ำเฉพาะเวลาที่พืชต้องการจริง ลดการสูญเสียน้ำและปุ๋ยอย่างมีประสิทธิภาพ',
  },
  {
    id: 'syn-ewaste-recycling',
    name: 'วงจรจัดการขยะอิเล็กทรอนิกส์ยั่งยืน',
    type: 'synergy',
    requiredTechs: ['smart-recycling', 'iot-network'],
    dimension: 'environment',
    deltaPositive: 8,
    deltaNegative: -6,
    summary: 'ระบบรีไซเคิลอัจฉริยะช่วยลดผลกระทบขยะอิเล็กทรอนิกส์จากอุปกรณ์ดิจิทัล',
    academicExplanation:
      'เมืองที่มีเทคโนโลยี IoT และอุปกรณ์อิเล็กทรอนิกส์จำนวนมากจำเป็นต้องมีระบบรีไซเคิลอัจฉริยะมารองรับเมื่ออุปกรณ์หมดอายุ',
  },
  {
    id: 'syn-green-industry',
    name: 'อุตสาหกรรมอัจฉริยะคาร์บอนต่ำ',
    type: 'synergy',
    requiredTechs: ['smart-factory', 'carbon-capture'],
    dimension: 'economy',
    deltaPositive: 9,
    deltaNegative: -3,
    summary: 'โรงงานอัจฉริยะผสานการดักจับคาร์บอน ยกระดับสินค้าแข่งขันตลาดสีเขียว',
    academicExplanation:
      'การลดคาร์บอนในโรงงานอัจฉริยะช่วยให้ภาคอุตสาหกรรมเติบโตทางเศรษฐกิจได้โดยไม่ทำลายสิ่งแวดล้อมและผ่านมาตรฐานสากล',
  },
  {
    id: 'syn-smart-health-ecosystem',
    name: 'ระบบนิเวศสุขภาพเชิงป้องกันครบวงจร',
    type: 'synergy',
    requiredTechs: ['health-wearable', 'ehr-system'],
    dimension: 'society',
    deltaPositive: 8,
    deltaNegative: -2,
    summary: 'อุปกรณ์สวมใส่เชื่อมเวชระเบียนอิเล็กทรอนิกส์ ช่วยแจ้งเตือนแพทย์ทันที',
    academicExplanation:
      'เมื่อข้อมูลชีพจรจากอุปกรณ์สวมใส่เชื่อมตรงกับประวัติการรักษา แพทย์สามารถป้องกันภาวะวิกฤตในผู้สูงอายุได้ทันท่วงที',
  },
  {
    id: 'syn-circular-agri-energy',
    name: 'เศรษฐกิจหมุนเวียนเกษตร-พลังงานชีวมวล',
    type: 'synergy',
    requiredTechs: ['smart-farming', 'biomass-energy'],
    dimension: 'economy',
    deltaPositive: 8,
    deltaNegative: -3,
    summary: 'นำเศษวัสดุจากเกษตรอัจฉริยะมาผลิตพลังงานชีวมวล สร้างรายได้สองต่อ',
    academicExplanation:
      'ช่วยลดการเผาในที่โล่ง พร้อมสร้างมูลค่าเพิ่มจากวัสดุเหลือใช้ทางการเกษตรให้ชุมชนมีรายได้และพลังงานสะอาดใช้เอง',
  },
  {
    id: 'syn-public-mobility',
    name: 'โครงข่ายขนส่งมวลชนเชื่อมต่อไร้รอยต่อ',
    type: 'synergy',
    requiredTechs: ['electric-rail', 'smart-transit'],
    dimension: 'society',
    deltaPositive: 9,
    deltaNegative: -3,
    summary: 'รถไฟฟ้าเชื่อมต่อรถโดยสารอัจฉริยะ ลดรถติดและเพิ่มความเท่าเทียมในการเดินทาง',
    academicExplanation:
      'รถโดยสารอัจฉริยะช่วยป้อนผู้โดยสารเข้าสู่สถานีรถไฟฟ้า ทำให้ประชาชนชานเมืองเข้าถึงขนส่งมวลชนได้จริง',
  },

  // ============ CONFLICTS / TRADE-OFFS (ขัดแย้ง / เสี่ยงเพิ่ม) ============
  {
    id: 'conf-automation-no-reskill',
    name: 'แรงกระแทกการว่างงานจากระบบอัตโนมัติ',
    type: 'conflict',
    requiredTechs: ['industrial-robot', 'factory-ai'],
    excludedTechs: ['online-learning'],
    dimension: 'society',
    deltaPositive: 0,
    deltaNegative: 11,
    summary: 'นำหุ่นยนต์และ AI เข้าโรงงานพร้อมกันโดยไม่มีระบบพัฒนาทักษะแรงงาน',
    academicExplanation:
      'การเร่งใช้ระบบอัตโนมัติขั้นสูงโดยขาดระบบการเรียนรู้และฝึกอบรมอาชีพใหม่ จะทำให้เกิดปัญหาการว่างงานและความเหลื่อมล้ำรุนแรงในชุมชน',
  },
  {
    id: 'conf-heavy-digital-no-clean-energy',
    name: 'วิกฤตการใช้พลังงานของศูนย์ข้อมูลและ AI',
    type: 'conflict',
    requiredTechs: ['cloud-computing', 'general-ai'],
    excludedTechs: ['solar-energy', 'wind-energy', 'smart-grid'],
    dimension: 'environment',
    deltaPositive: 0,
    deltaNegative: 12,
    summary: 'ระบบ Cloud และ AI ใช้ไฟฟ้ามหาศาลโดยยังไม่มีพลังงานสะอาดรองรับ',
    academicExplanation:
      'โครงสร้างพื้นฐานดิจิทัลและ AI กินพลังงานสูงมาก หากเมืองไม่พัฒนาพลังงานสะอาดควบคู่ จะทำให้การปล่อยคาร์บอนพุ่งสูงขึ้น',
  },
  {
    id: 'conf-ev-no-clean-grid',
    name: 'รถยนต์ไฟฟ้าที่ใช้ไฟฟ้าจากฟอสซิล',
    type: 'conflict',
    requiredTechs: ['ev-car'],
    excludedTechs: ['solar-energy', 'wind-energy', 'biomass-energy', 'smart-grid'],
    dimension: 'environment',
    deltaPositive: -3,
    deltaNegative: 7,
    summary: 'ใช้รถยนต์ไฟฟ้าแต่ยังพึ่งพาแหล่งพลังงานเดิม ทำให้ลดคาร์บอนได้ไม่เต็มที่',
    academicExplanation:
      'แม้ EV ไม่ปล่อยควันจากท่อไอเสีย แต่หากแหล่งผลิตไฟฟ้าหลักยังคงเป็นเชื้อเพลิงฟอสซิล มลพิษเพียงแค่ย้ายจากถนนไปที่โรงไฟฟ้า',
  },
  {
    id: 'conf-privacy-overload',
    name: 'ความเสี่ยงด้านความเป็นส่วนตัวและข้อมูลเมือง',
    type: 'conflict',
    requiredTechs: ['iot-network', 'general-ai', 'health-wearable'],
    dimension: 'society',
    deltaPositive: 0,
    deltaNegative: 9,
    summary: 'การเก็บข้อมูลจำนวนมากจาก IoT, AI และอุปกรณ์สุขภาพเพิ่มความเสี่ยงข้อมูลรั่วไหล',
    academicExplanation:
      'ยิ่งเมืองเชื่อมต่อข้อมูลส่วนบุคคลและชีวมิติมากเท่าไร ยิ่งต้องมีธรรมาภิบาลข้อมูลและกฎหมายคุ้มครองสิทธิประชาชนอย่างเข้มงวด',
  },
  {
    id: 'conf-autonomous-no-5g',
    name: 'รถยนต์ไร้คนขับขาดโครงข่ายสื่อสารความเร็วสูง',
    type: 'conflict',
    requiredTechs: ['autonomous-car'],
    excludedTechs: ['network-5g', 'iot-network'],
    dimension: 'economy',
    deltaPositive: -3,
    deltaNegative: 7,
    summary: 'รถยนต์ไร้คนขับทำงานไม่เต็มประสิทธิภาพเมื่อขาดเครือข่าย 5G หรือ IoT',
    academicExplanation:
      'ยานยนต์อัตโนมัติจำเป็นต้องอาศัยการสื่อสารความหน่วงต่ำกับสัญญาณไฟและแผนที่เรียลไทม์ หากขาดโครงข่ายรองรับจะเกิดความเสี่ยงและไม่คุ้มการลงทุน',
  },
  {
    id: 'conf-high-ewaste-no-recycle',
    name: 'ปัญหาขยะอิเล็กทรอนิกส์สะสมไร้ระบบคัดแยก',
    type: 'conflict',
    requiredTechs: ['solar-energy', 'health-wearable', 'iot-network'],
    excludedTechs: ['smart-recycling', 'auto-waste-mgmt'],
    dimension: 'environment',
    deltaPositive: 0,
    deltaNegative: 9,
    summary: 'ติดตั้งอุปกรณ์อิเล็กทรอนิกส์และแผงโซลาร์จำนวนมากโดยไม่มีระบบรีไซเคิลรองรับ',
    academicExplanation:
      'เทคโนโลยีทุกชนิดมีอายุการใช้งาน เมื่อหมดอายุจะกลายเป็นขยะอิเล็กทรอนิกส์ที่มีสารโลหะหนัก จึงต้องวางแผนระบบรีไซเคิลไว้ล่วงหน้า',
  },
  {
    id: 'conf-budget-strain',
    name: 'ภาระงบลงทุนโครงสร้างขนาดใหญ่พร้อมกัน',
    type: 'conflict',
    requiredTechs: ['electric-rail', 'autonomous-car', 'smart-factory', 'surgical-robot'],
    dimension: 'economy',
    deltaPositive: 0,
    deltaNegative: 11,
    summary: 'ลงทุนโครงการขนาดใหญ่ราคาสูงพร้อมกันหลายโครงการ สร้างแรงกดดันงบประมาณเมือง',
    academicExplanation:
      'การทุ่มงบประมาณในเทคโนโลยีราคาแพงพร้อมกันโดยไม่จัดลำดับความสำคัญ อาจทำให้เมืองมีหนี้สาธารณะและค่าบำรุงรักษาระยะยาวสูงเกินไป',
  },
  {
    id: 'syn-green-bio-cycle',
    name: 'ระบบเศรษฐกิจชีวภาพไร้ขยะพลาสติก',
    type: 'synergy',
    requiredTechs: ['biodegradable-packaging', 'smart-recycling'],
    dimension: 'environment',
    deltaPositive: 10,
    deltaNegative: -4,
    summary: 'บรรจุภัณฑ์ย่อยสลายได้ผสานระบบรีไซเคิลอัจฉริยะ ลดขยะพลาสติกและขยะอันตรายได้เกือบหมด',
    academicExplanation:
      'สอดคล้องกับแนวคิดการเปลี่ยนวัสดุเป็นมิตรต่อสิ่งแวดล้อมควบคู่การคัดแยกขยะ ทำให้ระบบนิเวศเมืองฟื้นตัวอย่างยั่งยืน',
  },
  {
    id: 'syn-safe-digital-economy',
    name: 'เศรษฐกิจดิจิทัลปลอดภัยและรู้เท่าทัน',
    type: 'synergy',
    requiredTechs: ['online-finance-booking', 'online-learning'],
    dimension: 'society',
    deltaPositive: 8,
    deltaNegative: -4,
    summary: 'ระบบเรียนรู้ออนไลน์สร้างความรู้เท่าทันสื่อ ลดความเสี่ยงโจรกรรมออนไลน์จากธุรกรรมดิจิทัล',
    academicExplanation:
      'การพัฒนาเศรษฐกิจดิจิทัลควบคู่การให้ความรู้ประชาชนช่วยลดภัยหลอกลวงผ่านแชตและอีเมลได้อย่างมีประสิทธิภาพ',
  },
  {
    id: 'conf-toxic-collapse',
    name: 'วิกฤตมลพิษสะสมจากพลังงานฟอสซิลและไอเสียสันดาป',
    type: 'conflict',
    requiredTechs: ['coal-power-plant', 'combustion-car'],
    dimension: 'environment',
    deltaPositive: -6,
    deltaNegative: 18,
    summary: 'โรงไฟฟ้าถ่านหินและรถสันดาปปล่อยควันพิษพร้อมกันจนสภาพแวดล้อมเข้าขั้นวิกฤต',
    academicExplanation:
      'การเลือกใช้เทคโนโลยีเชื้อเพลิงฟอสซิลซ้ำซ้อนโดยไม่เปลี่ยนผ่านสู่พลังงานสะอาดทำให้มลพิษทางอากาศเกินค่ามาตรฐานวิกฤตและทำลายสุขภาพประชาชน',
  },
  {
    id: 'conf-chemical-waste-crisis',
    name: 'วิกฤตขยะสารเคมีและพลาสติกปนเปื้อนแหล่งน้ำ',
    type: 'conflict',
    requiredTechs: ['single-use-plastic-factory'],
    excludedTechs: ['wastewater-treatment', 'smart-recycling', 'biodegradable-packaging'],
    dimension: 'environment',
    deltaPositive: -5,
    deltaNegative: 16,
    summary: 'ผลิตพลาสติกและสารเคมีแบบเดิมโดยไร้ระบบบำบัดและคัดแยกขยะอันตราย',
    academicExplanation:
      'ขยะพลาสติกและขยะอันตรายปนเปื้อนสารเคมีจะสะสมทำลายดิน แม่น้ำ และห่วงโซ่อาหารของเมืองอย่างรุนแรง',
  },
];
