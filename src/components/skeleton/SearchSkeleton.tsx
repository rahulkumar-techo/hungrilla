import { View, StyleSheet } from "react-native";

import Skeleton from "./Skeleton";
import SearchBarSkeleton from "./SearchBarSkeleton";
import { theme } from "@/themes";

const SearchSkeleton = () => {
    return (
        <View style={styles.container}>
            <View style={styles.headerRow}>
                <Skeleton width={24} height={24} />
                <Skeleton width={220} height={22} />
            </View>

            <SearchBarSkeleton />

            <View style={styles.sections}>
                {Array.from({ length: 3 }).map((_, sectionIndex) => (
                    <View key={sectionIndex} style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Skeleton width={140} height={14} />
                            <View style={styles.sectionLine} />
                        </View>

                        <View style={styles.items}>
                            {Array.from({ length: 4 }).map((_, itemIndex) => (
                                <View key={itemIndex} style={styles.item}>
                                    <View style={styles.itemRow}>
                                        <Skeleton
                                            width={64}
                                            height={64}
                                            borderRadius={theme.radius.md}
                                        />
                                        <View style={styles.itemContent}>
                                            <Skeleton height={16} width="70%" />
                                            <Skeleton height={12} width="45%" />
                                        </View>
                                    </View>
                                </View>
                            ))}
                        </View>
                    </View>
                ))}
            </View>
        </View>
    );
};

export default SearchSkeleton;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing[3],
        paddingHorizontal: theme.spacing[4],
        marginBottom: theme.spacing[3],
    },
    sections: {
        gap: theme.spacing[4],
    },
    section: {
        gap: theme.spacing[2],
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing[2],
        paddingHorizontal: theme.spacing[4],
        paddingVertical: theme.spacing[3],
        backgroundColor: theme.colors.surface.primary,
        borderRadius: theme.radius.md,
    },
    sectionLine: {
        flex: 1,
        height: 1,
        backgroundColor: theme.colors.border.light,
    },
    items: {
        paddingHorizontal: theme.spacing[4],
        gap: theme.spacing[2],
    },
    item: {
        paddingVertical: theme.spacing[3],
    },
    itemRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing[4],
    },
    itemContent: {
        flex: 1,
        gap: theme.spacing[1],
    },
});
