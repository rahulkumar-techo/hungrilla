import React, { memo, useCallback } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { useDeviceType } from "@/hooks/useDeviceType";

export interface QuickFilter {
  id: string;
  label: string;
  icon?: any;
}

export const QUICK_FILTERS: QuickFilter[] = [
  { id: "top_rated", label: "🔥 Top Rated" },
  { id: "rating_4", label: "⭐ 4.0+" },
  { id: "rating_45", label: "⭐ 4.5+" },
  { id: "price_low", label: "₹ Low to High" },
  { id: "price_under_150", label: "Under ₹150" },
];

interface HomeFilterBarProps {
  isVegOnly: boolean;
  onToggleVeg: () => void;
  onOpenFilterModal: () => void;
  activeFilterCount?: number;
  selectedFilters: string[];
  onToggleFilter: (filterId: string) => void;
}

const FilterChip = memo(function FilterChip({
  id,
  label,
  isSelected,
  onPress,
}: {
  id: string;
  label: string;
  isSelected: boolean;
  onPress: (id: string) => void;
}) {
  const handlePress = useCallback(() => {
    onPress(id);
  }, [id, onPress]);

  return (
    <Pressable
      onPress={handlePress}
      style={[
        styles.chip,
        isSelected && styles.chipSelected,
      ]}
      hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
    >
      <Text
        style={[styles.chipText, isSelected && styles.chipTextSelected]}
        pointerEvents="none"
      >
        {label}
      </Text>
    </Pressable>
  );
});

function HomeFilterBar({
  isVegOnly,
  onToggleVeg,
  onOpenFilterModal,
  activeFilterCount = 0,
  selectedFilters,
  onToggleFilter,
}: HomeFilterBarProps) {
  const { isSmallMobile, isTablet, isDesktop } = useDeviceType();

  const scrollPadding = isSmallMobile
    ? theme.spacing[2]
    : isTablet || isDesktop
    ? theme.spacing[6]
    : theme.spacing[4];

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: scrollPadding },
        ]}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled={true}
      >
        {/* ─── Veg Mode Switch Pill ─── */}
        <Pressable
          onPress={onToggleVeg}
          style={[
            styles.vegPill,
            isVegOnly && styles.vegPillActive,
          ]}
          hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
        >
          <View
            style={[
              styles.vegIconBox,
              isVegOnly && styles.vegIconBoxActive,
            ]}
            pointerEvents="none"
          >
            <View
              style={[
                styles.vegDot,
                isVegOnly && styles.vegDotActive,
              ]}
              pointerEvents="none"
            />
          </View>

          <Text
            style={[
              styles.vegText,
              isVegOnly && styles.vegTextActive,
            ]}
            pointerEvents="none"
          >
            Veg Mode
          </Text>

          <View pointerEvents="none">
            <Switch
              value={isVegOnly}
              onValueChange={onToggleVeg}
              trackColor={{
                false: theme.colors.border.medium,
                true: theme.colors.success[500],
              }}
              thumbColor={theme.colors.white}
              style={styles.switch}
            />
          </View>
        </Pressable>

        {/* ─── All Filters Modal Button ─── */}
        <Pressable
          onPress={onOpenFilterModal}
          style={[
            styles.filterTrigger,
            activeFilterCount > 0 && styles.filterTriggerActive,
          ]}
          hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
        >
          <Ionicons
            name="options-outline"
            size={16}
            color={
              activeFilterCount > 0
                ? theme.colors.white
                : theme.colors.text.primary
            }
            pointerEvents="none"
          />
          <Text
            style={[
              styles.filterTriggerText,
              activeFilterCount > 0 && styles.filterTriggerTextActive,
            ]}
            pointerEvents="none"
          >
            Filters
          </Text>
          {activeFilterCount > 0 && (
            <View style={styles.badgeCount} pointerEvents="none">
              <Text style={styles.badgeCountText}>{activeFilterCount}</Text>
            </View>
          )}
        </Pressable>

        {/* ─── Quick Filter Pills ─── */}
        {QUICK_FILTERS.map((filter) => (
          <FilterChip
            key={filter.id}
            id={filter.id}
            label={filter.label}
            isSelected={selectedFilters.includes(filter.id)}
            onPress={onToggleFilter}
          />
        ))}
      </ScrollView>
    </View>
  );
}

export default memo(HomeFilterBar);

const styles = StyleSheet.create({
  container: {
    paddingVertical: theme.spacing[2],
    backgroundColor: theme.colors.background.primary,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing[4],
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[2],
  },
  vegPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 8,
    paddingRight: 4,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.primary,
    borderWidth: 1.5,
    borderColor: theme.colors.border.light,
    gap: 6,
    ...theme.shadow.sm,
  },
  vegPillActive: {
    borderColor: theme.colors.success[500],
    backgroundColor: "#F0FDF4",
  },
  vegIconBox: {
    width: 14,
    height: 14,
    borderWidth: 1.5,
    borderColor: theme.colors.text.tertiary,
    borderRadius: 3,
    justifyContent: "center",
    alignItems: "center",
  },
  vegIconBoxActive: {
    borderColor: theme.colors.success[500],
  },
  vegDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.text.tertiary,
  },
  vegDotActive: {
    backgroundColor: theme.colors.success[500],
  },
  vegText: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  vegTextActive: {
    color: theme.colors.success[600] ?? "#15803D",
    fontFamily: theme.typography.family.bold,
  },
  switch: {
    transform: [{ scaleX: 0.7 }, { scaleY: 0.7 }],
    marginRight: -4,
  },
  filterTrigger: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.primary,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    gap: 5,
    ...theme.shadow.sm,
  },
  filterTriggerActive: {
    backgroundColor: theme.colors.primary[500],
    borderColor: theme.colors.primary[500],
  },
  filterTriggerText: {
    fontFamily: theme.typography.family.medium,
    fontSize: 12,
    color: theme.colors.text.primary,
  },
  filterTriggerTextActive: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.bold,
  },
  badgeCount: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: theme.colors.white,
    justifyContent: "center",
    alignItems: "center",
  },
  badgeCountText: {
    fontSize: 9,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.primary[500],
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.primary,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
  },
  chipSelected: {
    borderColor: theme.colors.primary[500],
    backgroundColor: theme.colors.primary[50],
  },
  chipText: {
    fontFamily: theme.typography.family.medium,
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  chipTextSelected: {
    fontFamily: theme.typography.family.bold,
    color: theme.colors.primary[500],
  },
});
