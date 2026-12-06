
import {
    createContext,
    useContext,
    useState,
    type ReactNode,
} from 'react';

import type {
    BorrowItem,
    BorrowSlip,
    Purpose,
} from '@/types/borrow';

import type { Equipment } from '@/types/equipment';

const MAX_PER_EQUIPMENT = 2;
const MAX_PER_SLIP = 4;
const MIN_DAYS = 1;
const MAX_DAYS = 7;

interface BorrowContextType {
    items: BorrowItem[];
    days: number;
    purpose: Purpose;
    detail: string;
    submittedSlip: BorrowSlip | null;

    addItem: (equipment: Equipment) => string | null;
    removeItem: (equipmentId: string) => void;
    updateQuantity: (equipmentId: string, quantity: number) => void;

    setDays: (days: number) => void;
    setPurpose: (purpose: Purpose) => void;
    setDetail: (detail: string) => void;

    submitSlip: () => BorrowSlip | null;
    clearBorrow: () => void;
    clearSubmittedSlip: () => void;
}

const BorrowContext = createContext<BorrowContextType | undefined>(
    undefined
);

export function BorrowProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [items, setItems] = useState<BorrowItem[]>([]);
    const [days, setDaysState] = useState(1);
    const [purpose, setPurpose] = useState<Purpose>('course');
    const [detail, setDetail] = useState('');
    const [submittedSlip, setSubmittedSlip] = useState<BorrowSlip | null>(null);

    function getTotalQuantity(list: BorrowItem[]) {
        return list.reduce(
            (total, item) => total + item.quantity,
            0
        );
    }

    function addItem(equipment: Equipment): string | null {
        if (equipment.stock <= 0) {
            return 'Thiết bị này hiện đã hết hàng.';
        }

        const existingItem = items.find(
            (item) => item.equipment.id === equipment.id
        );

        const currentTotal = getTotalQuantity(items);

        if (currentTotal >= MAX_PER_SLIP) {
            return 'Mỗi phiếu mượn chỉ được tối đa 4 thiết bị.';
        }

        if (existingItem) {
            if (existingItem.quantity >= MAX_PER_EQUIPMENT) {
                return 'Mỗi loại thiết bị chỉ được mượn tối đa 2 chiếc.';
            }

            if (existingItem.quantity >= equipment.stock) {
                return 'Số lượng mượn đã đạt số máy còn trong kho.';
            }

            setItems((currentItems) =>
                currentItems.map((item) =>
                    item.equipment.id === equipment.id
                        ? {
                            ...item,
                            quantity: item.quantity + 1,
                        }
                        : item
                )
            );

            return null;
        }

        setItems((currentItems) => [
            ...currentItems,
            {
                equipment,
                quantity: 1,
            },
        ]);

        return null;
    }

    function removeItem(equipmentId: string) {
        setItems((currentItems) =>
            currentItems.filter(
                (item) => item.equipment.id !== equipmentId
            )
        );
    }

    function updateQuantity(
        equipmentId: string,
        quantity: number
    ) {
        setItems((currentItems) => {
            const existingItem = currentItems.find(
                (item) => item.equipment.id === equipmentId
            );

            if (!existingItem) {
                return currentItems;
            }

            if (quantity <= 0) {
                return currentItems.filter(
                    (item) => item.equipment.id !== equipmentId
                );
            }

            const otherQuantity =
                getTotalQuantity(currentItems) - existingItem.quantity;

            const remainingCapacity = MAX_PER_SLIP - otherQuantity;

            const maxQuantity = Math.min(
                MAX_PER_EQUIPMENT,
                existingItem.equipment.stock,
                remainingCapacity
            );

            const safeQuantity = Math.max(
                1,
                Math.min(quantity, maxQuantity)
            );

            return currentItems.map((item) =>
                item.equipment.id === equipmentId
                    ? {
                        ...item,
                        quantity: safeQuantity,
                    }
                    : item
            );
        });
    }

    function setDays(value: number) {
        const safeDays = Math.max(
            MIN_DAYS,
            Math.min(MAX_DAYS, Math.floor(value))
        );

        setDaysState(safeDays);
    }

    // Tạo bản chụp phiếu mượn để trang kết quả sử dụng
    function submitSlip(): BorrowSlip | null {
        if (items.length === 0) {
            return null;
        }

        const totalQuantity = getTotalQuantity(items);

        const deposit = items.reduce(
            (total, item) =>
                total + item.equipment.deposit * item.quantity,
            0
        );

        const serviceFee =
            purpose === 'course'
                ? 0
                : totalQuantity * days * 5000;

        const slip: BorrowSlip = {
            code: `CG${Date.now().toString().slice(-8)}`,
            items: items.map((item) => ({
                equipment: { ...item.equipment },
                quantity: item.quantity,
            })),
            days,
            purpose,
            detail: detail.trim(),
            summary: {
                deposit,
                serviceFee,
                total: deposit + serviceFee,
            },
            status: 'pending',
        };

        setSubmittedSlip(slip);

        return slip;
    }

    // Xóa phiếu đang soạn
    function clearBorrow() {
        setItems([]);
        setDaysState(1);
        setPurpose('course');
        setDetail('');
    }

    function clearSubmittedSlip() {
        setSubmittedSlip(null);
    }

    return (
        <BorrowContext.Provider
            value={{
                items,
                days,
                purpose,
                detail,
                submittedSlip,
                addItem,
                removeItem,
                updateQuantity,
                setDays,
                setPurpose,
                setDetail,
                submitSlip,
                clearBorrow,
                clearSubmittedSlip,
            }}
        >
            {children}
        </BorrowContext.Provider>
    );
}

export function useBorrowContext() {
    const context = useContext(BorrowContext);

    if (!context) {
        throw new Error(
            'useBorrowContext phải được sử dụng bên trong BorrowProvider'
        );
    }

    return context;
}
