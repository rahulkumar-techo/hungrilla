import { StyleSheet, View } from "react-native";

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
  return (
    <View
      style={[
        styles.skeleton,
        {
          width: width as any,
          height: height as any,
          borderRadius: radius,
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