import { theme } from "@/themes";
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { memo, useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from "react-native-reanimated";

export type IconTypes = React.ComponentProps<typeof Ionicons>["name"];

interface DropdownProps {
  header?: React.ReactNode;
  title?: string;
  leftIcon?: IconTypes;
  children: React.ReactNode;
}

function SmoothDropdownComponent({
  header,
  title,
  leftIcon,
  children,
}: DropdownProps) {
  const [expanded, setExpanded] = useState(false);

  const progress = useSharedValue(0);

const toggleDropdown = useCallback(() => {
    const next = !expanded;

    setExpanded(next);

    progress.value = withTiming(next ? 1 : 0, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
    });
  }, [expanded]); // eslint-disable-line react-hooks/exhaustive-deps

  const arrowStyle = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: `${interpolate(progress.value, [0, 1], [0, 180])}deg`,
      },
    ],
  }));

  return (
    <View style={styles.container}>
<Pressable
  style={styles.header}
  onPress={toggleDropdown}
>
  {header ?? (
    <View style={styles.leftHeader}>
      {leftIcon && (
        <Ionicons
          name={leftIcon}
          size={22}
          color={theme.colors.text.primary}
          style={styles.leftIcon}
        />
      )}

      <Text style={styles.title}>{title}</Text>
    </View>
  )}

  <Animated.View style={arrowStyle}>
    <Ionicons
      name="chevron-down"
      size={20}
      color={theme.colors.text.secondary}
    />
  </Animated.View>
</Pressable>

      {expanded && (
        <Animated.View
          layout={LinearTransition.springify()
            .damping(18)
            .stiffness(180)}
          entering={FadeIn.duration(180)}
          exiting={FadeOut.duration(120)}
          style={styles.content}
        >
          {children}
        </Animated.View>
      )}
    </View>
  );
}

export const SmoothDropdown = memo(SmoothDropdownComponent);

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border.light,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: theme.spacing[3],
    paddingHorizontal: theme.spacing[1],
  },

  leftHeader: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  leftIcon: {
    marginRight: theme.spacing[3],
  },

  title: {
    flex: 1,
    fontSize: theme.typography.size.base,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },

  content: {
    paddingBottom: theme.spacing[4],
  },
});