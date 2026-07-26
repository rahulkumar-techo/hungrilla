import React from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

import { theme } from "@/themes";
import { useCart } from "@/store/cart.store";

export default function ReplaceCartModal() {
  const visible = useCart((s) => s.showReplaceModal);
  const data = useCart((s) => s.replaceModalData);
  const pendingItem = useCart((s) => s.pendingReplaceItem);
  const replaceWithNewRestaurant = useCart((s) => s.replaceWithNewRestaurant);
  const setShowReplaceModal = useCart((s) => s.setShowReplaceModal);
  const setReplaceModalData = useCart((s) => s.setReplaceModalData);
  const setPendingReplaceItem = useCart((s) => s.setPendingReplaceItem);
  const setLastAddedItem = useCart((s) => s.setLastAddedItem);
  const clearLastAddedItem = useCart((s) => s.clearLastAddedItem);
  const clearCart = useCart((s) => s.clearCart);

  const handleClose = () => {
    setShowReplaceModal(false);
    setReplaceModalData(null);
    setPendingReplaceItem(null);
  };

  const handleReplace = () => {
    if (!pendingItem) return;
    clearLastAddedItem();
    clearCart();
    replaceWithNewRestaurant(pendingItem);
    setLastAddedItem({ ...pendingItem, quantity: 1 });
    setShowReplaceModal(false);
    setReplaceModalData(null);
    setPendingReplaceItem(null);
  };

  if (!visible || !data) return null;

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Pressable style={styles.close} onPress={handleClose}>
            <Ionicons name="close" size={22} color={theme.colors.text.secondary} />
          </Pressable>

          <Text style={styles.title}>Replace cart item?</Text>

          <Text style={styles.description}>
            Your cart contains dishes from{" "}
            <Text style={styles.bold}>{data.currentRestaurant}</Text>.{"\n"}
            Do you want to discard the selection and add dishes from{" "}
            <Text style={styles.bold}>{data.newRestaurant}</Text>?
          </Text>

          <View style={styles.buttonRow}>
            <Pressable
              style={[styles.button, styles.cancelButton]}
              onPress={handleClose}
            >
              <Text style={styles.cancelText}>No</Text>
            </Pressable>

            <Pressable
              style={[styles.button, styles.replaceButton]}
              onPress={handleReplace}
            >
              <Text style={styles.replaceText}>Replace</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay.dark,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },

  card: {
    width: "100%",
    backgroundColor: theme.colors.surface.elevated,
    borderRadius: theme.radius.xl,
    padding: 24,
  },

  close: {
    position: "absolute",
    right: 18,
    top: 18,
    zIndex: 10,
  },

  title: {
    fontSize: theme.typography.size["3xl"],
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginBottom: 12,
    marginTop: 6,
  },

  description: {
    fontSize: theme.typography.size.base,
    lineHeight: theme.typography.lineHeight.lg,
    color: theme.colors.text.secondary,
    marginBottom: 28,
  },

  bold: {
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  button: {
    flex: 1,
    height: 54,
    borderRadius: theme.radius.md,
    justifyContent: "center",
    alignItems: "center",
  },

  cancelButton: {
    backgroundColor: theme.colors.primary[100],
    marginRight: 10,
  },

  replaceButton: {
    backgroundColor: theme.colors.primary[500],
    marginLeft: 10,
  },

  cancelText: {
    color: theme.colors.primary[500],
    fontSize: theme.typography.size.lg,
    fontFamily: theme.typography.family.bold,
  },

  replaceText: {
    color: theme.colors.white,
    fontSize: theme.typography.size.lg,
    fontFamily: theme.typography.family.bold,
  },
});
