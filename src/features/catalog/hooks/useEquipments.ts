
import { useEffect, useMemo, useState } from 'react';

import type {
    Equipment,
    EquipmentFilter,
} from '@/types/equipment';

import { getEquipments } from '../services/equipmentService';
import { filterEquipments } from '../services/filterEquipments';

export function useEquipments() {
    const [equipments, setEquipments] = useState<Equipment[]>([]);
    const [keyword, setKeyword] = useState('');
    const [filter, setFilter] = useState<EquipmentFilter>({
        category: 'all',
        availableOnly: false,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let isMounted = true;

        async function loadEquipments() {
            try {
                setLoading(true);
                setError(null);

                const data = await getEquipments();

                if (isMounted) {
                    setEquipments(data);
                }
            } catch {
                if (isMounted) {
                    setError('Không thể tải danh sách thiết bị.');
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadEquipments();

        return () => {
            isMounted = false;
        };
    }, [reloadKey]);

    function retry() {
        setReloadKey((current) => current + 1);
    }

    const filteredEquipments = useMemo(() => {
        return filterEquipments(equipments, keyword, filter);
    }, [equipments, keyword, filter]);

    return {
        equipments,
        filteredEquipments,
        keyword,
        setKeyword,
        filter,
        setFilter,
        loading,
        error,
        retry,
    };
}
