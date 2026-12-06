
import type { Equipment } from '@/types/equipment';
import { EQUIPMENT_LIST } from '../data/equipment';

export async function getEquipments(): Promise<Equipment[]> {
    // Giả lập thời gian tải dữ liệu từ hệ thống
    await new Promise((resolve) => setTimeout(resolve, 500));

    return EQUIPMENT_LIST;
}
