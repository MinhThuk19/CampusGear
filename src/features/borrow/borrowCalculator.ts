
import type { BorrowItem } from '@/types/borrow';

export interface BorrowSummary {
    deposit: number;
    serviceFee: number;
    total: number;
}

const SERVICE_FEE_PER_ITEM_PER_DAY = 10000;

export function calculateBorrowSummary(
    items: BorrowItem[],
    days: number
): BorrowSummary {
    const safeDays = Math.max(1, days);

    const deposit = items.reduce(
        (total, item) =>
            total + item.equipment.deposit * item.quantity,
        0
    );

    const totalQuantity = items.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const serviceFee =
        totalQuantity * safeDays * SERVICE_FEE_PER_ITEM_PER_DAY;

    return {
        deposit,
        serviceFee,
        total: deposit + serviceFee,
    };
}
