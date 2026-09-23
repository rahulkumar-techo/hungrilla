import Ionicons from "@react-native-vector-icons/ionicons";
import React, { useCallback } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/features/profile/components/ScreenHeader";
import OfferCard from "../components/OfferCard";
import { useOffers } from "../hooks";
import { useCart } from "@/store/cart.store";

const ACCENT_COLORS = [
  "#E11D48",
  "#1E1B4B",
  "#059669",
  "#D97706",
  "#DB2777",
  "#2563EB",
  "#4F46E5",
  "#15803D",
];

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function calculateDaysLeft(validTill?: string): number {
  if (!validTill) return 7;
  const expiry = new Date(validTill).getTime();
  if (Number.isNaN(expiry)) return 7;
  const diff = expiry - Date.now();
  const days = Math.ceil(diff / MS_PER_DAY);
  return Math.max(0, days);
}

export default function OfferScreen() {
  const { data: offers = [], isLoading, isRefetching, refetch, error } = useOffers();
  const cartItems = useCart((s) => s.items);

  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const onRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const offersList = Array.isArray(offers) ? offers : [];

  return (
    <Screen safeArea={["bottom", "top"]}>
      {/* Reusable Profile Screen Header */}
      <ScreenHeader title="Offers & Coupons" />

      {/* Main Content */}
      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#E11D48" />
          <Text style={styles.loadingText}>Fetching best deals & offers...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text style={styles.errorTitle}>Failed to load offers</Text>
          <Text style={styles.errorSubtitle}>
            {error.message || "Please check your network and try again."}
          </Text>
          <Pressable style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </Pressable>
        </View>
      ) : offersList.length === 0 ? (
        <View style={styles.centerContainer}>
          <Ionicons name="pricetags-outline" size={56} color="#9CA3AF" />
          <Text style={styles.emptyTitle}>No Active Offers Available</Text>
          <Text style={styles.emptySubtitle}>
            Check back later for fresh discounts and promotional codes!
          </Text>
        </View>
      ) : (
        <FlatList
          data={offersList}
          keyExtractor={(item) => item.id || item.code}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={onRefresh}
              tintColor="#E11D48"
              colors={["#E11D48"]}
            />
          }
          renderItem={({ item, index }) => {
            const daysLeft = calculateDaysLeft(item.validTill);
            const isExpired = daysLeft === 0;
            const unlockAmount = Math.max(0, (item.minOrderAmount || 0) - cartSubtotal);
            const accentColor = ACCENT_COLORS[index % ACCENT_COLORS.length];

            return (
              <OfferCard
                code={item.code}
                description={item.description || item.title || "Exclusive discount"}
                discountPercent={item.discountPercent}
                unlockAmount={unlockAmount > 0 ? unlockAmount : undefined}
                daysLeft={daysLeft}
                accentColor={accentColor}
                isExpired={isExpired}
                currencySymbol="₹"
              />
            );
          }}
          showsVerticalScrollIndicator={false}
          decelerationRate="normal"
          initialNumToRender={8}
          maxToRenderPerBatch={6}
          windowSize={5}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingVertical: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },
  errorTitle: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  errorSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
  },
  retryButton: {
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: "#E11D48",
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "700",
    color: "#374151",
  },
  emptySubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
  },
});