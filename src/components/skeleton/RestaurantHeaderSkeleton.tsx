import { View, StyleSheet } from "react-native";

import Skeleton from "./Skeleton";
import { theme } from "@/themes";

const RestaurantHeaderSkeleton = () => {
    return (
        <View style={styles.container}>
            <Skeleton
                width="100%"
                height={theme.image.restaurant}
                borderRadius={theme.radius.lg}
            />

            <View style={styles.content}>
                <Skeleton height={24} width="70%" />

                <View style={styles.row}>
                    <Skeleton height={14} width={120} />
                    <Skeleton height={14} width={80} />
                </View>

                <View style={styles.row}>
                    <Skeleton height={14} width={60} />
                    <Skeleton height={14} width={40} />
                    <Skeleton height={14} width={80} />
                </View>
            </View>
        </View>
    );
};

export default RestaurantHeaderSkeleton;

const styles = StyleSheet.create({
    container: {
        backgroundColor: theme.colors.background.primary,
        borderRadius: theme.radius.lg,
        overflow: "hidden",
    },
    content: {
        padding: theme.spacing[4],
        gap: theme.spacing[2],
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing[2],
    },
});
