import React, { useCallback } from "react";
import { StyleSheet } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import { useUserStore } from "@/store/user.store";
import RiderHeader from "../components/RiderHeader";
import { useRiderEarnings, useRiderStatus } from "../hooks/userRider";
import GoalProgressCard from "../components/GoalProgressCard";
import { RiderStatusCard } from "../components/RiderStatusCard";
import { RiderDepositCard } from "../components/RiderDepositCard";
import { RiderStatsGrid } from "../components/RiderStatsGrid";
import { RiderIncentiveCard } from "../components/RiderIncentiveCard";

const TAB_BAR_HEIGHT = 64;

export default function RiderHomeScreen() {
  const user = useUserStore((state) => state.user);
  const isOnline = user?.isOnline ?? false;
  const riderName = user?.name || "Delivery Partner";
  const riderId = user?.id || (user as any)?._id;

  const { bottom: safeBottom } = useSafeAreaInsets();
  const bottomPadding = Math.max(safeBottom, 16) + TAB_BAR_HEIGHT + 24;

  const { isLoading: isLoadingEarnings, data: earnedData } = useRiderEarnings();
  const { mutate: toggleStatus, isPending: isTogglingStatus } = useRiderStatus();

  // Handle Online/Offline Status Switch Toggle
  const handleToggle = useCallback(
    (value: boolean) => {
      if (!riderId || isTogglingStatus) return;

      toggleStatus(
        { riderId, isOnline: value },
        {
          onSuccess: (data) => {
            console.log("[RiderHomeScreen] Status updated:", data.isOnline);
          },
          onError: (error) => {
            console.log("[RiderHomeScreen] Failed to update status:", error.message);
          },
        }
      );
    },
    [riderId, isTogglingStatus, toggleStatus]
  );

  // Handle Cash Deposit Action
  const handleDeposit = useCallback((amount: number) => {
    console.log("[RiderHomeScreen] Initiating cash deposit:", amount);
  }, []);

  return (
    <Screen safeArea={["top"]}>
      <RiderHeader title="Rider App" />

      <KeyboardAwareScrollView
        contentContainerStyle={[styles.container, { paddingBottom: bottomPadding }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bottomOffset={60}
      >
        {/* 1. Isolated Online/Offline Switch & Greeting Card */}
        <RiderStatusCard
          riderName={riderName}
          isOnline={isOnline}
          isToggling={isTogglingStatus}
          onToggle={handleToggle}
        />

        {/* 2. Goal Progress Metric Card */}
        <GoalProgressCard current={14} target={20} bonusAmount={200} />

        {/* 3. Isolated Cash Deposit Card with Localized TextInput */}
        <RiderDepositCard
          codBalance={earnedData?.codBalance ?? 0}
          isLoadingBalance={isLoadingEarnings}
          onDeposit={handleDeposit}
        />

        {/* 4. Performance Stats Grid */}
        <RiderStatsGrid
          todayEarnings={0}
          completedCount={0}
          unpaidAmount={135}
        />

        {/* 5. Incentive Banner */}
        <RiderIncentiveCard />
      </KeyboardAwareScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 18,
  },
});
