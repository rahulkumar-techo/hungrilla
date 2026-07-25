import Ionicons from "@react-native-vector-icons/ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Image } from "expo-image";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Screen from "@/components/layout/Screen";
import { useMenu } from "@/features/menus";
import { theme } from "@/themes";
import MenuDetailsSkeleton from "@/components/skeleton/MenuDetailsSkeleton";
import { getItemCount, useCart } from "@/store/cart.store";

export default function MenuDetailsScreen() {
  const router = useRouter();

  // Read the dynamic `id` route param (e.g. /menu/12)
  const { id } = useLocalSearchParams<{
    id: string;
  }>();

  // Fetch the menu details for the given id
  const { data: menu, isLoading } = useMenu(Number(id));

  // Cart actions and the live quantity of this item already in the cart.
  // The stepper below is driven directly by this value (starts at 0).
  const addItem = useCart((s) => s.addItem);
  const updateQuantity = useCart((s) => s.updateQuantity);
  const inCart = useCart((s) => (menu ? getItemCount(s, String(menu.id)) : 0));

  // Show a loading spinner while the request is in flight
  if (isLoading) {
    return (
      <Screen>
        <MenuDetailsSkeleton />
      </Screen>
    );
  }

  // Handle the case where no menu was found for this id
  if (!menu) {
    return (
      <Screen>
        <View style={styles.loader}>
          <Text>Menu not found.</Text>
        </View>
      </Screen>
    );
  }

  // Stepper controls that operate directly on the cart.
  // `+` adds the item (or increments it); `-` decrements and removes it at 0.
  const increment = () => {
    if (inCart === 0) {
      addItem({
        id: String(menu.id),
        name: menu.name,
        price: menu.price,
        image: menu.image,
        restaurantId: menu.restaurantId,
        restaurantName: menu.restaurantId || "Restaurant",
      });
    } else {
      updateQuantity(String(menu.id), inCart + 1);
    }
  };

  // `updateQuantity` removes the item automatically when quantity reaches 0.
  const decrement = () => {
    if (inCart > 0) {
      updateQuantity(String(menu.id), inCart - 1);
    }
  };

  // Running total already in the cart, shown on the button.
  const cartTotalPrice = inCart * menu.price;

  return (
    <Screen>
       <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero image with overlaid back button and veg/non-veg badge */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: menu.image }}
            alt={menu.name}
            cachePolicy="memory-disk"
            contentFit="cover"
            style={styles.image}
            transition={120}
          />

          {/* Back navigation button */}
          <Pressable
            style={styles.back}
            onPress={router.back}
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color={theme.colors.text.primary}
            />
          </Pressable>

          {/* Veg (green) or Non-Veg (red) badge */}
          <View
            style={[
              styles.vegBadge,
              {
                backgroundColor:
                  menu.vegOrNonVeg === "Veg"
                    ? theme.colors.success[500]
                    : theme.colors.danger[500],
              },
            ]}
          >
            <Text style={styles.vegText}>
              {menu.vegOrNonVeg}
            </Text>
          </View>
        </View>

        {/* Main details section */}
        <View style={styles.content}>
          {/* Name and price row */}
          <View style={styles.row}>
            <Text style={styles.name}>
              {menu.name}
            </Text>

            <Text style={styles.price}>
              ₹{menu.price}
            </Text>
          </View>

          {/* Rating and category row */}
          <View style={styles.ratingRow}>
            <Ionicons
              name="star"
              color={theme.colors.rating}
              size={18}
            />

            {/* Guard against a missing rating to avoid a runtime crash */}
            <Text style={styles.rating}>
              {(menu.rating ?? 0).toFixed(1)}
            </Text>

            <Text style={styles.dot}>•</Text>

            <Text style={styles.category}>
              {menu.category}
            </Text>
          </View>

          {/* Description section */}
          <View style={styles.section}>
            <Text style={styles.title}>
              Description
            </Text>

            <Text style={styles.description}>
              {menu.description}
            </Text>
          </View>

          {/* Availability / stock section */}
          <View style={styles.section}>
            <Text style={styles.title}>
              Availability
            </Text>

            {/* Green text when in stock, red when out of stock */}
            <Text
              style={[
                styles.stock,
                {
                  color: menu.isAvailable
                    ? theme.colors.success[500]
                    : theme.colors.danger[500],
                },
              ]}
            >
              {menu.isAvailable
                ? `In Stock (${menu.stock})`
                : "Out of Stock"}
            </Text>
          </View>


          {/* Cart controls: a "- quantity +" stepper (bound to the cart) with
              an "Add to Cart" button stacked vertically underneath it. */}
          <View style={styles.cartAction}>
            {/* Quantity stepper reflecting the live cart quantity. At 1 the
                minus button becomes a remove (trash) action. */}
            <View style={styles.stepper}>
              <Pressable
                style={styles.stepBtn}
                onPress={decrement}
                hitSlop={8}
                disabled={inCart === 0}
              >
                <Ionicons
                  name={inCart === 1 ? "trash-outline" : "remove"}
                  size={22}
                  color={
                    inCart === 0
                      ? theme.colors.text.disabled
                      : theme.colors.primary[500]
                  }
                />
              </Pressable>

              <Text style={styles.stepQuantity}>{inCart}</Text>

              <Pressable
                style={styles.stepBtn}
                onPress={increment}
                hitSlop={8}
              >
                <Ionicons
                  name="add"
                  size={22}
                  color={theme.colors.primary[500]}
                />
              </Pressable>
            </View>

            {/* Add to cart / go to cart button showing how much is added */}
            <Pressable
              style={styles.addBtn}
              onPress={inCart === 0 ? increment : () => router.push("/(tabs)/cart")}
            >
              <Ionicons
                name="cart-outline"
                size={20}
                color={theme.colors.white}
              />
              <Text style={styles.addBtnText}>
                {inCart > 0
                  ? `Go to Cart • ${inCart} added (₹${cartTotalPrice})`
                  : "Add to Cart"}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  imageContainer: {
    position: "relative",
  },

  image: {
    width: "100%",
    height: 320,
  },

  back: {
    position: "absolute",
    top: 50,
    left: 20,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: theme.colors.white,
    justifyContent: "center",
    alignItems: "center",
  },

  badge: {
    position: "absolute",
    right: 20,
    top: 50,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  vegText: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.xs,
  },

  vegBadge: {
    position: "absolute",
    left: theme.spacing[3],
    top: theme.spacing[3],
    borderRadius: theme.radius.full,
    paddingHorizontal: theme.spacing[2],
    paddingVertical: 4,
  },

  content: {
    padding: theme.layout.screenPadding,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  name: {
    flex: 1,
    fontSize: 28,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },

  price: {
    fontSize: 28,
    color: theme.colors.primary[500],
    fontFamily: theme.typography.family.bold,
  },

  ratingRow: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  rating: {
    fontFamily: theme.typography.family.medium,
  },

  dot: {
    color: theme.colors.text.secondary,
  },

  category: {
    color: theme.colors.primary[500],
    fontFamily: theme.typography.family.medium,
  },

  section: {
    marginTop: 28,
  },

  title: {
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    marginBottom: 8,
  },

  description: {
    lineHeight: 24,
    color: theme.colors.text.secondary,
  },

  stock: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: 16,
  },

  cartAction: {
    marginTop: 40,
    marginBottom: 30,
    gap: theme.spacing[3],
  },

  stepper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    gap: theme.spacing[5],
    backgroundColor: theme.colors.primary[50],
    borderRadius: theme.radius.full,
    paddingHorizontal: theme.spacing[3],
    height: 52,
  },

  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.white,
    justifyContent: "center",
    alignItems: "center",
  },

  stepQuantity: {
    minWidth: 32,
    textAlign: "center",
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.xl,
    color: theme.colors.text.primary,
  },

  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing[2],
    height: theme.button.height.lg,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[500],
  },

  addBtnText: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
  },
});
