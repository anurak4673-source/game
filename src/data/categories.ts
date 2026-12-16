import type { TechCategory, TechCategoryId } from '../types/game';

export const TECH_CATEGORIES: TechCategory[] = [
  {
    id: 'transport',
    name: 'การคมนาคมและขนส่ง',
    shortName: 'การคมนาคม',
    description: 'เทคโนโลยีการเดินทาง การจราจร และระบบโลจิสติกส์สมัยใหม่',
    color: '#2563EB',
    bgClass: 'bg-blue-50',
    borderClass: 'border-blue-200',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    id: 'industry',
    name: 'อุตสาหกรรมและการผลิต',
    shortName: 'อุตสาหกรรม',
    description: 'ระบบอัตโนมัติ หุ่นยนต์ และนวัตกรรมเพิ่มผลิตภาพในโรงงาน',
    color: '#D97706',
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  {
    id: 'energy',
    name: 'พลังงานและโครงข่ายไฟฟ้า',
    shortName: 'พลังงาน',
    description: 'พลังงานสะอาด การกักเก็บพลังงาน และการบริหารจัดการไฟฟ้าอัจฉริยะ',
    color: '#CA8A04',
    bgClass: 'bg-yellow-50',
    borderClass: 'border-yellow-200',
    badgeClass: 'bg-yellow-50 text-yellow-800 border-yellow-200',
  },
  {
    id: 'agriculture',
    name: 'การเกษตรและอาหาร',
    shortName: 'การเกษตร',
    description: 'เกษตรแม่นยำ เซ็นเซอร์ และระบบควบคุมสภาพแวดล้อมการเพาะปลูก',
    color: '#16A34A',
    bgClass: 'bg-green-50',
    borderClass: 'border-green-200',
    badgeClass: 'bg-green-50 text-green-700 border-green-200',
  },
  {
    id: 'healthcare',
    name: 'การแพทย์และสุขภาพ',
    shortName: 'การแพทย์',
    description: 'ระบบดูแลสุขภาพอัจฉริยะ การวินิจฉัย และการเข้าถึงบริการทางการแพทย์',
    color: '#DC2626',
    bgClass: 'bg-rose-50',
    borderClass: 'border-rose-200',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  {
    id: 'digital',
    name: 'การสื่อสารและดิจิทัล',
    shortName: 'ดิจิทัล',
    description: 'โครงสร้างพื้นฐานเครือข่าย ข้อมูล ปัญญาประดิษฐ์ และการศึกษาดิจิทัล',
    color: '#7C3AED',
    bgClass: 'bg-violet-50',
    borderClass: 'border-violet-200',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  {
    id: 'environment',
    name: 'สิ่งแวดล้อมและทรัพยากร',
    shortName: 'สิ่งแวดล้อม',
    description: 'เทคโนโลยีฟื้นฟูสิ่งแวดล้อม การจัดการขยะ น้ำเสีย และมลพิษอากาศ',
    color: '#0D9488',
    bgClass: 'bg-teal-50',
    borderClass: 'border-teal-200',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
  },
];

export const CATEGORY_MAP: Record<TechCategoryId, TechCategory> = TECH_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<TechCategoryId, TechCategory>,
);
