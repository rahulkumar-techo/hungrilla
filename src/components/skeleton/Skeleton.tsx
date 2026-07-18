import { memo, useEffect } from "react";
import { StyleProp, StyleSheet, ViewStyle } from "react-native";
import Animated, {
    Easing,
    interpolate,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from "react-native-reanimated";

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
    const progress = useSharedValue(0);

    useEffect(() => {
        progress.value = withRepeat(
            withTiming(1, {
                duration: 900,
                easing: Easing.inOut(Easing.ease),
            }),
            -1,
            true
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: interpolate(progress.value, [0, 1], [0.45, 1]),
    }));

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    width: width as any,
                    height: height as any,
                    borderRadius,
                },
                animatedStyle,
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