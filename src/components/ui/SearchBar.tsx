import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { theme } from "@/themes";

type SearchBarProps = {
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  onFilterPress?: () => void;
  onVoicePress?: () => void;
  onPress?: () => void;
  filterModal?: React.ReactNode;

};

export default function SearchBar({
  value,
  onChangeText,
  placeholder = "Search food, restaurants...",
  onFilterPress,
  onVoicePress,
  onPress,
  filterModal
}: SearchBarProps) {
  const SearchInput = (
    <View style={styles.search}>
      <Ionicons
        name="search-outline"
        size={20}
        color={theme.colors.text.tertiary}
      />

      <TextInput
        value={value ?? ""}
        onChangeText={onChangeText ?? (() => { })}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.text.tertiary}
        style={styles.input}
        returnKeyType="search"
        editable={!!onChangeText}
      />

      {onVoicePress && (
        <Pressable onPress={onVoicePress} hitSlop={8}>
          <Ionicons
            name="mic-outline"
            size={20}
            color={theme.colors.primary[500]}
          />
        </Pressable>
      )}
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

      <Pressable
        style={styles.filter}
        onPress={onFilterPress}
      >
        <Ionicons
          name="options-outline"
          size={22}
          color={theme.colors.white}
        />
      </Pressable>
      {filterModal}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[3],
    marginVertical: theme.spacing[4],
  },

  search: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    height: 56,
    paddingHorizontal: theme.spacing[4],
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
  },

  input: {
    flex: 1,
    marginHorizontal: theme.spacing[2],
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
    paddingVertical: 0,
  },

  filter: {
    width: 56,
    height: 56,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[500],
    alignItems: "center",
    justifyContent: "center",
    ...theme.shadow.md,
  },

  searchWrapper: {
    flex: 1,
  },
});