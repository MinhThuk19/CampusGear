
import type { EquipmentCategory } from '@/types/equipment';

export const CATEGORY_OPTIONS: {
  label: string;
  value: EquipmentCategory | 'all';
}[] = [
  { label: 'Tất cả', value: 'all' },
  { label: 'Mạch', value: 'board' },
  { label: 'Di động, VR', value: 'mobile' },
  { label: 'Ảnh, âm thanh', value: 'media' },
];
