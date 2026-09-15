import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/features/profile/components/ScreenHeader";
import { PaymentOptionRow } from "../components/payment-settings/PaymentOptionRow";
import { usePaymentMethodsQuery } from "../hooks/usePaymentMethodsQuery";
import { theme } from "@/themes";

interface SavedUpiId {
  id: string;
  vpa: string;
  isDefault?: boolean;
}

const SAVED_UPIS_STORAGE_KEY = "@hungrilla_saved_upis";

export default function SavedPaymentMethodsScreen() {
  const router = useRouter();
  const [savedUpis, setSavedUpis] = useState<SavedUpiId[]>([]);
  const [upiModalVisible, setUpiModalVisible] = useState(false);
  const [newVpaInput, setNewVpaInput] = useState("");
  const [inputError, setInputError] = useState("");

  // Live payment methods from backend
  const { data: paymentMethodsData, isLoading: isLoadingMethods } = usePaymentMethodsQuery();

  // Load saved UPIs from persistent AsyncStorage
  useEffect(() => {
    const loadSavedUpis = async () => {
      try {
        const stored = await AsyncStorage.getItem(SAVED_UPIS_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setSavedUpis(parsed);
          }
        }
      } catch (err) {
        console.warn("Failed to load saved UPIs from storage", err);
      }
    };
    loadSavedUpis();
  }, []);

  const persistUpis = async (upis: SavedUpiId[]) => {
    setSavedUpis(upis);
    try {
      await AsyncStorage.setItem(SAVED_UPIS_STORAGE_KEY, JSON.stringify(upis));
    } catch (err) {
      console.warn("Failed to save UPIs to storage", err);
    }
  };

  const handleAddCard = useCallback(() => {
    router.push("/payment/add-card" as any);
  }, [router]);

  const handleSaveUpiId = () => {
    const trimmed = newVpaInput.trim().toLowerCase();
    if (!trimmed || !trimmed.includes("@")) {
      setInputError("Please enter a valid UPI ID (e.g. yourname@upi)");
      return;
    }
    if (savedUpis.some((u) => u.vpa === trimmed)) {
      setInputError("This UPI ID is already saved.");
      return;
    }

    const updated = [
      ...savedUpis,
      { id: `upi-${Date.now()}`, vpa: trimmed, isDefault: savedUpis.length === 0 },
    ];
    persistUpis(updated);
    setNewVpaInput("");
    setInputError("");
    setUpiModalVisible(false);
    Alert.alert("Success", "UPI ID saved successfully!");
  };

  const handleDeleteUpi = (id: string, vpa: string) => {
    Alert.alert("Remove UPI ID", `Are you sure you want to remove ${vpa}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          const updated = savedUpis.filter((u) => u.id !== id);
          if (updated.length > 0 && !updated.some((u) => u.isDefault)) {
            updated[0].isDefault = true;
          }
          persistUpis(updated);
        },
      },
    ]);
  };

  const handleSetDefaultUpi = (id: string) => {
    const updated = savedUpis.map((u) => ({
      ...u,
      isDefault: u.id === id,
    }));
    persistUpis(updated);
  };

  // Find backend options for Card, Netbanking, UPI
  const cardOption = paymentMethodsData?.methods?.find((m) => m.type === "card");
  const netbankingOption = paymentMethodsData?.methods?.find((m) => m.type === "netbanking");
  const upiOption = paymentMethodsData?.methods?.find((m) => m.type === "upi");

  const netbankingSubtitle = netbankingOption?.supportedBanks?.length
    ? netbankingOption.supportedBanks.slice(0, 4).join(", ") + " & more"
    : "HDFC, ICICI, SBI, Axis, Kotak & more";

  const cardSubtitle = cardOption?.offers?.[0]?.discountText
    ? cardOption.offers[0].discountText
    : "Save Visa, Mastercard, RuPay & more";

  const handleAddNetbanking = useCallback(() => {
    const banks = netbankingOption?.supportedBanks?.join(", ") || "HDFC, ICICI, SBI, Axis, Kotak";
    Alert.alert(
      "Supported Banks",
      `Available netbanking options:\n${banks}`,
      [{ text: "OK" }]
    );
  }, [netbankingOption]);

  return (
    <Screen safeArea={["top", "bottom"]}>
      <ScreenHeader title="Payment Settings" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isLoadingMethods && (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={theme.colors.primary[500]} />
            <Text style={styles.loadingText}>Loading payment channels...</Text>
          </View>
        )}

        {/* 1. CARDS Section */}
        <Text style={styles.sectionHeaderTitle}>CARDS</Text>
        <View style={styles.cardGroup}>
          <PaymentOptionRow
            title="Add credit or debit cards"
            subtitle={cardSubtitle}
            iconType="card"
            hasAddPlus
            onPress={handleAddCard}
            isLast
          />
        </View>

        {/* 2. UPI Section */}
        <Text style={styles.sectionHeaderTitle}>UPI</Text>
        <View style={styles.cardGroup}>
          <PaymentOptionRow
            title="Add new UPI ID"
            subtitle={upiOption?.subtitle || "Pay directly from your bank via UPI"}
            iconType="upi"
            hasAddPlus
            onPress={() => {
              setNewVpaInput("");
              setInputError("");
              setUpiModalVisible(true);
            }}
            isLast={savedUpis.length === 0}
          />

          {savedUpis.map((upi, index) => {
            const isLast = index === savedUpis.length - 1;
            return (
              <View key={upi.id} style={[styles.savedUpiRow, !isLast && styles.savedUpiBorder]}>
                <View style={styles.savedUpiLeft}>
                  <View style={styles.upiIconBox}>
                    <Ionicons name="checkmark-circle" size={20} color={theme.colors.success[500]} />
                  </View>
                  <View style={styles.savedUpiTextWrap}>
                    <Text style={styles.savedUpiVpa}>{upi.vpa}</Text>
                    {upi.isDefault ? (
                      <View style={styles.defaultBadge}>
                        <Text style={styles.defaultBadgeText}>DEFAULT</Text>
                      </View>
                    ) : (
                      <Pressable onPress={() => handleSetDefaultUpi(upi.id)} hitSlop={6}>
                        <Text style={styles.setDefaultText}>Set as default</Text>
                      </Pressable>
                    )}
                  </View>
                </View>

                <Pressable
                  style={styles.deleteUpiBtn}
                  onPress={() => handleDeleteUpi(upi.id, upi.vpa)}
                  hitSlop={8}
                >
                  <Ionicons name="trash-outline" size={18} color={theme.colors.danger[500]} />
                </Pressable>
              </View>
            );
          })}
        </View>

        {/* 3. NETBANKING Section */}
        <Text style={styles.sectionHeaderTitle}>NETBANKING</Text>
        <View style={styles.cardGroup}>
          <PaymentOptionRow
            title="Netbanking"
            subtitle={netbankingSubtitle}
            iconType="netbanking"
            hasAddPlus
            onPress={handleAddNetbanking}
            isLast
          />
        </View>
      </ScrollView>

      {/* Add UPI ID Modal */}
      <Modal
        visible={upiModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setUpiModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add UPI ID</Text>
              <Pressable onPress={() => setUpiModalVisible(false)} hitSlop={8}>
                <Ionicons name="close" size={22} color={theme.colors.text.secondary} />
              </Pressable>
            </View>

            <Text style={styles.modalSubtitle}>
              Enter your Virtual Payment Address (e.g. mobile@paytm or username@okhdfcbank)
            </Text>

            <TextInput
              style={[styles.upiInput, Boolean(inputError) && styles.upiInputError]}
              placeholder="e.g. yourname@upi"
              placeholderTextColor={theme.colors.text.tertiary}
              value={newVpaInput}
              onChangeText={(text) => {
                setNewVpaInput(text);
                if (inputError) setInputError("");
              }}
              autoCapitalize="none"
              autoCorrect={false}
            />

            {Boolean(inputError) && <Text style={styles.errorText}>{inputError}</Text>}

            <View style={styles.modalActions}>
              <Pressable
                style={styles.modalCancelBtn}
                onPress={() => setUpiModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>

              <Pressable style={styles.modalSaveBtn} onPress={handleSaveUpiId}>
                <Text style={styles.modalSaveText}>Save UPI ID</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing[4],
    paddingTop: theme.spacing[2],
    paddingBottom: theme.spacing[10],
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
  },
  loadingText: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
  sectionHeaderTitle: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.tertiary,
    letterSpacing: 1.2,
    marginTop: theme.spacing[4],
    marginBottom: theme.spacing[2],
    marginLeft: 2,
  },
  cardGroup: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },
  savedUpiRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: theme.colors.surface.primary,
  },
  savedUpiBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border.light,
  },
  savedUpiLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  upiIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: theme.colors.success[50],
    justifyContent: "center",
    alignItems: "center",
  },
  savedUpiTextWrap: {
    flex: 1,
  },
  savedUpiVpa: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  defaultBadge: {
    alignSelf: "flex-start",
    backgroundColor: theme.colors.success[50],
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 4,
    marginTop: 2,
  },
  defaultBadgeText: {
    fontSize: 9,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.success[600],
  },
  setDefaultText: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.primary[500],
    marginTop: 2,
  },
  deleteUpiBtn: {
    padding: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalCard: {
    width: "100%",
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.xl,
    padding: theme.spacing[5],
    gap: theme.spacing[3],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: theme.typography.size.base,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  modalSubtitle: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    lineHeight: 18,
  },
  upiInput: {
    borderWidth: 1,
    borderColor: theme.colors.border.medium,
    borderRadius: theme.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.primary,
    backgroundColor: theme.colors.background.primary,
  },
  upiInputError: {
    borderColor: theme.colors.danger[500],
  },
  errorText: {
    fontSize: 11,
    color: theme.colors.danger[500],
    fontFamily: theme.typography.family.medium,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 6,
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
  },
  modalCancelText: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
  modalSaveBtn: {
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
  },
  modalSaveText: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
});
