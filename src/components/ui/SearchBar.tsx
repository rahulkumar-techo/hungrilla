import React, { memo } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { theme } from "@/themes";
import { useDeviceType } from "@/hooks/useDeviceType";

type SearchBarProps = {
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  onFilterPress?: () => void;
  onVoicePress?: () => void;
  onPress?: () => void;
  filterModal?: React.ReactNode;
  showFilterButton?: boolean;
};

function SearchBar({
  value,
  onChangeText,
  placeholder = "Search food, restaurants...",
  onFilterPress,
  onVoicePress,
  onPress,
  filterModal,
  showFilterButton = false,
}: SearchBarProps) {
  const { isSmallMobile } = useDeviceType();

  const SearchInput = (
    <View style={[styles.search, isSmallMobile && styles.searchSmall]}>
      <Ionicons
        name="search-outline"
        size={isSmallMobile ? 18 : 20}
        color={theme.colors.text.tertiary}
      />

      <TextInput
        value={value ?? ""}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.text.tertiary}
        style={[styles.input, isSmallMobile && styles.inputSmall]}
        returnKeyType="search"
        editable={!onPress && !!onChangeText}
        pointerEvents={onPress ? "none" : "auto"}
      />

      {value && onChangeText ? (
        <Pressable onPress={() => onChangeText("")} hitSlop={8}>
          <Ionicons
            name="close-circle"
            size={18}
            color={theme.colors.text.tertiary}
          />
        </Pressable>
      ) : onVoicePress ? (
        <Pressable onPress={onVoicePress} hitSlop={8}>
          <Ionicons
            name="mic-outline"
            size={20}
            color={theme.colors.primary[500]}
          />
        </Pressable>
      ) : null}
    </View>
  );

  return (
    <View style={styles.container}>
      {onPress ? (
        <Pressable onPress={onPress} style={styles.searchWrapper}>
          {SearchInput}
        </Pressable>
      ) : (
        SearchInput
      )}

      {showFilterButton && onFilterPress && (
        <Pressable
          style={[styles.filter, isSmallMobile && styles.filterSmall]}
          onPress={onFilterPress}
        >
          <Ionicons
            name="options-outline"
            size={isSmallMobile ? 18 : 22}
            color={theme.colors.white}
          />
        </Pressable>
      )}
      {filterModal}
    </View>
  );
}

export default memo(SearchBar);

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[3],
    marginVertical: theme.spacing[2],
    paddingHorizontal: theme.spacing[4],
  },

  search: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    height: 50,
    paddingHorizontal: theme.spacing[4],
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
  },

  searchSmall: {
    height: 44,
    paddingHorizontal: theme.spacing[3],
  },

  input: {
    flex: 1,
    marginHorizontal: theme.spacing[2],
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
    paddingVertical: 0,
  },

  inputSmall: {
    fontSize: 14,
  },

  filter: {
    width: 50,
    height: 50,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[500],
    alignItems: "center",
    justifyContent: "center",
    ...theme.shadow.md,
  },

  filterSmall: {
    width: 44,
    height: 44,
  },

  searchWrapper: {
    flex: 1,
  },
});