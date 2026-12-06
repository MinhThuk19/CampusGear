
import { useState } from 'react';

import type { BorrowItem, Purpose } from '@/types/borrow';
import type { Equipment } from '@/types/equipment';

export function useBorrow() {
    const [items, setItems] = useState<BorrowItem[]>([]);
    const [days, setDays] = useState(1);
    const [purpose, setPurpose] = useState<Purpose>('course');
    const [detail, setDetail] = useState('');

    function addItem(equipment: Equipment) {
        setItems((currentItems) => {
            const existingItem = currentItems.find(
                (item) => item.equipment.id === equipment.id
            );

            if (existingItem) {
                if (existingItem.quantity >= equipment.stock) {
                    return currentItems;
                }

                return currentItems.map((item) =>
                    item.equipment.id === equipment.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }

            if (equipment.stock <= 0) {
                return currentItems;
            }

            return [...currentItems, { equipment, quantity: 1 }];
        });
    }

    function removeItem(equipmentId: string) {
        setItems((currentItems) =>
            currentItems.filter(
                (item) => item.equipment.id !== equipmentId
            )
        );
    }

    function updateQuantity(equipmentId: string, quantity: number) {
        setItems((currentItems) =>
            currentItems.map((item) => {
                if (item.equipment.id !== equipmentId) {
                    return item;
                }

                const safeQuantity = Math.max(
                    1,
                    Math.min(quantity, item.equipment.stock)
                );

                return { ...item, quantity: safeQuantity };
            })
        );
    }

    function clearBorrow() {
        setItems([]);
        setDays(1);
        setPurpose('course');
        setDetail('');
    }

    return {
        items,
        days,
        setDays,
        purpose,
        setPurpose,
        detail,
        setDetail,
        addItem,
        removeItem,
        updateQuantity,
        clearBorrow,
    };
}
