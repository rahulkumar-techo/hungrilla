import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { theme } from "@/themes";
import { Image } from "expo-image";

const blurhash =
  '|rF?hV%2WCj[ayj[a|j[az_NaeWBj@ayfRayfQfQM{M|azj[azf6fQfQfQIpWXofj[ayj[j[fQayWCoeoeaya}j[ayfQa{oLj?j[WVj[ayayj[fQoff7azayj[ayj[j[ayofayayayj[fQj[ayayj[ayfjj[j[ayjuayj[';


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

  console.log(item)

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
        { bottom: insets.bottom + 72 },
        animatedStyle,
      ]}
    >
      <Pressable style={styles.content} onPress={handleSeeCart}>
        {item.image ? (
          <Image
            source={item.image ?? ""}
            style={styles.image}
            contentFit="cover"
            transition={1000}
            placeholder={{ blurhash }}
          />
        ) : (
          <View style={styles.imagePlaceholder} />
        )}

        <View style={styles.details}>
          <Text numberOfLines={1} style={styles.name}>
            {item.name}
          </Text>

          <Text style={styles.subtitle}>
            Added to cart • Qty {item.quantity}
          </Text>
        </View>

        <View style={styles.right}>
          <Text style={styles.price}>
            ₹{item.price * item.quantity}
          </Text>

          <Text style={styles.action}>
            View Cart →
          </Text>
        </View>
      </Pressable>

      <Pressable
        onPress={onClose}
        hitSlop={12}
        style={styles.close}
      >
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
    flexDirection: "row",
    alignItems: "center",

    padding: 14,

    backgroundColor: theme.colors.surface.primary,

    borderRadius: 18,

    ...theme.shadow.lg,

    zIndex: theme.zIndex.modal,
  },

  content: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },

  image: {
    width: 56,
    height: 56,
    borderRadius: 14,
  },

  imagePlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: theme.colors.surface.secondary,
  },

  details: {
    flex: 1,
    marginLeft: 12,
  },

  name: {
    fontSize: 16,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },

  subtitle: {
    marginTop: 4,
    fontSize: 13,
    color: theme.colors.text.secondary,
  },

  right: {
    alignItems: "flex-end",
    marginLeft: 12,
  },

  price: {
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },

  action: {
    marginTop: 6,
    fontSize: 13,
    color: theme.colors.primary[500],
    fontFamily: theme.typography.family.semiBold,
  },

  close: {
    marginLeft: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  closeText: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
});
