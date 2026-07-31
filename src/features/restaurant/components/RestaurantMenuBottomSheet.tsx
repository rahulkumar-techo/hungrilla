import React, { forwardRef, useImperativeHandle, useState, useCallback } from "react";
import { Modal, Pressable, StyleSheet, Text, View, ScrollView, Animated } from "react-native";
import { Image } from "expo-image";
import Ionicons from "@react-native-vector-icons/ionicons";

import { theme } from "@/themes";
import { Menu } from "@/features/menus";

type Props = {
    menu: Menu | null;
    onAddToCart?: (menu: Menu) => void;
};

/** Imperative handle exposed via ref — mirrors the subset of the
 *  @gorhom/bottom-sheet API this app actually uses, so callers don't change. */
export interface RestaurantMenuBottomSheetRef {
    present: () => void;
    dismiss: () => void;
}

const RestaurantMenuBottomSheet = forwardRef<RestaurantMenuBottomSheetRef, Props>(
    function RestaurantMenuBottomSheet({ menu, onAddToCart }, ref) {
    const [visible, setVisible] = useState(false);
    const [slideAnim] = useState(() => new Animated.Value(0)); // 0 = offscreen, 1 = fully up

    const animateTo = useCallback(
        (toValue: 0 | 1, onDone?: () => void) => {
            Animated.timing(slideAnim, {
                toValue,
                duration: 250,
                useNativeDriver: true,
            }).start(onDone);
        },
        [slideAnim]
    );

    const present = useCallback(() => {
        setVisible(true);
        // Animate in on the next tick, once the Modal has mounted its content.
        requestAnimationFrame(() => animateTo(1));
    }, [animateTo]);

    const dismiss = useCallback(() => {
        animateTo(0, () => setVisible(false));
    }, [animateTo]);

    useImperativeHandle(ref, () => ({ present, dismiss }), [present, dismiss]);

    const translateY = slideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [600, 0], // slides up from below the screen
    });

    const backdropOpacity = slideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 0.45],
    });

    return (
        <Modal visible={visible} transparent animationType="none" onRequestClose={dismiss} statusBarTranslucent>
            {/* Tapping the backdrop dismisses, same as pan-down-to-close before */}
            <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} accessibilityRole="button" accessibilityLabel="Close">
                <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: backdropOpacity }]} />
            </Pressable>

            <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]}>
                {/* Blocks backdrop press from firing when tapping inside the sheet itself */}
                <Pressable onPress={(e) => e.stopPropagation()}>
                    <View style={styles.indicator} />

                    {menu && (
                        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
                            <Image
                                source={{ uri: menu.image }}
                                contentFit="cover"
                                transition={200}
                                cachePolicy="memory-disk"
                                style={styles.image}
                            />

                            <View style={styles.header}>
                                <View>
                                    <Text style={styles.name}>{menu.name}</Text>
                                    <Text style={styles.price}>₹{menu.price}</Text>
                                </View>

                                <View
                                    style={[
                                        styles.vegBadge,
                                        {
                                            backgroundColor:
                                                menu.vegOrNonVeg === "Veg"
                                                    ? theme.colors.success[500]
                                                    : theme.colors.danger[500],
                                        },
                                    ]}
                                >
                                    <Text style={styles.vegText}>{menu.vegOrNonVeg}</Text>
                                </View>
                            </View>

                            <View style={styles.ratingRow}>
                                <Ionicons name="star" size={18} color="#F59E0B" />
                                <Text style={styles.rating}>{(menu.rating ?? 0).toFixed(1)}</Text>
                                <Text style={styles.dot}>•</Text>
                                <Text style={styles.category}>{menu.category}</Text>
                            </View>

                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Description</Text>
                                <Text style={styles.description}>{menu.description}</Text>
                            </View>

                            <View style={styles.infoCard}>
                                <InfoRow icon="cube-outline" title="Stock" value={`${menu.stock}`} />
                                <InfoRow
                                    icon="checkmark-circle-outline"
                                    title="Availability"
                                    value={menu.isAvailable ? "Available" : "Unavailable"}
                                />
                                <InfoRow icon="restaurant-outline" title="Restaurant" value={menu.restaurantId} />
                                <InfoRow
                                    icon="calendar-outline"
                                    title="Created"
                                    value={new Date(menu.createdAt).toLocaleDateString()}
                                />
                                <InfoRow
                                    icon="time-outline"
                                    title="Updated"
                                    value={new Date(menu.updatedAt).toLocaleDateString()}
                                />
                            </View>
                        </ScrollView>
                    )}
                </Pressable>
            </Animated.View>
        </Modal>
    );
});

export default RestaurantMenuBottomSheet;

type RowProps = {
    icon: string;
    title: string;
    value: string;
};

function InfoRow({ icon, title, value }: RowProps) {
    return (
        <View style={styles.row}>
            <View style={styles.rowLeft}>
                <Ionicons name={icon as any} size={18} color={theme.colors.primary[500]} />
                <Text style={styles.rowTitle}>{title}</Text>
            </View>
            <Text style={styles.rowValue}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        backgroundColor: "#000",
    },

    sheet: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        maxHeight: "80%",
        backgroundColor: theme.colors.background.primary,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        overflow: "hidden",
    },

    indicator: {
        alignSelf: "center",
        width: 48,
        height: 5,
        borderRadius: 3,
        backgroundColor: "#D1D5DB",
        marginTop: theme.spacing[3],
        marginBottom: theme.spacing[2],
    },

    content: {
        padding: theme.spacing[4],
        paddingBottom: 40,
    },

    image: {
        width: "100%",
        height: 220,
        borderRadius: theme.radius.xl,
        marginBottom: theme.spacing[4],
    },

    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    name: {
        fontSize: 24,
        fontWeight: "700",
        color: theme.colors.text.primary,
    },

    price: {
        marginTop: 4,
        fontSize: 22,
        fontWeight: "800",
        color: theme.colors.primary[500],
    },

    vegBadge: {
        borderRadius: 999,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },

    vegText: {
        color: "#fff",
        fontWeight: "700",
        fontSize: 12,
    },

    ratingRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: theme.spacing[3],
        gap: 6,
    },

    rating: {
        fontWeight: "700",
    },

    dot: {
        color: "#9CA3AF",
    },

    category: {
        color: theme.colors.text.secondary,
    },

    section: {
        marginTop: theme.spacing[5],
    },

    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        marginBottom: theme.spacing[2],
    },

    description: {
        lineHeight: 24,
        color: theme.colors.text.secondary,
    },

    infoCard: {
        marginTop: theme.spacing[5],
        borderRadius: theme.radius.xl,
        backgroundColor: theme.colors.background.secondary,
        padding: theme.spacing[4],
        gap: theme.spacing[3],
    },

    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    rowLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },

    rowTitle: {
        color: theme.colors.text.secondary,
        fontWeight: "600",
    },

    rowValue: {
        fontWeight: "700",
        color: theme.colors.text.primary,
        maxWidth: "55%",
        textAlign: "right",
    },
});