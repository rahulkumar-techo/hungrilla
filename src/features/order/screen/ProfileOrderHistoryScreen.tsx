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
import { useReorder } from "../hooks/useOrderLifecycle";
import type { UserOrderQueryOrder } from "../order.types";

type StatusFilter = "all" | "delivered" | "cancelled";

const FILTERS: { key: StatusFilter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "delivered", label: "Delivered" },
    { key: "cancelled", label: "Cancelled" },
];

interface OrderHistoryItemProps {
    item: UserOrderQueryOrder;
    isProcessing: boolean;
    activeAction: "download" | "share" | "print" | null;
    onReorder: (id: string) => void;
    onDownloadInvoice: (id: string) => void;
    onShareInvoice: (id: string) => void;
}

const OrderHistoryItem = React.memo(function OrderHistoryItem({
    item,
    isProcessing,
    activeAction,
    onReorder,
    onDownloadInvoice,
    onShareInvoice,
}: OrderHistoryItemProps) {
    const handleReorder = useCallback(() => onReorder(item.id), [onReorder, item.id]);
    const handleDownload = useCallback(() => onDownloadInvoice(item.id), [onDownloadInvoice, item.id]);
    const handleShare = useCallback(() => onShareInvoice(item.id), [onShareInvoice, item.id]);

    return (
        <OrderAccordion
            order={item}
            displayActionBtn={item.orderStatus?.toLowerCase() !== "cancelled"}
            onReorder={handleReorder}
            onDownloadInvoice={handleDownload}
            onShareInvoice={handleShare}
            activeAction={isProcessing ? activeAction : null}
        />
    );
});

const ProfileOrderHistoryScreen = () => {
    const router = useRouter();
    
    const { share, download, activeAction } = useInvoiceGenerator();
    const addItem = useCart((s) => s.addItem);
    const clearCart = useCart((s) => s.clearCart);
    const profile = useUserStore((s) => s.user);

    const { data, isLoading, isError, refetch } = useOrderHistory(profile?.id ?? "");
    const { mutate: triggerReorder } = useReorder();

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

            setProcessingOrderId(orderId);

            triggerReorder(orderId, {
                onSuccess: (res) => {
                    clearCart();
                    const restaurantId = order.restaurantId ?? order.id;
                    const items = res?.data?.availableItems || order.items || [];
                    
                    items.forEach((item: any) => {
                        addItem({
                            id: String(item.id || item.menuId),
                            name: item.name,
                            price: item.price,
                            restaurantId,
                            restaurantName: order.restaurantId ?? "Restaurant",
                        });
                    });

                    Alert.alert(
                        "Reorder Added",
                        "Items from your previous order have been added to your cart.",
                        [
                            {
                                text: "View Cart",
                                onPress: () => router.push("/(tabs)/cart" as any),
                            },
                        ]
                    );
                },
                onError: () => {
                    clearCart();
                    const restaurantId = order.restaurantId ?? order.id;
                    (order.items || []).forEach((item) => {
                        addItem({
                            id: String(item.id),
                            name: item.name,
                            price: item.price,
                            restaurantId,
                            restaurantName: order.restaurantId ?? "Restaurant",
                        });
                    });
                    router.push("/(tabs)/cart" as any);
                },
                onSettled: () => {
                    setProcessingOrderId(null);
                },
            });
        },
        [addItem, clearCart, orders, router, triggerReorder],
    );

    const handleDownloadInvoice = useCallback(
        async (orderId: string) => {
            const order = orders.find((o) => o.id === orderId);
            if (!order) return;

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
                setProcessingOrderId(null);
            }
        },
        [download, orders],
    );

    const handleShareInvoice = useCallback(
        async (orderId: string) => {
            const order = orders.find((o) => o.id === orderId);
            if (!order) return;

            setProcessingOrderId(orderId);
            try {
                await share(buildInvoice(order));
            } catch (e) {
                console.error(e);
                Alert.alert("Error", "Failed to share invoice");
            } finally {
                setProcessingOrderId(null);
            }
        },
        [share, orders],
    );

    const keyExtractor = useCallback((item: UserOrderQueryOrder) => item.id, []);

    const renderItem = useCallback(
        ({ item }: { item: UserOrderQueryOrder }) => (
            <OrderHistoryItem
                item={item}
                isProcessing={processingOrderId === item.id}
                activeAction={activeAction}
                onReorder={handleReorder}
                onDownloadInvoice={handleDownloadInvoice}
                onShareInvoice={handleShareInvoice}
            />
        ),
        [processingOrderId, activeAction, handleReorder, handleDownloadInvoice, handleShareInvoice]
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
                    extraData={processingOrderId}
                    contentContainerStyle={styles.content}
                    keyExtractor={keyExtractor}
                    renderItem={renderItem}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyStateText}>
                                {filter === "all" ? "No orders yet." : `No ${filter} orders.`}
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
        paddingBottom: theme.spacing[4],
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
