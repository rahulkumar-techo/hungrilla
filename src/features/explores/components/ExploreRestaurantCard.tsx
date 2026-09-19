import { Image } from "expo-image";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useMemo } from "react";

import type { Restaurant } from "../explore.types";
import { useDeviceType } from "@/hooks/useDeviceType";

type Props = {
    restaurant: Restaurant;
    onPress?: () => void;
    onFavoritePress?: () => void;
};

const FALLBACK_IMAGE =
    "https://d1w7312wesee68.cloudfront.net/n5j9LRyfWpdmtKbeu3vq9ewwmB0-mPV6nRH-rxE-5zA/ext:webp/quality:85/c:1920:971:ce:0:-54/plain/s3://toast-sites-resources-prod/restaurantImages/acef0ba2-aaa2-4f87-a9e9-250f94af7831/ToastIMG.jpg";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

function InfoRow({
    icon,
    text,
}: {
    icon: IconName;
    text: string;
}) {
    return (
        <View style={styles.infoRow}>
            <Ionicons name={icon} size={15} color="#FF6B00" />
            <Text style={styles.infoText}>{text}</Text>
        </View>
    );
}

function Badge({
    label,
    backgroundColor,
}: {
    label: string;
    backgroundColor: string;
}) {
    return (
        <View style={[styles.badge, { backgroundColor }]}>
            <Text style={styles.badgeText}>{label}</Text>
        </View>
    );
}

export function ExploreRestaurantCard({
    restaurant,
    onPress,
    onFavoritePress,
}: Props) {
    const { isSmallMobile, isTablet, isDesktop } = useDeviceType();

    const cardWidth = useMemo(() => {
        if (isSmallMobile) return 255;
        if (isTablet || isDesktop) return 320;
        return 285;
    }, [isSmallMobile, isTablet, isDesktop]);

    const {
        name,
        cuisine,
        address,
        city,
        bannerImage = FALLBACK_IMAGE,
        isOpen,
        costForTwo,
        deliveryTimeMinutes,
        rating = 0,
    } = restaurant;

    return (
        <Pressable
            style={[styles.card, { width: cardWidth }]}
            onPress={onPress}
        >
            <View style={styles.imageContainer}>
                <Image
                    source={{ uri: bannerImage }}
                    style={styles.image}
                    contentFit="cover"
                    transition={200}
                />

                <Badge
                    label={isOpen ? "OPEN" : "CLOSED"}
                    backgroundColor={isOpen ? "#16A34A" : "#EF4444"}
                />

                <View style={styles.rating}>
                    <Ionicons name="star" size={13} color="#FFD700" />
                    <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
                </View>
            </View>

            <View style={styles.content}>
                <View style={styles.header}>
                    <Text numberOfLines={1} style={styles.title}>
                        {name}
                    </Text>

                    <Pressable hitSlop={10} onPress={onFavoritePress}>
                        <Ionicons name="heart-outline" size={22} color="#666" />
                    </Pressable>
                </View>

                <Text numberOfLines={1} style={styles.cuisine}>
                    {cuisine}
                </Text>

                <InfoRow
                    icon="location-outline"
                    text={`${address}, ${city}`}
                />

                <View style={styles.footer}>
                    <InfoRow
                        icon="cash-outline"
                        text={`₹${costForTwo} for two`}
                    />

                    <InfoRow
                        icon="time-outline"
                        text={`${deliveryTimeMinutes} min`}
                    />
                </View>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#FFF",
        borderRadius: 18,
        overflow: "hidden",
    },

    imageContainer: {
        position: "relative",
    },

    image: {
        width: "100%",
        height: 170,
    },

    badge: {
        position: "absolute",
        top: 12,
        right: 12,
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 5,
    },

    badgeText: {
        color: "#FFF",
        fontSize: 11,
        fontWeight: "700",
    },

    rating: {
        position: "absolute",
        left: 12,
        bottom: 12,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.65)",
        borderRadius: 16,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },

    ratingText: {
        marginLeft: 4,
        color: "#FFF",
        fontWeight: "700",
    },

    content: {
        padding: 16,
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
    },

    title: {
        flex: 1,
        marginRight: 8,
        fontSize: 18,
        fontWeight: "700",
        color: "#111",
    },

    cuisine: {
        marginTop: 4,
        color: "#666",
        fontSize: 14,
    },

    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 10,
    },

    infoText: {
        marginLeft: 5,
        flexShrink: 1,
        color: "#666",
        fontSize: 13,
        fontWeight: "500",
    },

    footer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 16,
    },
});