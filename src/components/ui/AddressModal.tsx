import Ionicons from "@react-native-vector-icons/ionicons";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { theme } from "@/themes";

interface AddressModalProps {
  visible: boolean;
  hasSavedAddresses?: boolean;
  onClose: () => void;
  onAddAddress: () => void;
  onChooseAddress?: () => void;
}

export default function AddressModal({
  visible,
  hasSavedAddresses = false,
  onClose,
  onAddAddress,
  onChooseAddress,
}: AddressModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Ionicons
              name="close"
              size={22}
              color={theme.colors.text.secondary}
            />
          </Pressable>

          <View style={styles.iconContainer}>
            <Ionicons
              name="location"
              size={48}
              color={theme.colors.primary[500]}
            />
          </View>

          <Text style={styles.title}>Delivery Address Required</Text>

          <Text style={styles.description}>
            Add a delivery address before placing your order.
          </Text>

          <Pressable
            onPress={onAddAddress}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryText}>
              Add New Address
            </Text>
          </Pressable>

          {hasSavedAddresses && (
            <Pressable
              onPress={onChooseAddress}
              style={styles.secondaryButton}
            >
              <Text style={styles.secondaryText}>
                Choose Saved Address
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: theme.colors.overlay.dark,
    justifyContent: "center",
    padding: theme.spacing[5],
  },

  card: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.xl,
    padding: theme.spacing[6],
    alignItems: "center",
    ...theme.shadow.lg,
  },

  closeButton: {
    position: "absolute",
    top: theme.spacing[3],
    right: theme.spacing[3],
    padding: theme.spacing[1],
  },

  iconContainer: {
    width: 84,
    height: 84,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[50],
    justifyContent: "center",
    alignItems: "center",
    marginBottom: theme.spacing[5],
  },

  title: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.xl,
    color: theme.colors.text.primary,
    textAlign: "center",
  },

  description: {
    marginTop: theme.spacing[2],
    marginBottom: theme.spacing[6],
    textAlign: "center",
    color: theme.colors.text.secondary,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.base,
    lineHeight: theme.typography.lineHeight.base,
  },

  primaryButton: {
    width: "100%",
    height: theme.button.height.lg,
    borderRadius: theme.button.radius,
    backgroundColor: theme.colors.primary[500],
    justifyContent: "center",
    alignItems: "center",
  },

  primaryText: {
    color: theme.colors.text.inverse,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.base,
  },

  secondaryButton: {
    width: "100%",
    height: theme.button.height.lg,
    borderRadius: theme.button.radius,
    borderWidth: 1,
    borderColor: theme.colors.border.medium,
    justifyContent: "center",
    alignItems: "center",
    marginTop: theme.spacing[3],
  },

  secondaryText: {
    color: theme.colors.text.primary,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.base,
  },
});