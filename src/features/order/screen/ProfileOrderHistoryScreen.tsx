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
import { useOrderHistory } from "../hooks";

type StatusFilter = "all" | "delivered" | "cancelled";

const FILTERS: { key: StatusFilter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "delivered", label: "Delivered" },
    { key: "cancelled", label: "Cancelled" },
];

const ProfileOrderHistoryScreen = () => {
    const router = useRouter();
    
    // Destructure activeAction from custom helper hook infrastructure
    const { share, download, activeAction } = useInvoiceGenerator();
    const addItem = useCart((s) => s.addItem);
    const clearCart = useCart((s) => s.clearCart);
    const profile = useUserStore((s) => s.user);

    const { data, isLoading, isError, refetch } = useOrderHistory(profile?.id ?? "");

    // Fix 1: Track which specific row item is currently executing an operation 
    // to prevent all list rows from displaying loaders concurrently
    const [processingOrderId, setProcessingOrderId] = useState<string | null>(null);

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

            // Fix 2: Secure the operational target identity flag before starting file streams
            setProcessingOrderId(orderId);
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
            } finally {
                // Clear state markers inside the hook finally structure wrapper
                setProcessingOrderId(null);
            }
        },
        [download, orders],
    );

    const handleShareInvoice = useCallback(
        async (orderId: string) => {
            const order = orders.find((o) => o.id === orderId);
            if (!order) return;

            // Fix 3: Set tracking registration identity string token values 
            setProcessingOrderId(orderId);
            try {
                await share(buildInvoice(order));
            } catch (e) {
                console.error(e);
                Alert.alert("Error", "Failed to share invoice");
            } finally {
                // Safely scrub targets cleanly 
                setProcessingOrderId(null);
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
                    // estimatedItemSize={170}
                    contentContainerStyle={styles.content}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => {
                        // Fix 4: Determine if this specific item row instance matches the runner ID
                        const isCurrentRowProcessing = processingOrderId === item.id;
                        
                        return (
                            <OrderAccordion
                                order={item}
                                displayActionBtn={item.orderStatus?.toLowerCase() !== "cancelled"}
                                onReorder={() => handleReorder(item.id)}
                                onDownloadInvoice={() => handleDownloadInvoice(item.id)}
                                onShareInvoice={() => handleShareInvoice(item.id)}
                                
                                // Fix 5: Pass the isolated processing hook state to the component.
                                // If the row matches, forward the action type ('share' | 'download'); otherwise, pass null.
                                activeAction={isCurrentRowProcessing ? activeAction : null}
                            />
                        );
                    }}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyStateText}>
                                {filter === "all" ? "No orders yet." : `No ${filter} orders.`}
                            </Text>
                            <Text style={styles.emptyStateText}>
                                DISPLAY ONLY DELIVERED/CANCELLED MENUS
                            </Text>
                        </View>
                    }

                    showsVerticalScrollIndicator={false}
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
        paddingBottom: theme.spacing[4], // Clean up trailing syntax boundary markers nicely
    },
    filterChip: {
        paddingVertical: 6,
        paddingHorizontal: 16,
        borderRadius: theme.radius.full,
        backgroundColor: theme.colors.background.secondary,
    },
    filterChipActive: {
        backgroundColor: theme.colors.primary[500],
    },
    filterChipPressed: {
        opacity: 0.7,
    },
    filterChipText: {
        fontSize: 14,
        fontWeight: "500",
        color: theme.colors.text.secondary,
    },
    filterChipTextActive: {
        color: theme.colors.background.primary,
    },
    emptyState: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: theme.spacing[10],
    },
    emptyStateText: {
        fontSize: 14,
        color: theme.colors.text.secondary,
        textAlign: "center",
    },
});
