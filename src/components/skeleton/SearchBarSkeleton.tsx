import { View, StyleSheet } from "react-native";

import Skeleton from "./Skeleton";
import { theme } from "@/themes";

const SearchBarSkeleton = () => {
    return (
        <View style={styles.container}>
            <Skeleton width="100%" height={56} borderRadius={theme.radius.full} />
            <Skeleton width={56} height={56} borderRadius={theme.radius.full} />
        </View>
    );
};

export default SearchBarSkeleton;

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        gap: theme.spacing[3],
        marginVertical: theme.spacing[4],
    },
});
