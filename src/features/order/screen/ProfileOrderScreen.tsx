import React, { useCallback, useMemo } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { FlashList } from "@shopify/flash-list";
import { useFocusEffect, useRouter } from "expo-router";

import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/features/profile/components/ScreenHeader";
import CurrentOrderCard from "@/features/order/components/CurrentOrderCard";

import { theme } from "@/themes";
import { useUserOrders } from "../hooks";
import { useUserStore } from "@/store/user.store";
import { UserOrderQueryOrder } from "../order.types";
import { showTabBarImmediately } from "@/store/tabBarVisibility";

const EmptyOrders = () => (
  <View style={styles.center}>
    <Ionicons
      name="receipt-outline"
      size={56}
      color={theme.colors.text.secondary}
    />

    <Text style={styles.title}>No Active Orders</Text>

    <Text style={styles.subtitle}>
      Your active orders will appear here.
    </Text>
  </View>
);

const ErrorView = () => (
  <View style={[styles.center, styles.emptyContent]}>
    <Ionicons
      name="alert-circle-outline"
      size={50}
      color={theme.colors.danger[500]}
    />

    <Text style={styles.subtitle}>Failed to load orders.</Text>
  </View>
);

const LoadingView = () => (
  <View style={styles.center}>
    <ActivityIndicator size="large" color={theme.colors.primary[500]} />
  </View>
);

const ProfileOrderScreen = React.memo(function ProfileOrderScreen() {
  const router = useRouter();
  const profile = useUserStore((s) => s.user);

  const { data, isLoading, isError, refetch } = useUserOrders(profile?.id ?? "");

  useFocusEffect(
    useCallback(() => {
      showTabBarImmediately();
      refetch();
    }, [refetch])
  );

  const orders = useMemo(() => {
    const rawOrders = data?.orders ?? [];
    return rawOrders.filter((order) => {
      const status = order.orderStatus?.toLowerCase();
      return status !== "delivered" && status !== "cancelled";
    });
  }, [data?.orders]);

  const handleTrackOrder = useCallback(
    (id: string) => {
      router.push(`/orders/trackOrder?orderId=${id}` as any);
    },
    [router]
  );

  const keyExtractor = useCallback((item: UserOrderQueryOrder) => item.id, []);

  const renderItem = useCallback(
    ({ item }: { item: UserOrderQueryOrder }) => (
      <CurrentOrderCard order={item} onTrackOrder={handleTrackOrder} />
    ),
    [handleTrackOrder]
  );

  if (isLoading) {
    return (
      <Screen centerContentOnTablet>
        <ScreenHeader title="Current Orders" />
        <LoadingView />
      </Screen>
    );
  }

  if (isError) {
    return (
      <Screen centerContentOnTablet>
        <ScreenHeader title="Current Orders" />
        <ErrorView />
      </Screen>
    );
  }

  return (
    <Screen centerContentOnTablet>
      <ScreenHeader title="Current Orders" />

      <FlashList
        data={orders}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        ListEmptyComponent={EmptyOrders}
      />
    </Screen>
  );
});

export default ProfileOrderScreen;

const styles = StyleSheet.create({
  content: {
    padding: theme.spacing[4],
    paddingBottom: theme.spacing[12],
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: theme.spacing[6],
  },
  emptyContent: {
    flexGrow: 1,
    justifyContent: "center",
  },

  title: {
    marginTop: theme.spacing[3],
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.text.primary,
  },

  subtitle: {
    marginTop: theme.spacing[2],
    textAlign: "center",
    color: theme.colors.text.secondary,
    fontSize: 14,
  },
});