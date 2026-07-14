import { useEffect } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { theme } from "@/themes";

export interface CartNotificationProps {
  item: {
    id: string;
    name: string;
    price: number;
    image?: string;
    quantity: number;
  } | null;
  onClose: () => void;
}

export default function CartNotification({
  item,
  onClose,
}: CartNotificationProps) {
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(80);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (item) {
      translateY.value = withSpring(0, { damping: 16, stiffness: 180 });
      opacity.value = withSpring(1, { damping: 16 });
    } else {
      translateY.value = withSpring(80, { damping: 16 });
      opacity.value = withSpring(0, { damping: 16 });
    }
  }, [item, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  if (!item) return null;

  const handleSeeCart = () => {
    onClose();
    router.push("/(tabs)/cart");
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          bottom: insets.bottom + 64 + 8,
        },
        animatedStyle,
      ]}
    >
      <Pressable style={styles.content} onPress={handleSeeCart}>
        {item.image && (
          <Image
            source={{ uri: item.image }}
            style={styles.image}
            resizeMode="cover"
          />
        )}
        <View style={styles.textContainer}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.seeCart}>See Cart</Text>
        </View>
      </Pressable>

      <Pressable style={styles.closeBtn} onPress={onClose} hitSlop={8}>
        <Text style={styles.closeText}>✕</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: theme.layout.screenPadding,
    right: theme.layout.screenPadding,
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: theme.spacing[3],
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[3],
    ...theme.shadow.md,
    zIndex: theme.zIndex.modal,
  },
  content: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[3],
  },
  image: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.info[50],
  },
  textContainer: {
    flex: 1,
  },
  name: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },
  seeCart: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.xs,
    color: theme.colors.primary[500],
    marginTop: 2,
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.pressed,
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    fontWeight: "600",
  },
});
