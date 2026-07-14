import Ionicons from "@react-native-vector-icons/ionicons";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { theme } from "@/themes";

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  children?: React.ReactNode;
}

export default function FilterModal({
  visible,
  onClose,
  children,
}: FilterModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      statusBarTranslucent
      onRequestClose={onClose} // Android back button
    >
      <View style={styles.overlay}>
        {/* Backdrop press to close */}
        <Pressable style={styles.backdrop} onPress={onClose} />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <View style={styles.sheet}>
            {/* Header - stops scroll interference */}
            <View style={styles.header}>
              <Text style={styles.title}>Filters</Text>

              <Pressable onPress={onClose} hitSlop={12}>
                <Ionicons
                  name="close"
                  size={24}
                  color={theme.colors.text.primary}
                />
              </Pressable>
            </View>

            {/* Scrollable content with fixed height */}
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.contentContainer}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              bounces={true}
              overScrollMode="always"
            >
              {children}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "#00000066",
    justifyContent: "flex-end",
  },

  backdrop: {
    ...StyleSheet.absoluteFill, // covers entire screen behind sheet
  },

  keyboardView: {
    maxHeight: "85%",
  },

  sheet: {
    backgroundColor: theme.colors.surface.primary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: theme.spacing[5],
    paddingHorizontal: theme.spacing[5],
    paddingBottom: Platform.OS === "ios" ? 34 : 24, // safe area for home indicator
    maxHeight: "100%",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing[5],
  },

  title: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: 20,
    color: theme.colors.text.primary,
  },

  scroll: {
    // Remove flex:1 - let height be driven by parent constraint
  },

  contentContainer: {
    paddingBottom: theme.spacing[6],
    flexGrow: 1, // ensures scrollability even with short content
  },
});