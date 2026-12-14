import type { TechCategory, TechCategoryId } from '../types/game';

export const TECH_CATEGORIES: TechCategory[] = [
  {
    id: 'transport',
    name: 'การคมนาคมและขนส่ง',
    shortName: 'การคมนาคม',
    description: 'เทคโนโลยีการเดินทาง การจราจร และระบบโลจิสติกส์สมัยใหม่',
    color: '#38bdf8',
    bgClass: 'bg-sky-500/15',
    borderClass: 'border-sky-400/40',
    badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-400/40',
  },
  {
    id: 'industry',
    name: 'อุตสาหกรรมและการผลิต',
    shortName: 'อุตสาหกรรม',
    description: 'ระบบอัตโนมัติ หุ่นยนต์ และนวัตกรรมเพิ่มผลิตภาพในโรงงาน',
    color: '#f59e0b',
    bgClass: 'bg-amber-500/15',
    borderClass: 'border-amber-400/40',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
  },
  {
    id: 'energy',
    name: 'พลังงานและโครงข่ายไฟฟ้า',
    shortName: 'พลังงาน',
    description: 'พลังงานสะอาด การกักเก็บพลังงาน และการบริหารจัดการไฟฟ้าอัจฉริยะ',
    color: '#eab308',
    bgClass: 'bg-yellow-500/15',
    borderClass: 'border-yellow-400/40',
    badgeClass: 'bg-yellow-500/20 text-yellow-300 border-yellow-400/40',
  },
  {
    id: 'agriculture',
    name: 'การเกษตรและอาหาร',
    shortName: 'การเกษตร',
    description: 'เกษตรแม่นยำ เซ็นเซอร์ และระบบควบคุมสภาพแวดล้อมการเพาะปลูก',
    color: '#22c55e',
    bgClass: 'bg-green-500/15',
    borderClass: 'border-green-400/40',
    badgeClass: 'bg-green-500/20 text-green-300 border-green-400/40',
  },
  {
    id: 'healthcare',
    name: 'การแพทย์และสุขภาพ',
    shortName: 'การแพทย์',
    description: 'ระบบดูแลสุขภาพอัจฉริยะ การวินิจฉัย และการเข้าถึงบริการทางการแพทย์',
    color: '#f43f5e',
    bgClass: 'bg-rose-500/15',
    borderClass: 'border-rose-400/40',
    badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
  },
  {
    id: 'digital',
    name: 'การสื่อสารและดิจิทัล',
    shortName: 'ดิจิทัล',
    description: 'โครงสร้างพื้นฐานเครือข่าย ข้อมูล ปัญญาประดิษฐ์ และการศึกษาดิจิทัล',
    color: '#a855f7',
    bgClass: 'bg-purple-500/15',
    borderClass: 'border-purple-400/40',
    badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-400/40',
  },
  {
    id: 'environment',
    name: 'สิ่งแวดล้อมและทรัพยากร',
    shortName: 'สิ่งแวดล้อม',
    description: 'เทคโนโลยีฟื้นฟูสิ่งแวดล้อม การจัดการขยะ น้ำเสีย และมลพิษอากาศ',
    color: '#14b8a6',
    bgClass: 'bg-teal-500/15',
    borderClass: 'border-teal-400/40',
    badgeClass: 'bg-teal-500/20 text-teal-300 border-teal-400/40',
  },
];

export const CATEGORY_MAP: Record<TechCategoryId, TechCategory> = TECH_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<TechCategoryId, TechCategory>,
);
