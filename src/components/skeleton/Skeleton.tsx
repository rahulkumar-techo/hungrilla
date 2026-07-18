import { memo } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";

import { theme } from "@/themes";


interface SkeletonProps {
    width?: number | string;
    height: number;
    borderRadius?: number;
    style?: StyleProp<ViewStyle>;
}

const Skeleton = ({
    width = "100%",
    height,
    borderRadius = theme.radius.md,
    style,
}: SkeletonProps) => {
    return (
        <View
            style={[
                styles.container,
                {
                    width: width as any,
                    height: height as any,
                    borderRadius,
                },
                style,
            ]}
        />
    );
};

export default memo(Skeleton);

const styles = StyleSheet.create({
    container: {
        backgroundColor: theme.colors.border.medium,
    },
});