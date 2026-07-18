import Ionicons from "@react-native-vector-icons/ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import Screen from "@/components/layout/Screen";
import Card from "@/components/cards/Card";
import AddToCartButton from "@/components/buttons/AddToCartButton";
import { notifications } from "../../../dummy/notifications";
import { theme } from "@/themes";

/**
 * A suggested item attached to a notification. This uses the same shape the
 * cart expects, so it can be reused directly by the shared AddToCartButton.
 */
const SUGGESTED_ITEM = {
  id: "notif-suggested-1",
  name: "Margherita Pizza",
  price: 299,
  image:
    "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400",
  restaurantId: "r-pizza-palace",
  restaurantName: "Pizza Palace",
};

export default function NotificationDetailScreen() {
  const router = useRouter();

  // Read the dynamic `id` route param (e.g. /notification/1)
  const { id } = useLocalSearchParams<{ id: string }>();

  // Look up the notification from the dummy list.
  const notification = notifications.find((n) => n.id === id);

  // Fallback when the notification cannot be found.
  if (!notification) {
    return (
      <Screen>
        <View style={styles.header}>
          <Pressable style={styles.back} onPress={router.back} hitSlop={8}>
            <Ionicons
              name="arrow-back"
              size={22}
              color={theme.colors.text.primary}
            />
          </Pressable>
          <Text style={styles.headerTitle}>Notification</Text>
        </View>

        <View style={styles.empty}>
          <Text style={styles.emptyText}>Notification not found.</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      {/* Header with back button */}
      <View style={styles.header}>
        <Pressable style={styles.back} onPress={router.back} hitSlop={8}>
          <Ionicons
            name="arrow-back"
            size={22}
            color={theme.colors.text.primary}
          />
        </Pressable>
        <Text style={styles.headerTitle}>Notification</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Notification hero: icon + title + time */}
        <View style={styles.hero}>
          <View style={styles.iconContainer}>
            <Ionicons
              name={notification.icon}
              size={28}
              color={theme.colors.primary[500]}
            />
          </View>

          <Text style={styles.title}>{notification.title}</Text>
          <Text style={styles.time}>{notification.time}</Text>
        </View>

        {/* Full description */}
        <Text style={styles.description}>{notification.description}</Text>

        {/* Suggested item, laid out like a CartItemCard (image + info + price),
            with the shared AddToCartButton so add / increment / decrement all
            work from here too. */}
        <Text style={styles.sectionTitle}>You might also like</Text>

        <Card>
          <View style={styles.itemRow}>
            <Image
              source={{ uri: SUGGESTED_ITEM.image }}
              style={styles.itemImage}
              resizeMode="cover"
            />

            <View style={styles.itemInfo}>
              <Text numberOfLines={1} style={styles.itemName}>
                {SUGGESTED_ITEM.name}
              </Text>

              <Text numberOfLines={1} style={styles.itemRestaurant}>
                {SUGGESTED_ITEM.restaurantName}
              </Text>

              <Text style={styles.itemPrice}>₹{SUGGESTED_ITEM.price}</Text>
            </View>
          </View>

          {/* Shared control: renders "Add To Cart" then a "- qty +" stepper */}
          <View style={styles.cartAction}>
            <AddToCartButton variant="full" item={SUGGESTED_ITEM} />
          </View>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[3],
    paddingHorizontal: theme.layout.screenPadding,
    paddingVertical: theme.spacing[3],
  },

  back: {
    width: 42,
    height: 42,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.secondary,
    justifyContent: "center",
    alignItems: "center",
  },

  headerTitle: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
  },

  content: {
    padding: theme.layout.screenPadding,
    paddingBottom: theme.spacing[10],
  },

  hero: {
    alignItems: "center",
    marginTop: theme.spacing[4],
  },

  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[50],
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    marginTop: theme.spacing[4],
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size["2xl"],
    color: theme.colors.text.primary,
    textAlign: "center",
  },

  time: {
    marginTop: 4,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.tertiary,
  },

  description: {
    marginTop: theme.spacing[5],
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.base,
    lineHeight: theme.typography.lineHeight.base,
    color: theme.colors.text.secondary,
    textAlign: "center",
  },

  sectionTitle: {
    marginTop: theme.spacing[8],
    marginBottom: theme.spacing[3],
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
  },

  itemRow: {
    flexDirection: "row",
    gap: theme.spacing[3],
  },

  itemImage: {
    width: 90,
    height: 90,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.info[50],
  },

  itemInfo: {
    flex: 1,
    justifyContent: "center",
  },

  itemName: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },

  itemRestaurant: {
    marginTop: 4,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },

  itemPrice: {
    marginTop: theme.spacing[2],
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.primary[500],
  },

  cartAction: {
    marginTop: theme.spacing[4],
  },

  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.secondary,
  },
});
