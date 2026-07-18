import { View, StyleSheet } from "react-native";

import Skeleton from "./Skeleton";
import RestaurantHeaderSkeleton from "./RestaurantHeaderSkeleton";
import MenuItemSkeleton from "./MenuItemSkeleton";
import { theme } from "@/themes";

const RestaurantDetailsSkeleton = () => {
    return (
        <View style={styles.container}>
            <RestaurantHeaderSkeleton />

            <View style={styles.section}>
                <Skeleton height={20} width={140} />
                <View style={styles.menuList}>
                    {Array.from({ length: 6 }).map((_, index) => (
                        <MenuItemSkeleton key={index} />
                    ))}
                </View>
            </View>
        </View>
    );
};

export default RestaurantDetailsSkeleton;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: theme.spacing[6],
        gap: theme.spacing[8],
    },
    section: {
        gap: theme.spacing[4],
    },
    menuList: {
        gap: theme.spacing[2],
    },
});
