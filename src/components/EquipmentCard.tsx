
import {
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import type { Equipment } from '@/types/equipment';

interface EquipmentCardProps {
    equipment: Equipment;
    onPress?: () => void;
    selectedQuantity?: number;
}

export function EquipmentCard({
    equipment,
    onPress,
    selectedQuantity = 0,
}: EquipmentCardProps) {
    const isAvailable = equipment.stock > 0;

    return (
        <View style={styles.card}>
            {equipment.image ? (
                <Image
                    source={equipment.image}
                    style={styles.image}
                    resizeMode="cover"
                />
            ) : (
                <View style={styles.imagePlaceholder}>
                    <Text style={styles.placeholderText}>
                        Chưa có hình ảnh
                    </Text>
                </View>
            )}

            <View style={styles.content}>
                <Text style={styles.name}>
                    {equipment.name}
                </Text>

                <Text
                    style={styles.description}
                    numberOfLines={2}
                >
                    {equipment.description}
                </Text>

                <View style={styles.footer}>
                    <Text style={styles.deposit}>
                        Cọc: {equipment.deposit.toLocaleString('vi-VN')}đ
                    </Text>

                    <Text
                        style={[
                            styles.stock,
                            !isAvailable && styles.unavailable,
                        ]}
                    >
                        {isAvailable
                            ? `Còn ${equipment.stock} thiết bị`
                            : 'Hết hàng'}
                    </Text>
                </View>

                {selectedQuantity > 0 && (
                    <View style={styles.selectedBadge}>
                        <Text style={styles.selectedText}>
                            Đã chọn: {selectedQuantity}
                        </Text>
                    </View>
                )}

                {onPress && (
                    <Pressable
                        onPress={onPress}
                        style={({ pressed }) => [
                            styles.actionButton,
                            pressed && styles.pressed,
                        ]}
                    >
                        <Text style={styles.action}>
                            Xem chi tiết →
                        </Text>
                    </Pressable>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: 140,
        backgroundColor: '#F1F5F9',
    },
    imagePlaceholder: {
        width: '100%',
        height: 140,
        backgroundColor: '#E2E8F0',
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeholderText: {
        color: '#64748B',
        fontSize: 13,
    },
    content: {
        padding: 14,
    },
    name: {
        fontSize: 17,
        fontWeight: '700',
        color: '#172554',
        marginBottom: 8,
    },
    description: {
        fontSize: 14,
        color: '#64748B',
        lineHeight: 21,
    },
    footer: {
        marginTop: 14,
        gap: 8,
    },
    deposit: {
        fontWeight: '600',
        color: '#334155',
    },
    stock: {
        color: '#15803D',
        fontWeight: '600',
    },
    unavailable: {
        color: '#DC2626',
    },
    selectedBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#DBEAFE',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        marginTop: 10,
    },
    selectedText: {
        color: '#1D4ED8',
        fontSize: 13,
        fontWeight: '700',
    },
    actionButton: {
        marginTop: 8,
        paddingVertical: 10,
        alignSelf: 'flex-start',
    },
    action: {
        color: '#2563EB',
        fontWeight: '700',
        fontSize: 15,
    },
    pressed: {
        opacity: 0.5,
    },
});
