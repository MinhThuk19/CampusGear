
import type { Equipment } from './equipment';

export type Purpose = 'course' | 'project' | 'event';

export type BorrowStatus =
  | 'pending'
  | 'approved'
  | 'ready';

export interface BorrowItem {
  equipment: Equipment;
  quantity: number;
}

export interface BorrowSlip {
  code: string;
  items: BorrowItem[];
  days: number;
  purpose: Purpose;
  detail?: string;
  summary: {
    deposit: number;
    serviceFee: number;
    total: number;
  };
  status: BorrowStatus;
}
