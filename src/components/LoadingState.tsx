
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    View,
} from 'react-native';

interface LoadingStateProps {
    message?: string;
}

export function LoadingState({
    message = 'Đang tải danh sách thiết bị...',
}: LoadingStateProps) {
    return (
        <View style={styles.container}>
            <ActivityIndicator size="large" color="#2563EB" />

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
        gap: 12,
    },
    message: {
        fontSize: 14,
        color: '#64748B',
    },
});
