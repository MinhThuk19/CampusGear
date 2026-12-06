
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { CATEGORY_OPTIONS } from '@/constants/categories';
import type { EquipmentCategory } from '@/types/equipment';

interface CategoryFilterProps {
    selected: EquipmentCategory | 'all';
    onSelect: (category: EquipmentCategory | 'all') => void;
}

export function CategoryFilter({
    selected,
    onSelect,
}: CategoryFilterProps) {
    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.container}
        >
            {CATEGORY_OPTIONS.map((category) => {
                const isSelected = selected === category.value;

                return (
                    <Pressable
                        key={category.value}
                        onPress={() => onSelect(category.value)}
                        style={[
                            styles.chip,
                            isSelected && styles.selectedChip,
                        ]}
                    >
                        <Text
                            style={[
                                styles.label,
                                isSelected && styles.selectedLabel,
                            ]}
                        >
                            {category.label}
                        </Text>
                    </Pressable>
                );
            })}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 8,
        paddingBottom: 16,
    },
    chip: {
        paddingVertical: 9,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: '#F1F5F9',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    selectedChip: {
        backgroundColor: '#2563EB',
        borderColor: '#2563EB',
    },
    label: {
        color: '#475569',
        fontSize: 14,
        fontWeight: '500',
    },
    selectedLabel: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
});
