import { View, StyleSheet } from "react-native";

import Skeleton from "./Skeleton";
import { theme } from "@/themes";

const MenuItemSkeleton = () => {
    return (
        <View style={styles.container}>
            <Skeleton
                width={64}
                height={64}
                borderRadius={theme.radius.md}
            />

            <View style={styles.content}>
                <Skeleton height={16} width="75%" />
                <Skeleton height={12} width="45%" />
                <Skeleton height={14} width={80} />
            </View>

            <Skeleton
                width={36}
                height={36}
                borderRadius={theme.radius.full}
            />
        </View>
    );
};

export default MenuItemSkeleton;

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing[3],
        paddingVertical: theme.spacing[3],
    },
    content: {
        flex: 1,
        gap: theme.spacing[1],
    },
});
