
import type {
    Equipment,
    EquipmentFilter,
} from '@/types/equipment';

import { searchText } from '@/utils/search';

export function filterEquipments(
    equipments: Equipment[],
    keyword: string,
    filter: EquipmentFilter
): Equipment[] {
    return equipments.filter((item) => {
        const matchesKeyword =
            keyword.trim() === '' ||
            searchText(item.name, keyword) ||
            searchText(item.description, keyword);

        const matchesCategory =
            filter.category === 'all' ||
            item.category === filter.category;

        const matchesAvailability =
            !filter.availableOnly || item.stock > 0;

        return (
            matchesKeyword &&
            matchesCategory &&
            matchesAvailability
        );
    });
}
