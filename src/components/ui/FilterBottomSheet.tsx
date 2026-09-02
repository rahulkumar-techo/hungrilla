import React, { forwardRef, useCallback, useMemo } from "react";
import { StyleSheet, Text, View, Pressable } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { Button } from "@/components/buttons/Button";
import Chip from "@/components/ui/Chip";
import { FILTERS } from "../../../dummy/filters";
import { theme } from "@/themes";

export interface FilterBottomSheetProps {
  selectedFilters: string[];
  onToggleFilter: (filter: string) => void;
  onResetFilters: () => void;
  onApplyFilters?: () => void;
  onClose?: () => void;
}

const FilterBottomSheet = forwardRef<BottomSheetModal, FilterBottomSheetProps>(
  function FilterBottomSheet(
    {
      selectedFilters,
      onToggleFilter,
      onResetFilters,
      onApplyFilters,
      onClose,
    },
    ref
  ) {
    const snapPoints = useMemo(() => ["75%", "90%"], []);

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          pressBehavior="close"
        />
      ),
      []
    );

    const handleClose = useCallback(() => {
      if (ref && "current" in ref && ref.current) {
        ref.current.dismiss();
      }
      onClose?.();
    }, [ref, onClose]);

    const handleApply = useCallback(() => {
      if (ref && "current" in ref && ref.current) {
        ref.current.dismiss();
      }
      onApplyFilters?.();
    }, [ref, onApplyFilters]);

    return (
      <BottomSheetModal
        ref={ref}
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        enablePanDownToClose
        handleIndicatorStyle={styles.indicator}
        backgroundStyle={styles.sheetBackground}
        onDismiss={onClose}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Filters</Text>
          <Pressable
            onPress={handleClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={styles.closeBtn}
          >
            <Ionicons
              name="close"
              size={22}
              color={theme.colors.text.primary}
            />
          </Pressable>
        </View>

        <BottomSheetScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {FILTERS.map((section) => (
            <View key={section.title} style={styles.section}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <View style={styles.chips}>
                {section.items.map((item) => (
                  <Chip
                    key={item}
                    label={item}
                    selected={selectedFilters.includes(item)}
                    onPress={() => onToggleFilter(item)}
                  />
                ))}
              </View>
            </View>
          ))}
        </BottomSheetScrollView>

        {/* Bottom Actions */}
        <View style={styles.footer}>
          <Button
            title="Reset"
            variant="outline"
            onPress={onResetFilters}
            style={styles.actionBtn}
          />
          <Button
            title="Apply"
            onPress={handleApply}
            style={styles.actionBtn}
          />
        </View>
      </BottomSheetModal>
    );
  }
);

export default React.memo(FilterBottomSheet);

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: theme.colors.surface.primary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  indicator: {
    backgroundColor: theme.colors.border.medium,
    width: 44,
    height: 4,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: theme.spacing[5],
    paddingTop: theme.spacing[2],
    paddingBottom: theme.spacing[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border.light,
  },
  title: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: 19,
    color: theme.colors.text.primary,
  },
  closeBtn: {
    padding: 4,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing[5],
    paddingTop: theme.spacing[4],
    paddingBottom: theme.spacing[8],
  },
  section: {
    marginBottom: theme.spacing[5],
  },
  sectionTitle: {
    marginBottom: theme.spacing[3],
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing[2],
  },
  footer: {
    flexDirection: "row",
    gap: theme.spacing[3],
    paddingHorizontal: theme.spacing[5],
    paddingVertical: theme.spacing[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.border.light,
    backgroundColor: theme.colors.surface.primary,
  },
  actionBtn: {
    flex: 1,
  },
});
