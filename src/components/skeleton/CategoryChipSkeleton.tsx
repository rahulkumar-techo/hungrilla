import { StyleSheet, View } from "react-native";
import { theme } from "@/themes";

const CategoryChipSkeleton = () => {
    return (
        <View style={styles.container}>
            <View style={styles.imageSkeleton} />
            <View style={styles.textContainer}>
                <View style={styles.nameSkeleton} />
                <View style={styles.countSkeleton} />
            </View>
        </View>
    );
};

export default CategoryChipSkeleton;

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing[2],
        paddingHorizontal: theme.spacing[2],
        paddingVertical: theme.spacing[2],
        borderRadius: theme.radius.full,
        backgroundColor: theme.colors.surface.primary,
        borderWidth: 1,
        borderColor: theme.colors.border.light,
        height: 52,
        minWidth: 100,
    },
    imageSkeleton: {
        width: 36,
        height: 36,
        borderRadius: theme.radius.full,
        backgroundColor: theme.colors.border.medium,
    },
    textContainer: {
        gap: theme.spacing[1],
        width: 80,
    },
    nameSkeleton: {
        height: 14,
        width: "70%",
        borderRadius: theme.radius.sm,
        backgroundColor: theme.colors.border.medium,
    },
    countSkeleton: {
        height: 10,
        width: "50%",
        borderRadius: theme.radius.sm,
        backgroundColor: theme.colors.border.medium,
    },
});
