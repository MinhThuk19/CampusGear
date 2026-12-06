
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { AppButton } from '@/components/AppButton';
import { useBorrowContext } from '@/features/borrow/BorrowContext';
import type { Purpose } from '@/types/borrow';

const SERVICE_FEE_PER_ITEM_PER_DAY = 5000;

function calculateBorrowSummary(
    items: {
        equipment: { deposit: number };
        quantity: number;
    }[],
    days: number,
    purpose: Purpose
) {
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
        purpose === 'course'
            ? 0
            : totalQuantity * days * SERVICE_FEE_PER_ITEM_PER_DAY;

    return {
        deposit,
        serviceFee,
        total: deposit + serviceFee,
    };
}

const PURPOSE_OPTIONS: { label: string; value: Purpose }[] = [
    { label: 'Học tập', value: 'course' },
    { label: 'Dự án', value: 'project' },
    { label: 'Sự kiện', value: 'event' },
];

function formatMoney(value: number) {
    return `${value.toLocaleString('vi-VN')}đ`;
}

function simulateSubmit(): Promise<void> {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Mặc định mô phỏng gửi phiếu thành công.
            resolve();
        }, 1200);
    });
}

export default function SlipScreen() {
    const router = useRouter();

    const {
        items,
        days,
        purpose,
        detail,
        removeItem,
        updateQuantity,
        setDays,
        setPurpose,
        setDetail,
        submitSlip,
        clearBorrow,
    } = useBorrowContext();

    const [validationError, setValidationError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const summary = calculateBorrowSummary(items, days, purpose);

    async function handleContinue() {
        if (isSubmitting) {
            return;
        }

        setValidationError('');

        if (items.length === 0) {
            setValidationError(
                'Phiếu mượn đang trống. Bà hãy thêm thiết bị trước nhé!'
            );
            return;
        }

        if (purpose === 'event' && detail.trim().length < 10) {
            setValidationError(
                'Với mục đích Sự kiện, ghi chú phải có ít nhất 10 ký tự.'
            );
            return;
        }

        setIsSubmitting(true);

        try {
            await simulateSubmit();

            const slip = submitSlip();

            if (!slip) {
                setValidationError(
                    'Không thể tạo phiếu mượn. Bà vui lòng thử lại.'
                );
                return;
            }

            clearBorrow();
            router.replace('/result');
        } catch {
            setValidationError(
                'Gửi phiếu thất bại. Bà vui lòng thử lại nhé!'
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
        >
            <Text style={styles.title}>Phiếu mượn thiết bị</Text>
            <Text style={styles.subtitle}>
                Kiểm tra thiết bị và thông tin mượn trước khi xác nhận.
            </Text>

            <Text style={styles.sectionTitle}>Thiết bị đã chọn</Text>

            {items.length === 0 ? (
                <View style={styles.empty}>
                    <Text style={styles.emptyText}>Phiếu mượn đang trống.</Text>
                    <AppButton
                        title="Quay lại danh sách"
                        onPress={() => router.replace('/')}
                    />
                </View>
            ) : (
                items.map((item) => (
                    <View key={item.equipment.id} style={styles.itemCard}>
                        <Text style={styles.itemName}>{item.equipment.name}</Text>
                        <Text style={styles.itemPrice}>
                            Tiền cọc: {formatMoney(item.equipment.deposit)}
                        </Text>

                        <View style={styles.quantityRow}>
                            <Text style={styles.label}>Số lượng</Text>

                            <View style={styles.quantityControls}>
                                <Pressable
                                    disabled={isSubmitting}
                                    style={styles.quantityButton}
                                    onPress={() =>
                                        updateQuantity(
                                            item.equipment.id,
                                            item.quantity - 1
                                        )
                                    }
                                >
                                    <Text style={styles.quantityButtonText}>−</Text>
                                </Pressable>

                                <Text style={styles.quantity}>{item.quantity}</Text>

                                <Pressable
                                    disabled={isSubmitting}
                                    style={styles.quantityButton}
                                    onPress={() =>
                                        updateQuantity(
                                            item.equipment.id,
                                            item.quantity + 1
                                        )
                                    }
                                >
                                    <Text style={styles.quantityButtonText}>+</Text>
                                </Pressable>
                            </View>
                        </View>

                        <Pressable
                            disabled={isSubmitting}
                            onPress={() => removeItem(item.equipment.id)}
                        >
                            <Text style={styles.removeText}>Xóa thiết bị</Text>
                        </Pressable>
                    </View>
                ))
            )}

            <Text style={styles.sectionTitle}>Thông tin mượn</Text>

            <View style={styles.section}>
                <Text style={styles.label}>Số ngày mượn</Text>
                <View style={styles.quantityControls}>
                    <Pressable
                        disabled={isSubmitting}
                        style={styles.quantityButton}
                        onPress={() => setDays(days - 1)}
                    >
                        <Text style={styles.quantityButtonText}>−</Text>
                    </Pressable>

                    <Text style={styles.quantity}>{days} ngày</Text>

                    <Pressable
                        disabled={isSubmitting}
                        style={styles.quantityButton}
                        onPress={() => setDays(days + 1)}
                    >
                        <Text style={styles.quantityButtonText}>+</Text>
                    </Pressable>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.label}>Mục đích mượn</Text>
                <View style={styles.purposeRow}>
                    {PURPOSE_OPTIONS.map((option) => {
                        const selected = purpose === option.value;

                        return (
                            <Pressable
                                key={option.value}
                                disabled={isSubmitting}
                                onPress={() => {
                                    setPurpose(option.value);
                                    setValidationError('');
                                }}
                                style={[
                                    styles.purposeButton,
                                    selected && styles.purposeSelected,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.purposeText,
                                        selected && styles.purposeTextSelected,
                                    ]}
                                >
                                    {option.label}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.label}>Ghi chú chi tiết</Text>
                <TextInput
                    value={detail}
                    editable={!isSubmitting}
                    onChangeText={(value) => {
                        setDetail(value);
                        setValidationError('');
                    }}
                    placeholder="Nhập thông tin bổ sung (nếu có)..."
                    multiline
                    textAlignVertical="top"
                    style={styles.textArea}
                />

                {purpose === 'event' && (
                    <Text style={styles.helperText}>
                        Mục đích Sự kiện cần ghi chú ít nhất 10 ký tự.
                    </Text>
                )}
            </View>

            <Text style={styles.sectionTitle}>Chi phí dự kiến</Text>

            <View style={styles.summary}>
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Tổng tiền cọc</Text>
                    <Text style={styles.summaryValue}>
                        {formatMoney(summary.deposit)}
                    </Text>
                </View>

                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Phí dịch vụ</Text>
                    <Text style={styles.summaryValue}>
                        {formatMoney(summary.serviceFee)}
                    </Text>
                </View>

                <View style={styles.feeNote}>
                    <Text style={styles.feeNoteText}>
                        {purpose === 'course'
                            ? 'Mục đích Học tập được miễn phí dịch vụ.'
                            : 'Phí dịch vụ: 5.000đ / thiết bị / ngày.'}
                    </Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.summaryRow}>
                    <Text style={styles.totalLabel}>Tổng cộng</Text>
                    <Text style={styles.totalValue}>
                        {formatMoney(summary.total)}
                    </Text>
                </View>
            </View>

            {validationError !== '' && (
                <View style={styles.errorBox}>
                    <Text style={styles.errorText}>{validationError}</Text>
                </View>
            )}

            <AppButton
                title={isSubmitting ? 'Đang gửi phiếu...' : 'Gửi phiếu mượn'}
                onPress={handleContinue}
                loading={isSubmitting}
                disabled={items.length === 0 || isSubmitting}
            />

            <View style={styles.bottomSpace} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    content: { padding: 20 },
    title: { fontSize: 25, fontWeight: '800', color: '#1E293B' },
    subtitle: { fontSize: 14, color: '#64748B', marginTop: 8, marginBottom: 24 },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1E293B',
        marginTop: 20,
        marginBottom: 12,
    },
    itemCard: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        marginBottom: 12,
    },
    itemName: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
    itemPrice: { color: '#64748B', marginTop: 6 },
    quantityRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 16,
        marginBottom: 12,
    },
    quantityControls: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    quantityButton: {
        width: 34,
        height: 34,
        borderRadius: 8,
        backgroundColor: '#DBEAFE',
        alignItems: 'center',
        justifyContent: 'center',
    },
    quantityButtonText: { fontSize: 20, fontWeight: '700', color: '#1D4ED8' },
    quantity: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
    label: { fontSize: 14, fontWeight: '600', color: '#334155' },
    removeText: { color: '#DC2626', fontWeight: '600', marginTop: 4 },
    section: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    purposeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
    purposeButton: {
        paddingVertical: 9,
        paddingHorizontal: 14,
        borderRadius: 20,
        backgroundColor: '#F1F5F9',
    },
    purposeSelected: { backgroundColor: '#2563EB' },
    purposeText: { color: '#475569', fontWeight: '600' },
    purposeTextSelected: { color: '#FFFFFF' },
    textArea: {
        minHeight: 90,
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 8,
        padding: 12,
        marginTop: 10,
        color: '#1E293B',
    },
    helperText: { color: '#64748B', fontSize: 12, marginTop: 8 },
    summary: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        marginBottom: 20,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 7,
        gap: 12,
    },
    summaryLabel: { color: '#64748B', flex: 1 },
    summaryValue: { color: '#334155', fontWeight: '600' },
    feeNote: {
        backgroundColor: '#F8FAFC',
        borderRadius: 8,
        padding: 10,
        marginTop: 8,
    },
    feeNoteText: { color: '#64748B', fontSize: 12 },
    separator: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 10 },
    totalLabel: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
    totalValue: { fontSize: 18, fontWeight: '800', color: '#2563EB' },
    empty: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 20,
        gap: 16,
    },
    emptyText: { color: '#64748B' },
    errorBox: {
        backgroundColor: '#FEF2F2',
        borderColor: '#FECACA',
        borderWidth: 1,
        borderRadius: 10,
        padding: 12,
        marginBottom: 16,
    },
    errorText: { color: '#B91C1C', fontSize: 14, lineHeight: 20 },
    bottomSpace: { height: 32 },
});
