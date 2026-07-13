import {
  Animated,
  StyleSheet,
  View,
} from "react-native";
import {
  useEffect,
  useRef,
} from "react";

import { theme } from "@/themes";

interface SkeletonProps {
  width?: number | string;
  height?: number;
  radius?: number;
}

export default function Skeleton({
  width = "100%",
  height = 16,
  radius = theme.radius.md,
}: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width: width as any,
          height: height as any,
          borderRadius: radius,
          opacity,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: theme.colors.border.medium,
  },
});