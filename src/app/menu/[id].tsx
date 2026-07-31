import Ionicons from "@react-native-vector-icons/ionicons";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import Screen from "@/components/layout/Screen";
import MenuDetailsSkeleton from "@/components/skeleton/MenuDetailsSkeleton";
import AddMenuBtn from "@/components/buttons/AddMenuBtn";
import { useAddToCart } from "@/features/cart/hooks/useAddToCart";
import { useMenu } from "@/features/menus";
import RestaurantDetailsItems from "@/features/restaurant/components/RestaurantDetailsItems";
import RestaurantMenusSection from "@/features/restaurant/components/RestaurantMenusSection";
import { useRestaurantDetails, useRestaurantMenus } from "@/features/restaurant/hook/useRestaurantQuery";
import { getItemCount, useCart } from "@/store/cart.store";
import { theme } from "@/themes";

export default function MenuDetailsScreen() {
  const router = useRouter();

  // Read the dynamic `id` route param (e.g. /menu/12)
  const { id } = useLocalSearchParams<{ id: string }>();

  // Fetch the menu details for the given id
  const { data: menu, isLoading } = useMenu(Number(id));
  const available = menu?.isAvailable && menu.stock > 0;

  const restaurantId = menu?.restaurantId ?? null;

  // Cart actions and the live quantity of this item already in the cart.
  const updateQuantity = useCart((s) => s.updateQuantity);
  const inCart = useCart((s) => (menu ? getItemCount(s, String(menu.id)) : 0));

  const { data: rest_details } = useRestaurantDetails(restaurantId);
  const { data: rest_menus, isLoading: isLoadingRestaurantMenus } = useRestaurantMenus(restaurantId);
  const { handleAdd } = useAddToCart();

  // console.log(JSON.stringify(rest_menus,null,2))

  // Show a loading skeleton while the request is in flight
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
  const increment = () => {
    if (inCart === 0) {
      handleAdd({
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

  return (
    <Screen safeArea={["bottom"]} style={{ marginTop: 0 }} horizontalPadding={false}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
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
          <Pressable style={styles.back} onPress={router.back}>
            <Ionicons name="arrow-back" size={22} color={theme.colors.text.primary} />
          </Pressable>

          {/* Veg (green) or Non-Veg (red) badge */}
          <View
            style={[
              styles.vegBadge,
              {
                backgroundColor:
                  menu.vegOrNonVeg === "Veg" ? theme.colors.success[500] : theme.colors.danger[500],
              },
            ]}
          >
            <Text style={styles.vegText}>{menu.vegOrNonVeg}</Text>
          </View>
        </View>

        {/* Main details section */}
        <View style={styles.content}>
          {/* Name and price row */}
          <View style={styles.row}>
            <Text style={styles.name}>{menu.name}</Text>
            <Text style={styles.price}>₹{menu.price}</Text>
          </View>

          {/* Rating/category on the left, add-to-cart control on the right */}
          <View style={styles.keepSpace}>
            <View style={styles.ratingRow}>
              <Ionicons name="star" color={theme.colors.rating} size={18} />

              {/* Guard against a missing rating to avoid a runtime crash */}
              <Text style={styles.rating}>{(menu.rating ?? 0).toFixed(1)}</Text>

              <Text style={styles.dot}>•</Text>

              <Text style={styles.category}>{menu.category}</Text>
            </View>

            <AddMenuBtn item={menu} available={available} layout="inline" />
          </View>

          {/* Description section */}
          <View style={styles.section}>
            <Text style={styles.title}>Description</Text>
            <Text style={styles.description}>{menu.description}</Text>
          </View>

          {rest_details && <RestaurantDetailsItems restaurant={rest_details.restaurant ?? null} />}

          {/* Availability / stock section */}
          <View style={styles.section}>
            <Text style={styles.title}>Availability</Text>

            {/* Green text when in stock, red when out of stock */}
            <Text
              style={[
                styles.stock,
                {
                  color: menu.isAvailable ? theme.colors.success[500] : theme.colors.danger[500],
                },
              ]}
            >
              {menu.isAvailable ? `In Stock (${menu.stock})` : "Out of Stock"}
            </Text>
          </View>

          {

            isLoadingRestaurantMenus ? <ActivityIndicator size={50} /> : <RestaurantMenusSection menus={rest_menus?.items ?? []} />
          }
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

  keepSpace: {
    width: "100%",
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  imageContainer: {
    position: "relative",
    overflow: "hidden",
    borderBottomLeftRadius: theme.radius.xl,
    borderBottomRightRadius: theme.radius.xl,
  },

  image: {
    width: "100%",
    height: 320,
    borderBottomLeftRadius: theme.radius.xl,
    borderBottomRightRadius: theme.radius.xl,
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

  vegBadge: {
    position: "absolute",
    left: theme.spacing[3],
    top: theme.spacing[3],
    borderRadius: theme.radius.full,
    paddingHorizontal: theme.spacing[2],
    paddingVertical: 4,
  },

  vegText: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.xs,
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

  scrollContent: {
    paddingBottom: 150, // leave space for the bottom bar
  },
});