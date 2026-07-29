import React, { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useFocusEffect, useRouter } from "expo-router";

import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/features/profile/components/ScreenHeader";
import OrderAccordion from "@/features/order/components/OrderAccordion";

import { theme } from "@/themes";
import { useInvoiceGenerator } from "@/hooks";
import { buildInvoice } from "@/utils/buildInvoice";
import { useCart } from "@/store/cart.store";
import { useUserStore } from "@/store/user.store";
import { useOrderHistory, useUserOrders } from "../hooks";

// ─── Filters ────────────────────────────────────────────────────────────────
// Only the two terminal states are offered — every order eventually lands on
// Delivered or Cancelled, so these are the only statuses guaranteed to give a
// stable, non-empty result (unlike an in-progress status like Preparing,
// which would be empty most of the time). Default to "delivered" since
// that's what most people opening order history are actually looking for.
type StatusFilter = "all" | "delivered" | "cancelled";

const FILTERS: { key: StatusFilter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "delivered", label: "Delivered" },
    { key: "cancelled", label: "Cancelled" },
];

const ProfileOrderHistoryScreen = () => {
    const router = useRouter();
    const { share, download } = useInvoiceGenerator();
    const addItem = useCart((s) => s.addItem);
    const clearCart = useCart((s) => s.clearCart);

    const profile = useUserStore((s) => s.user);

    const { data, isLoading, isError, refetch } = useOrderHistory(profile?.id ?? "");

    // Refetch the item whenever come to this Screen to get latest updates
    useFocusEffect(
        React.useCallback(() => {
            refetch();
        }, [refetch])
    );

    const orders = useMemo(() => data?.orders ?? [], [data]);


    const [filter, setFilter] = useState<StatusFilter>("all");

    const filteredOrders = useMemo(() => {
        if (filter === "all") {
            return orders.filter((order) =>
                ["delivered", "cancelled"].includes(order.orderStatus?.toLowerCase()),
            );
        }
        return orders.filter((order) => order.orderStatus?.toLowerCase() === filter);
    }, [orders, filter]);

    console.log(JSON.stringify(filteredOrders, null, 5), "GET filteredOrders")

    const handleReorder = useCallback(
        (orderId: string) => {
            const order = orders.find((o) => o.id === orderId);
            if (!order) return;

            const restaurantId = order.restaurantId ?? order.id;
            clearCart();
            order.items.forEach((item) => {
                const result = addItem({
                    id: String(item.id),
                    name: item.name,
                    price: item.price,
                    restaurantId,
                    restaurantName: order.restaurantId ?? "Restaurant",
                });

                if (result === "restaurant_mismatch") {
                    return;
                }
            });

            router.push("/(customer)/(tabs)/cart");
        },
        [addItem, clearCart, orders, router],
    );

    const handleDownloadInvoice = useCallback(
        async (orderId: string) => {
            const order = orders.find((o) => o.id === orderId);
            if (!order) return;

            try {
                const result = await download(buildInvoice(order));

                if (result.status === "saved") {
                    Alert.alert(
                        "Invoice Downloaded",
                        "The invoice was saved to the folder you selected.",
                    );
                }
            } catch (e) {
                console.error(e);
                Alert.alert("Error", "Failed to download invoice");
            }
        },
        [download, orders],
    );

    const handleShareInvoice = useCallback(
        async (orderId: string) => {
            const order = orders.find((o) => o.id === orderId);
            if (!order) return;

            try {
                await share(buildInvoice(order));
            } catch (e) {
                console.error(e);
                Alert.alert("Error", "Failed to share invoice");
            }
        },
        [share, orders],
    );

    return (
        <Screen stickyHeaderIndices={[2]}>
            <ScreenHeader title="Order History" />

            {/* ─── Status filter ─── */}
            <View style={styles.filterRow}>
                {FILTERS.map(({ key, label }) => {
                    const isActive = filter === key;
                    return (
                        <Pressable
                            key={key}
                            onPress={() => setFilter(key)}
                            style={({ pressed }) => [
                                styles.filterChip,
                                isActive && styles.filterChipActive,
                                pressed && styles.filterChipPressed,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.filterChipText,
                                    isActive && styles.filterChipTextActive,
                                ]}
                            >
                                {label}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>

            {isLoading ? (
                <View style={styles.loaderContainer}>
                    <ActivityIndicator
                        size="large"
                        color={theme.colors.primary[500]}
                    />
                </View>
            ) : isError ? (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyStateText}>
                        Couldn&apos;t load your orders. Pull to refresh or try again later.
                    </Text>
                </View>
            ) : (
                <FlashList
                    data={filteredOrders}
                    //   estimatedItemSize={170}
                    contentContainerStyle={styles.content}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <OrderAccordion
                            order={item}
                            displayActionBtn={item.orderStatus?.toLowerCase() !== "cancelled"}
                            onReorder={() => handleReorder(item.id)}
                            onDownloadInvoice={() => handleDownloadInvoice(item.id)}
                            onShareInvoice={() => handleShareInvoice(item.id)}
                        // onTrackOrder={handleTrackOrder}
                        />
                    )}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyStateText}>
                                {filter === "all" ? "No orders yet." : `No ${filter} orders.`}
                            </Text>
                            <Text style={styles.emptyStateText}>
                                DISPLAY ONLY DELIVERED/CANCLED MENUS
                            </Text>
                        </View>
                    }
                />
            )}
        </Screen>
    );
};

export default ProfileOrderHistoryScreen;

const styles = StyleSheet.create({
    content: {
        padding: theme.spacing[4],
        paddingBottom: theme.spacing[10],
    },
    loaderContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: theme.spacing[10],
    },
    filterRow: {
        flexDirection: "row",
        gap: theme.spacing[2],
        paddingHorizontal: theme.spacing[4],
        paddingBottom: theme.spacing[3],
    },
    filterChip: {
        paddingHorizontal: theme.spacing[4],
        height: theme.button.height.sm,
        borderRadius: theme.radius.full,
        borderWidth: 1,
        borderColor: theme.colors.border.medium,
        backgroundColor: theme.colors.surface.primary,
        justifyContent: "center",
        alignItems: "center",
    },
    filterChipActive: {
        backgroundColor: theme.colors.primary[500],
        borderColor: theme.colors.primary[500],
    },
    filterChipPressed: {
        opacity: theme.opacity.pressed,
    },
    filterChipText: {
        fontSize: theme.typography.size.sm,
        fontFamily: theme.typography.family.medium,
        color: theme.colors.text.secondary,
    },
    filterChipTextActive: {
        color: theme.colors.text.inverse,
        fontFamily: theme.typography.family.semiBold,
    },
    emptyState: {
        paddingTop: theme.spacing[10],
        alignItems: "center",
    },
    emptyStateText: {
        fontSize: theme.typography.size.md,
        fontFamily: theme.typography.family.regular,
        color: theme.colors.text.tertiary,
    },
});