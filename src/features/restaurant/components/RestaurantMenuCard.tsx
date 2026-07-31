import React, { memo, useState } from "react";
import { GestureResponderEvent, Pressable, Share, StyleSheet, Text, Vibration, View } from "react-native";
import { Image } from "expo-image";
import Ionicons from "@react-native-vector-icons/ionicons";

import { theme } from "@/themes";
import { getItemCount, useCart } from "@/store/cart.store";
import { Menu } from "@/features/menus";
import AddMenuBtn from "@/components/buttons/AddMenuBtn";

type Props = {
    item: Menu;
    onPress: (item: Menu) => void;
};

// Fields your `Menu` type may not have yet — read defensively so this
// compiles today and picks up real data the moment the API adds them.
const getReorderPercent = (item: Menu): number | null =>
    (item as any).reorderPercentage ?? ((item as any).isHighlyReordered ? 80 : null);

const isSpicy = (item: Menu): boolean => (item as any).isSpicy ?? false;
const isCustomisable = (item: Menu): boolean => (item as any).isCustomisable ?? false;

function RestaurantMenuCard({ item, onPress }: Props) {
    const [saved, setSaved] = useState(false);
    const available = item.isAvailable && item.stock > 0;
    const reorderPercent = getReorderPercent(item);
    const spicy = isSpicy(item);
    const customisable = isCustomisable(item);
    const quantity = useCart((s) => getItemCount(s, String(item.id)));

    const [expanded, setExpanded] = useState(false);

    const shareMenu = async (e: GestureResponderEvent) => {
        e.stopPropagation();
        Vibration.vibrate(80);

        // This formats a standard web link, but passes your custom app scheme as a direct action parameter
        const itemUrl = `https://bnservice.online/dish/${item.id}`;

        try {
            await Share.share({
                message: `Check out this delicious ${item.name} on Hungrilla!\n${itemUrl}`,
                title: `Share ${item.name}`,
            });
        } catch (error) {
            console.error("Failed to execute native share workflow:", error);
        }
    };



    return (
        <Pressable
            onPress={() => onPress(item)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
            {/* ---- Left: text column ---- */}
            <View style={styles.left}>
                <View style={styles.iconRow}>
                    <View
                        style={[
                            styles.vegBox,
                            { borderColor: item.vegOrNonVeg === "Veg" ? theme.colors.success[500] : theme.colors.danger[500] },
                        ]}
                    >
                        <Ionicons
                            name="triangle"
                            size={8}
                            color={item.vegOrNonVeg === "Veg" ? theme.colors.success[500] : theme.colors.danger[500]}
                        />
                    </View>
                    {spicy && <Text style={styles.spicyEmoji}>🌶️</Text>}
                </View>

                <Text style={styles.name} numberOfLines={2}>
                    {item.name}
                </Text>

                {reorderPercent !== null && (
                    <View style={styles.reorderRow}>
                        <View style={styles.reorderTrack}>
                            <View style={[styles.reorderFill, { width: `${reorderPercent}%` }]} />
                        </View>
                        <Text style={styles.reorderText}>Highly reordered</Text>
                    </View>
                )}

                <Text style={styles.price}>₹{item.price}</Text>

                {quantity > 0 && (
                    <View style={styles.quantityBadge}>
                        <Text style={styles.quantityText}>{quantity}</Text>
                    </View>
                )}

                {!!item.description && (
                    <Text style={styles.description} numberOfLines={expanded ? undefined : 2}>
                        {item.description}
                        {!expanded && (
                            <Text style={styles.more} onPress={() => setExpanded(true)}>
                                {"…more"}
                            </Text>
                        )}
                    </Text>
                )}

                <View style={styles.actionRow}>
                    <Pressable
                        style={styles.iconBtn}
                        hitSlop={8}
                        onPress={() => setSaved((s) => !s)}
                        accessibilityRole="button"
                        accessibilityLabel={saved ? "Remove bookmark" : "Bookmark item"}
                    >
                        <Ionicons name={saved ? "bookmark" : "bookmark-outline"} size={18} color={theme.colors.text.secondary} />
                    </Pressable>

                    <Pressable
                        style={styles.iconBtn}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel="Share item"

                        onPress={shareMenu}
                    >
                        <Ionicons name="arrow-redo-outline" size={18} color={theme.colors.text.secondary} />
                    </Pressable>
                </View>
            </View>

            {/* ---- Right: image + floating ADD button ---- */}
            <View style={styles.right}>
                <View style={styles.imageWrap}>
                    <Image
                        source={{ uri: item.image }}
                        contentFit="cover"
                        cachePolicy="memory-disk"
                        transition={200}
                        style={styles.image}
                    />

                    <AddMenuBtn item={item} available={available} />
                </View>

                {customisable && available && <Text style={styles.customisable}>customisable</Text>}
            </View>
        </Pressable>
    );
}

export default memo(RestaurantMenuCard);

const IMAGE_SIZE = 132;

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        paddingVertical: theme.spacing[4],
        gap: theme.spacing[3],
    },

    pressed: {
        opacity: 0.85,
    },

    left: {
        flex: 1,
        paddingRight: theme.spacing[2],
    },

    iconRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing[2],
        marginBottom: theme.spacing[2],
    },

    vegBox: {
        width: 16,
        height: 16,
        borderRadius: 3,
        borderWidth: 1.5,
        justifyContent: "center",
        alignItems: "center",
    },

    spicyEmoji: {
        fontSize: 14,
    },

    name: {
        fontSize: 20,
        fontWeight: "700",
        color: theme.colors.text.primary,
        marginBottom: theme.spacing[2],
    },

    reorderRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing[2],
        marginBottom: theme.spacing[2],
    },

    reorderTrack: {
        width: 64,
        height: 5,
        borderRadius: theme.radius.full,
        backgroundColor: theme.colors.border.light,
        overflow: "hidden",
    },

    reorderFill: {
        height: "100%",
        backgroundColor: theme.colors.success[500],
        borderRadius: theme.radius.full,
    },

    reorderText: {
        fontSize: 13,
        color: theme.colors.text.secondary,
        fontWeight: "500",
    },

    price: {
        fontSize: 18,
        fontWeight: "800",
        color: theme.colors.text.primary,
        marginBottom: theme.spacing[2],
    },

    description: {
        fontSize: 14,
        lineHeight: 20,
        color: theme.colors.text.secondary,
        marginBottom: theme.spacing[3],
    },

    more: {
        fontWeight: "700",
        color: theme.colors.text.primary,
    },

    actionRow: {
        flexDirection: "row",
        gap: theme.spacing[3],
    },

    iconBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: theme.colors.border.light,
        justifyContent: "center",
        alignItems: "center",
    },

    right: {
        width: IMAGE_SIZE,
        alignItems: "center",
    },

    imageWrap: {
        width: IMAGE_SIZE,
        height: IMAGE_SIZE,
    },

    image: {
        width: IMAGE_SIZE,
        height: IMAGE_SIZE,
        borderRadius: 16,
    },

    quantityBadge: {
        position: "absolute",
        top: -4,
        right: -4,
        backgroundColor: theme.colors.primary[500],
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 4,
    },

    quantityText: {
        fontSize: 11,
        fontWeight: "800",
        color: theme.colors.white,
    },

    customisable: {
        marginTop: theme.spacing[5],
        fontSize: 12,
        color: theme.colors.text.secondary,
    },
});