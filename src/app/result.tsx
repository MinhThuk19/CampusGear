
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { AppButton } from '@/components/AppButton';
import { useBorrowContext } from '@/features/borrow/BorrowContext';
import type { BorrowStatus } from '@/types/borrow';

function formatMoney(value: number) {
    return `${value.toLocaleString('vi-VN')}đ`;
}

const STATUS_INFO: Record<
    BorrowStatus,
    { label: string; color: string; backgroundColor: string }
> = {
    pending: {
        label: 'Đang chờ duyệt',
        color: '#B45309',
        backgroundColor: '#FEF3C7',
    },
    approved: {
        label: 'Đã duyệt',
        color: '#1D4ED8',
        backgroundColor: '#DBEAFE',
    },
    ready: {
        label: 'Sẵn sàng nhận thiết bị',
        color: '#15803D',
        backgroundColor: '#DCFCE7',
    },
};

const PURPOSE_LABEL: Record<string, string> = {
    course: 'Học tập',
    project: 'Dự án',
    event: 'Sự kiện',
};

export default function ResultScreen() {
    const router = useRouter();

    const {
        submittedSlip,
        clearBorrow,
        clearSubmittedSlip,
    } = useBorrowContext();

    const [status, setStatus] = useState<BorrowStatus>('pending');

    // Tự động chuyển trạng thái và dọn timer khi rời màn hình
    useEffect(() => {
        if (!submittedSlip) {
            return;
        }

        setStatus('pending');

        const approvedTimer = setTimeout(() => {
            setStatus('approved');
        }, 5000);

        const readyTimer = setTimeout(() => {
            setStatus('ready');
        }, 10000);

        return () => {
            clearTimeout(approvedTimer);
            clearTimeout(readyTimer);
        };
    }, [submittedSlip?.code]);

    function handleFinish() {
        clearBorrow();
        clearSubmittedSlip();
        router.replace('/');
    }

    if (!submittedSlip) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.title}>
                    Không tìm thấy phiếu mượn
                </Text>

                <Text style={styles.subtitle}>
                    Bà chưa có phiếu mượn nào được gửi thành công.
                </Text>

                <AppButton
                    title="Quay lại danh sách"
                    onPress={() => router.replace('/')}
                />
            </View>
        );
    }

    const currentStatus = STATUS_INFO[status];

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
        >
            <View style={styles.successIcon}>
                <Text style={styles.checkmark}>✓</Text>
            </View>

            <Text style={styles.title}>Đăng ký thành công!</Text>

            <Text style={styles.subtitle}>
                Phiếu mượn thiết bị của bà đã được ghi nhận.
            </Text>

            <View style={styles.codeCard}>
                <Text style={styles.codeLabel}>MÃ PHIẾU MƯỢN</Text>

                <Text style={styles.code}>
                    {submittedSlip.code}
                </Text>

                <Text
                    style={[
                        styles.status,
                        {
                            color: currentStatus.color,
                            backgroundColor: currentStatus.backgroundColor,
                        },
                    ]}
                >
                    {currentStatus.label}
                </Text>
            </View>

            <Text style={styles.sectionTitle}>
                Thông tin phiếu mượn
            </Text>

            <View style={styles.card}>
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Thời gian mượn</Text>
                    <Text style={styles.value}>
                        {submittedSlip.days} ngày
                    </Text>
                </View>

                <View style={styles.infoRow}>
                    <Text style={styles.label}>Mục đích</Text>
                    <Text style={styles.value}>
                        {PURPOSE_LABEL[submittedSlip.purpose]}
                    </Text>
                </View>

                {submittedSlip.detail?.trim() !== '' && (
                    <View style={styles.detailBox}>
                        <Text style={styles.label}>Ghi chú</Text>
                        <Text style={styles.value}>
                            {submittedSlip.detail}
                        </Text>
                    </View>
                )}
            </View>

            <Text style={styles.sectionTitle}>
                Thiết bị đăng ký
            </Text>

            {submittedSlip.items.map((item) => (
                <View
                    key={item.equipment.id}
                    style={styles.itemCard}
                >
                    <Text style={styles.itemName}>
                        {item.equipment.name}
                    </Text>

                    <Text style={styles.itemInfo}>
                        Số lượng: {item.quantity}
                    </Text>

                    <Text style={styles.itemInfo}>
                        Tiền cọc: {formatMoney(
                            item.equipment.deposit * item.quantity
                        )}
                    </Text>
                </View>
            ))}

            <Text style={styles.sectionTitle}>
                Chi phí dự kiến
            </Text>

            <View style={styles.card}>
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Tiền cọc</Text>
                    <Text style={styles.value}>
                        {formatMoney(submittedSlip.summary.deposit)}
                    </Text>
                </View>

                <View style={styles.infoRow}>
                    <Text style={styles.label}>Phí dịch vụ</Text>
                    <Text style={styles.value}>
                        {formatMoney(submittedSlip.summary.serviceFee)}
                    </Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.infoRow}>
                    <Text style={styles.totalLabel}>Tổng cộng</Text>
                    <Text style={styles.totalValue}>
                        {formatMoney(submittedSlip.summary.total)}
                    </Text>
                </View>
            </View>

            <View style={styles.notice}>
                <Text style={styles.noticeTitle}>Trạng thái phiếu</Text>

                <Text style={styles.noticeText}>
                    {status === 'pending'
                        ? 'Phiếu mượn đang chờ được duyệt.'
                        : status === 'approved'
                            ? 'Phiếu mượn đã được duyệt. Bà hãy chờ thiết bị sẵn sàng nhé.'
                            : 'Thiết bị đã sẵn sàng. Bà có thể đến nhận theo hướng dẫn của nhà trường.'}
                </Text>
            </View>

            <AppButton
                title="Hoàn tất"
                onPress={handleFinish}
            />

            <View style={styles.bottomSpace} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    content: {
        padding: 20,
    },
    emptyContainer: {
        flex: 1,
        backgroundColor: '#F8FAFC',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        gap: 16,
    },
    successIcon: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: '#DCFCE7',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        marginTop: 20,
        marginBottom: 16,
    },
    checkmark: {
        fontSize: 38,
        fontWeight: '800',
        color: '#16A34A',
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: '#166534',
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 14,
        color: '#64748B',
        textAlign: 'center',
        marginTop: 8,
        marginBottom: 24,
    },
    codeCard: {
        backgroundColor: '#EFF6FF',
        borderRadius: 14,
        padding: 20,
        alignItems: 'center',
        marginBottom: 12,
    },
    codeLabel: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '700',
    },
    code: {
        fontSize: 25,
        fontWeight: '800',
        color: '#1D4ED8',
        marginVertical: 10,
    },
    status: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
        fontWeight: '700',
        overflow: 'hidden',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1E293B',
        marginTop: 22,
        marginBottom: 12,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
        marginVertical: 7,
    },
    label: {
        color: '#64748B',
        fontSize: 14,
        flex: 1,
    },
    value: {
        color: '#334155',
        fontSize: 14,
        fontWeight: '600',
        flexShrink: 1,
        textAlign: 'right',
    },
    detailBox: {
        borderTopWidth: 1,
        borderTopColor: '#E2E8F0',
        marginTop: 12,
        paddingTop: 12,
        gap: 8,
    },
    itemCard: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        marginBottom: 10,
        gap: 6,
    },
    itemName: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1E293B',
    },
    itemInfo: {
        color: '#64748B',
        fontSize: 14,
    },
    separator: {
        height: 1,
        backgroundColor: '#E2E8F0',
        marginVertical: 12,
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1E293B',
    },
    totalValue: {
        fontSize: 18,
        fontWeight: '800',
        color: '#2563EB',
    },
    notice: {
        backgroundColor: '#FFFBEB',
        borderRadius: 12,
        padding: 16,
        marginVertical: 20,
        borderWidth: 1,
        borderColor: '#FDE68A',
        gap: 8,
    },
    noticeTitle: {
        color: '#92400E',
        fontWeight: '700',
    },
    noticeText: {
        color: '#92400E',
        fontSize: 14,
        lineHeight: 21,
    },
    bottomSpace: {
        height: 32,
    },
});
