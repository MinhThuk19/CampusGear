
import { StyleSheet, Text, View } from 'react-native';

interface EmptyStateProps {
    title?: string;
    message?: string;
}

export function EmptyState({
    title = 'Không tìm thấy thiết bị',
    message = 'Bà thử thay đổi từ khóa hoặc bộ lọc nhé!',
}: EmptyStateProps) {
    return (
        <View style={styles.container}>
            <Text style={styles.icon}>🔍</Text>

            <Text style={styles.title}>
                {title}
            </Text>

            <Text style={styles.message}>
                {message}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 48,
        paddingHorizontal: 20,
    },
    icon: {
        fontSize: 40,
        marginBottom: 16,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 8,
    },
    message: {
        fontSize: 14,
        color: '#64748B',
        textAlign: 'center',
        lineHeight: 21,
    },
});
