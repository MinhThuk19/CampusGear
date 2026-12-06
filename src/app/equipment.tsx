
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { AppButton } from '@/components/AppButton';
import { useBorrowContext } from '@/features/borrow/BorrowContext';
import { EQUIPMENT_LIST } from '@/features/catalog/data/equipment';

function formatMoney(value: number) {
    return `${value.toLocaleString('vi-VN')}đ`;
}

export default function EquipmentScreen() {
    const router = useRouter();

    const { id } = useLocalSearchParams<{ id: string }>();

    const { addItem, items } = useBorrowContext();

    const [feedback, setFeedback] = useState<string | null>(null);

    const equipment = EQUIPMENT_LIST.find(
        (item) => item.id === id
    );

    if (!equipment) {
        return (
            <View style={styles.center}>
                <Text style={styles.title}>
                    Không tìm thấy thiết bị
                </Text>

                <AppButton
                    title="Quay lại danh sách"
                    onPress={() => router.replace('/')}
                    variant="secondary"
                />
            </View>
        );
    }

    const selectedEquipment = equipment;
    const isAvailable = selectedEquipment.stock > 0;

    const selectedItem = items.find(
        (item) => item.equipment.id === selectedEquipment.id
    );

    const selectedQuantity = selectedItem?.quantity ?? 0;

    function handleAddToBorrow() {
        setFeedback(null);

        const errorMessage = addItem(selectedEquipment);

        if (errorMessage) {
            setFeedback(errorMessage);
            return;
        }

        router.push('/slip');
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
        >
            <Text style={styles.category}>
                CHI TIẾT THIẾT BỊ
            </Text>

            {selectedEquipment.image && (
                <Image
                    source={selectedEquipment.image}
                    style={styles.image}
                    resizeMode="contain"
                />
            )}

            <Text style={styles.title}>
                {selectedEquipment.name}
            </Text>

            <Text style={styles.description}>
                {selectedEquipment.description}
            </Text>

            <View style={styles.infoCard}>
                <Text style={styles.label}>
                    Tiền đặt cọc
                </Text>

                <Text style={styles.price}>
                    {formatMoney(selectedEquipment.deposit)}
                </Text>

                <View style={styles.divider} />

                <Text style={styles.label}>
                    Số lượng còn lại
                </Text>

                <Text style={styles.value}>
                    {selectedEquipment.stock} thiết bị
                </Text>

                <View style={styles.divider} />

                <Text style={styles.label}>
                    Tình trạng
                </Text>

                <Text
                    style={[
                        styles.status,
                        !isAvailable && styles.unavailable,
                    ]}
                >
                    {isAvailable ? 'Đang có sẵn' : 'Đã hết hàng'}
                </Text>

                {selectedQuantity > 0 && (
                    <>
                        <View style={styles.divider} />

                        <Text style={styles.label}>
                            Số lượng đã chọn trong phiếu
                        </Text>

                        <Text style={styles.selectedQuantity}>
                            {selectedQuantity} thiết bị
                        </Text>
                    </>
                )}
            </View>

            {selectedEquipment.accessories &&
                selectedEquipment.accessories.length > 0 && (
                    <View style={styles.accessoryCard}>
                        <Text style={styles.sectionTitle}>
                            Phụ kiện đi kèm
                        </Text>

                        {selectedEquipment.accessories.map(
                            (accessory, index) => (
                                <View
                                    key={`${accessory}-${index}`}
                                    style={styles.accessoryRow}
                                >
                                    <Text style={styles.bullet}>•</Text>
                                    <Text style={styles.accessoryText}>
                                        {accessory}
                                    </Text>
                                </View>
                            )
                        )}
                    </View>
                )}

            {feedback && (
                <View style={styles.errorBox}>
                    <Text style={styles.errorText}>
                        {feedback}
                    </Text>
                </View>
            )}

            <AppButton
                title="Thêm vào phiếu mượn"
                onPress={handleAddToBorrow}
            />

            <View style={styles.backButton}>
                <AppButton
                    title="Quay lại danh sách"
                    variant="secondary"
                    onPress={() => router.replace('/')}
                />
            </View>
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
        paddingBottom: 40,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        gap: 20,
    },
    category: {
        color: '#2563EB',
        fontWeight: '700',
        fontSize: 13,
        marginBottom: 12,
    },
    image: {
        width: '100%',
        height: 250,
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        marginBottom: 20,
    },
    title: {
        fontSize: 25,
        fontWeight: '800',
        color: '#1E293B',
        marginBottom: 12,
    },
    description: {
        fontSize: 15,
        lineHeight: 24,
        color: '#64748B',
        marginBottom: 24,
    },
    infoCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    label: {
        fontSize: 14,
        color: '#64748B',
        marginBottom: 6,
    },
    value: {
        fontSize: 17,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 16,
    },
    price: {
        fontSize: 23,
        fontWeight: '800',
        color: '#2563EB',
        marginBottom: 16,
    },
    divider: {
        height: 1,
        backgroundColor: '#E2E8F0',
        marginBottom: 16,
    },
    status: {
        color: '#15803D',
        fontWeight: '700',
    },
    unavailable: {
        color: '#DC2626',
    },
    selectedQuantity: {
        color: '#2563EB',
        fontWeight: '700',
    },
    accessoryCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 12,
    },
    accessoryRow: {
        flexDirection: 'row',
        marginBottom: 8,
        gap: 8,
    },
    bullet: {
        color: '#2563EB',
        fontSize: 18,
    },
    accessoryText: {
        color: '#475569',
        fontSize: 14,
        flex: 1,
    },
    errorBox: {
        backgroundColor: '#FEF2F2',
        borderWidth: 1,
        borderColor: '#FECACA',
        borderRadius: 10,
        padding: 12,
        marginBottom: 16,
    },
    errorText: {
        color: '#B91C1C',
        fontSize: 14,
        lineHeight: 20,
    },
    backButton: {
        marginTop: 12,
    },
});
