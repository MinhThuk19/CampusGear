
import { useRouter } from 'expo-router';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { CategoryFilter } from '@/components/CategoryFilter';
import { EmptyState } from '@/components/EmptyState';
import { EquipmentCard } from '@/components/EquipmentCard';
import { LoadingState } from '@/components/LoadingState';
import { SearchBar } from '@/components/SearchBar';

import { useBorrowContext } from '@/features/borrow/BorrowContext';
import { useEquipments } from '@/features/catalog/hooks/useEquipments';
import type { EquipmentCategory } from '@/types/equipment';

export default function HomeScreen() {
  const router = useRouter();

  const {
    filteredEquipments,
    keyword,
    setKeyword,
    filter,
    setFilter,
    loading,
    error,
    retry,
  } = useEquipments();

  const { items } = useBorrowContext();

  // Tổng số lượng thiết bị đã chọn
  const totalQuantity = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Tổng tiền đặt cọc
  const totalDeposit = items.reduce(
    (total, item) =>
      total + item.equipment.deposit * item.quantity,
    0
  );

  // Lấy số lượng đã chọn của từng thiết bị
  function getSelectedQuantity(equipmentId: string) {
    const selectedItem = items.find(
      (item) => item.equipment.id === equipmentId
    );

    return selectedItem?.quantity ?? 0;
  }

  // Bật/tắt bộ lọc thiết bị còn hàng
  function toggleAvailableOnly() {
    setFilter({
      ...filter,
      availableOnly: !filter.availableOnly,
    });
  }

  // Phần đầu danh sách
  const listHeader = (
    <View style={styles.header}>
      <Text style={styles.brand}>CampusGear</Text>

      <Text style={styles.heading}>
        Thiết bị học tập
      </Text>

      <Text style={styles.subtitle}>
        Tìm và chọn thiết bị bạn cần mượn
      </Text>

      <SearchBar
        value={keyword}
        onChangeText={setKeyword}
      />

      <CategoryFilter
        selected={filter.category}
        onSelect={(category: EquipmentCategory | 'all') =>
          setFilter({ ...filter, category })
        }
      />

      <Pressable
        style={styles.filterRow}
        onPress={toggleAvailableOnly}
      >
        <View
          style={[
            styles.checkbox,
            filter.availableOnly && styles.checkboxActive,
          ]}
        >
          {filter.availableOnly && (
            <Text style={styles.checkmark}>✓</Text>
          )}
        </View>

        <Text style={styles.filterText}>
          Chỉ hiển thị thiết bị còn hàng
        </Text>
      </Pressable>

      <Text style={styles.resultCount}>
        Tìm thấy {filteredEquipments.length} thiết bị
      </Text>
    </View>
  );

  // Trạng thái đang tải
  if (loading) {
    return (
      <View style={styles.container}>
        {listHeader}
        <LoadingState />
      </View>
    );
  }

  // Trạng thái lỗi và nút thử lại
  if (error) {
    return (
      <View style={styles.container}>
        {listHeader}

        <EmptyState
          title="Không thể tải dữ liệu"
          message={error}
        />

        <View style={styles.retryButton}>
          <Pressable
            onPress={retry}
            style={({ pressed }) => [
              styles.retryPressable,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.retryText}>
              Thử lại
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // Giao diện chính
  return (
    <View style={styles.page}>
      <FlatList
        style={styles.container}
        contentContainerStyle={styles.content}
        data={filteredEquipments}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          <EmptyState
            title="Không tìm thấy thiết bị"
            message="Thử thay đổi từ khóa hoặc bộ lọc nhé."
          />
        }
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <EquipmentCard
              equipment={item}
              selectedQuantity={getSelectedQuantity(item.id)}
              onPress={() =>
                router.push({
                  pathname: '/equipment',
                  params: { id: item.id },
                })
              }
            />
          </View>
        )}
      />

      {/* Thanh tổng kết phiếu mượn */}
      {totalQuantity > 0 && (
        <View style={styles.summaryBar}>
          <View style={styles.summaryInfo}>
            <Text style={styles.summaryQuantity}>
              {totalQuantity} thiết bị đã chọn
            </Text>

            <Text style={styles.summaryDeposit}>
              Đặt cọc: {totalDeposit.toLocaleString('vi-VN')} đ
            </Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.summaryButton,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push('/slip')}
          >
            <Text style={styles.summaryButtonText}>
              Xem phiếu mượn
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  content: {
    padding: 16,
    paddingBottom: 32,
  },

  header: {
    marginBottom: 20,
  },

  brand: {
    color: '#2563EB',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
  },

  heading: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
  },

  subtitle: {
    color: '#64748B',
    fontSize: 14,
    marginTop: 6,
    marginBottom: 18,
  },

  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    gap: 10,
  },

  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkboxActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },

  checkmark: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },

  filterText: {
    color: '#334155',
    fontSize: 14,
  },

  resultCount: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 16,
    fontWeight: '600',
  },

  columnWrapper: {
    gap: 12,
    marginBottom: 12,
  },

  cardWrapper: {
    flex: 1,
    maxWidth: '50%',
  },

  retryButton: {
    alignItems: 'center',
    marginTop: 16,
  },

  retryPressable: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 10,
  },

  retryText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  summaryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    gap: 12,
  },

  summaryInfo: {
    flex: 1,
  },

  summaryQuantity: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },

  summaryDeposit: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },

  summaryButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
  },

  summaryButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  pressed: {
    opacity: 0.6,
  },
});
