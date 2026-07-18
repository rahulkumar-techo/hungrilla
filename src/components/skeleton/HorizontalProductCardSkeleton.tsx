import { View, StyleSheet } from "react-native";

import Skeleton from "./Skeleton";
import { theme } from "@/themes";

const HorizontalProductCardSkeleton = () => {
    return (
        <View style={styles.container}>
            <Skeleton
                height={160}
                borderRadius={theme.radius.lg}
            />

            <View style={styles.content}>
                <Skeleton height={20} width="80%" />
                <Skeleton height={14} width="55%" />

                <View style={styles.meta}>
                    <Skeleton width={60} height={14} />
                    <Skeleton width={70} height={14} />
                </View>

                <View style={styles.footer}>
                    <Skeleton width={70} height={22} />

                    <Skeleton
                        width={40}
                        height={40}
                        borderRadius={theme.radius.full}
                    />
                </View>
            </View>
        </View>
    );
};

export default HorizontalProductCardSkeleton;

const styles = StyleSheet.create({
    container: {
        width: 180,
        backgroundColor: theme.colors.background.primary,
        borderRadius: theme.radius.lg,
        overflow: "hidden",
    },
    content: {
        padding: theme.spacing[4],
        gap: theme.spacing[2],
    },
    meta: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: theme.spacing[1],
    },
    footer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: theme.spacing[2],
    },
});
