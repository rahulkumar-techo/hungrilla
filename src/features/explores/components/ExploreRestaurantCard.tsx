import { Image } from "expo-image";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Restaurant } from "../restaurant.types";

type Props = {
    restaurant: Restaurant;
    onPress?: () => void;
    onFavoritePress?: () => void;
};

const FALLBACK_IMAGE =
    "https://d1w7312wesee68.cloudfront.net/n5j9LRyfWpdmtKbeu3vq9ewwmB0-mPV6nRH-rxE-5zA/ext:webp/quality:85/c:1920:971:ce:0:-54/plain/s3://toast-sites-resources-prod/restaurantImages/acef0ba2-aaa2-4f87-a9e9-250f94af7831/ToastIMG.jpg";

export function ExploreRestaurantCard({
    restaurant,
    onPress,
    onFavoritePress,
}: Props) {
    return (
        <Pressable style={styles.card} onPress={onPress}>
            <View style={styles.imageContainer}>
                <Image
                    source={{
                        uri: restaurant.bannerImage || FALLBACK_IMAGE,
                    }}
                    style={styles.image}
                    contentFit="cover"
                />

                {/* Rating */}
                <View style={styles.ratingBadge}>
                    <Ionicons name="star" size={13} color="#FFD700" />
                    {/* <Text style={styles.ratingText}>{restaurant.rating.toFixed(1)}</Text> */}
                </View>

                {/* Open / Closed */}
                <View
                    style={[
                        styles.statusBadge,
                        {
                            backgroundColor: restaurant.isOpen
                                ? "#16A34A"
                                : "#EF4444",
                        },
                    ]}
                >
                    <Text style={styles.statusText}>
                        {restaurant.isOpen ? "OPEN" : "CLOSED"}
                    </Text>
                </View>
            </View>

            <View style={styles.content}>
                {/* Restaurant Name */}
                <View style={styles.header}>
                    <Text numberOfLines={1} style={styles.title}>
                        {restaurant.name}
                    </Text>

                    <Pressable
                        hitSlop={10}
                        onPress={onFavoritePress}
                    >
                        <Ionicons
                            name="heart-outline"
                            size={22}
                            color="#666"
                        />
                    </Pressable>
                </View>

                {/* Cuisine */}
                <Text style={styles.cuisine}>
                    {restaurant.cuisine}
                </Text>

                {/* Address */}
                <View style={styles.locationRow}>
                    <Ionicons
                        name="location-outline"
                        size={15}
                        color="#777"
                    />
                    <Text
                        numberOfLines={1}
                        style={styles.location}
                    >
                        {restaurant.address}, {restaurant.city}
                    </Text>
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <View style={styles.priceContainer}>
                        <Ionicons
                            name="cash-outline"
                            size={15}
                            color="#FF6B00"
                        />
                        <Text style={styles.price}>
                            ₹{restaurant.costForTwo} for two
                        </Text>
                    </View>

                    <View style={styles.timeContainer}>
                        <Ionicons
                            name="time-outline"
                            size={15}
                            color="#FF6B00"
                        />
                        <Text style={styles.time}>
                            {restaurant.deliveryTimeMinutes} min
                        </Text>
                    </View>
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
        marginBottom: 18,
    },

    imageContainer: {
        position: "relative",
    },

    image: {
        width: "100%",
        height: 190,
    },

    ratingBadge: {
        position: "absolute",
        left: 12,
        bottom: 12,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.75)",
        paddingHorizontal: 8,
        paddingVertical: 5,
        borderRadius: 100,
    },

    ratingText: {
        color: "#FFF",
        fontWeight: "700",
        marginLeft: 4,
    },

    statusBadge: {
        position: "absolute",
        top: 12,
        right: 12,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
    },

    statusText: {
        color: "#FFF",
        fontSize: 11,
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
        fontSize: 18,
        fontWeight: "700",
        color: "#111",
        marginRight: 10,
    },

    cuisine: {
        marginTop: 4,
        color: "#666",
        fontSize: 14,
    },

    locationRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 10,
    },

    location: {
        flex: 1,
        marginLeft: 4,
        color: "#777",
        fontSize: 13,
    },

    footer: {
        marginTop: 16,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    priceContainer: {
        flexDirection: "row",
        alignItems: "center",
    },

    price: {
        marginLeft: 4,
        fontWeight: "600",
        color: "#222",
    },

    timeContainer: {
        flexDirection: "row",
        alignItems: "center",
    },

    time: {
        marginLeft: 4,
        color: "#FF6B00",
        fontWeight: "700",
    },
});