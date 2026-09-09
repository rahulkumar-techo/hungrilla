import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "@react-native-vector-icons/ionicons";

import AddMenuBtn from "@/components/buttons/AddMenuBtn";
import Screen from "@/components/layout/Screen";
import MenuDetailsSkeleton from "@/components/skeleton/MenuDetailsSkeleton";
import CartAnimation from "@/components/ui/CartAnimation";
import MenuDetailsFooter from "@/components/footers/MenuDetailsFooter";
import { useMenu } from "@/features/menus";
import RestaurantBanner from "@/features/restaurant/components/RestaurantBanner";
import RestaurantDetailsItems from "@/features/restaurant/components/RestaurantDetailsItems";
import RestaurantMenusSection from "@/features/restaurant/components/RestaurantMenusSection";
import {
  useRestaurantDetails,
  useRestaurantMenus,
} from "@/features/restaurant/hook/useRestaurantQuery";
import ReviewCard from "@/features/review/components/ReviewCard";
import { ReviewScoreBanner } from "@/features/review/components/ReviewScoreBanner";
import { useRestaurantReviews } from "@/features/review/hooks/useReview.hook";
import { useCart } from "@/store/cart.store";
import { useFavorites, type FavoritesState } from "@/store/favorites.store";
import { theme } from "@/themes";

type TabType = "menu" | "reviews" | "photos" | "info";

export default function MenuDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabType>("menu");

  // Read the dynamic `id` route param (e.g. /menu/12)
  const { id } = useLocalSearchParams<{ id: string }>();

  // Fetch the menu details for the given id
  const { data: menu, isLoading } = useMenu(Number(id));
  const available = menu?.isAvailable && menu.stock > 0;

  const restaurantId = menu?.restaurantId ?? "";

  const { data: rest_details } = useRestaurantDetails(restaurantId);
  console.log('restDetaisl',rest_details)
  const { data: rest_menus, isLoading: isLoadingRestaurantMenus } =
    useRestaurantMenus(restaurantId);
  const { data: reviewData } = useRestaurantReviews(restaurantId, {
    enabled: !!restaurantId,
  });

  // const isFavorite = useFavorites((s: FavoritesState) =>
  //   s.itemIds.includes(Number(id))
  // );
  const toggleFavorite = useFavorites((s) => s.toggleFavorite);

  const items = useCart((s) => s.items) ?? [];
  const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);

  const menus = rest_menus?.items ? rest_menus.items : [];
  const filterItems = menus.filter((item) => item.id.toString() !== id);

  const reviews = reviewData?.reviews ?? [];
  const totalReviews = reviews.length;
  const avgRating =
    totalReviews > 0
      ? (
          reviews.reduce((acc, r) => acc + (r.rating || 0), 0) / totalReviews
        ).toFixed(1)
      : "0";

  if (isLoading || !menu) {
    return (
      <Screen>
        <MenuDetailsSkeleton />
      </Screen>
    );
  }

  const isVeg = menu.vegOrNonVeg === "Veg";

  const tabs: { id: TabType; label: string }[] = [
    { id: "menu", label: "Menu" },
    { id: "info", label: "Info" },
  ];

  return (
    <Screen
      safeArea={[]}
      style={{ marginTop: 0 }}
      horizontalPadding={false}
    >
      {/* Floating Top Header Bar */}
      <View
        style={[
          styles.floatingHeader,
          { top: insets.top ? insets.top + 8 : 16 },
        ]}
      >
        {/* Back Button (Top Left) */}
        <Pressable
          style={styles.floatingCircleBtn}
          onPress={router.back}
          hitSlop={8}
        >
          <Ionicons
            name="chevron-back"
            size={22}
            color={theme.colors.text.primary}
          />
        </Pressable>

        {/* Action Buttons (Top Right: Favorite & Options) */}
        <View style={styles.floatingRightRow}>
         {/* <Pressable
            style={styles.floatingCircleBtn}
            onPress={() => toggleFavorite(Number(id))}
            hitSlop={8}
          >
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={20}
              color={
                isFavorite ? theme.colors.favorite : theme.colors.text.primary
              }
            />
          </Pressable>  */}

          <Pressable style={styles.floatingCircleBtn} hitSlop={8}>
            <Ionicons
              name="ellipsis-vertical"
              size={20}
              color={theme.colors.text.primary}
            />
          </Pressable>
        </View>
      </View>

      <CartAnimation
        count={totalQty}
        onPress={() => router.push("/(tabs)/cart" as any)}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 1. Full Hero Image */}
        <View style={styles.heroContainer}>
          <Image
            source={{ uri: menu.image }}
            alt={menu.name}
            cachePolicy="memory-disk"
            contentFit="cover"
            style={styles.heroImage}
            transition={150}
          />
        </View>

        {/* 2. Overlapping Restaurant Details Banner */}
        <RestaurantBanner
          name={rest_details?.restaurant?.name || `No Name found`}
          logo={
            rest_details?.restaurant?.logo ||
            "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=300&auto=format&fit=crop"
          }
          cuisines={
            rest_details?.restaurant?.cuisineTypes ||
            "Biryani, North Indian, Chinese"
          }
          deliveryTime={rest_details?.restaurant?.avgDeliveryTime || "0 mins"}
          // distance="2.5 km"
          priceTier={`Minimum Order Ammount :${rest_details?.restaurant?.minOrderAmount}`||'0'}
        />

        {/* Main Content Area */}
        <View style={styles.content}>
          {/* 3. Rating Score Breakdown Banner (Tappable to view all reviews) */}
          <Pressable
            style={styles.ratingCardPressable}
            onPress={() =>
              router.push(`/reviews?restaurantId=${restaurantId}` as any)
            }
          >
            <ReviewScoreBanner
              avgRating={avgRating}
              totalReviews={totalReviews > 0 ? totalReviews : 0}
              reviews={reviews}
            />
          </Pressable>

          {/* 4. Customer Highlights / Love Callout Banner */}
          <View style={styles.highlightBanner}>
            <Text style={styles.highlightText}>
              Customers love the <Text style={styles.boldText}>Biryani & Butter Chicken</Text> and the <Text style={styles.boldText}>packaging</Text> is always great.
            </Text>
            <Text style={styles.highlightEmoji}>😍</Text>
          </View>

          {/* 5. Horizontal Tab Navigation Bar */}
          <View style={styles.tabBar}>
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  style={[styles.tabItem, isActive && styles.tabItemActive]}
                  onPress={() => {
                    if (tab.id === "reviews") {
                      router.push(`/reviews?restaurantId=${restaurantId}` as any);
                    } else {
                      setActiveTab(tab.id);
                    }
                  }}
                >
                  <Text
                    style={[styles.tabText, isActive && styles.tabTextActive]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* 6. Active Tab Content */}
          {activeTab === "menu" && (
            <View style={styles.tabContent}>
              {/* Section Heading: Recommended */}
              <Text style={styles.sectionHeading}>Recommended</Text>

              {/* Current Featured Item Card */}
              <View style={styles.featuredItemCard}>
                <View style={styles.featuredItemLeft}>
                  {/* Veg / Non-Veg Indicator Icon & Bestseller Tag */}
                  <View style={styles.tagRow}>
                    <View
                      style={[
                        styles.vegIconBox,
                        {
                          borderColor: isVeg
                            ? theme.colors.success[500]
                            : theme.colors.danger[500],
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.vegIconDot,
                          {
                            backgroundColor: isVeg
                              ? theme.colors.success[500]
                              : theme.colors.danger[500],
                          },
                        ]}
                      />
                    </View>
                    <View style={styles.bestsellerTag}>
                      <Text style={styles.bestsellerText}>Bestseller</Text>
                    </View>
                  </View>

                  {/* Title & Description */}
                  <Text style={styles.itemTitle}>{menu.name}</Text>
                  <Text style={styles.itemDescription} numberOfLines={2}>
                    {menu.description}
                  </Text>

                  {/* Price & Add Button Row */}
                  <View style={styles.itemBottomRow}>
                    <Text style={styles.itemPrice}>₹{menu.price}</Text>
                    <AddMenuBtn item={menu} available={available} layout="inline" />
                  </View>
                </View>

                {/* Right: Featured Food Image */}
                <View style={styles.featuredItemRight}>
                  <Image
                    source={{ uri: menu.image }}
                    style={styles.featuredImage}
                    contentFit="cover"
                    transition={150}
                  />
                </View>
              </View>

              {/* Other Restaurant Menu Items */}
              {isLoadingRestaurantMenus ? (
                <ActivityIndicator
                  size="small"
                  color={theme.colors.primary[500]}
                  style={{ marginTop: 20 }}
                />
              ) : (
                <RestaurantMenusSection menus={filterItems ?? []} />
              )}
            </View>
          )}

          {activeTab === "info" && (
            <View style={styles.tabContent}>
              <Text style={styles.sectionHeading}>About the Restaurant</Text>
              {rest_details?.restaurant && (
                <RestaurantDetailsItems restaurant={rest_details.restaurant} />
              )}
              <View style={styles.descriptionBox}>
                <Text style={styles.infoDescText}>
                  {rest_details?.restaurant?.description ||
                    menu.description ||
                    "Authentic delicacies made with fresh ingredients and traditional recipes."}
                </Text>
              </View>
            </View>
          )}

        </View>

        {/* Footer */}
        <MenuDetailsFooter
          restaurantName={rest_details?.restaurant?.name || "Paradise Biryani"}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: theme.spacing[8],
  },
  heroContainer: {
    width: "100%",
    height: 270,
    backgroundColor: theme.colors.surface.disabled,
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  floatingHeader: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 50,
  },
  floatingCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.full,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  floatingRightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  content: {
    paddingHorizontal: theme.spacing[4],
    paddingTop: theme.spacing[2],
    gap: theme.spacing[3],
  },
  ratingCardPressable: {
    paddingVertical: theme.spacing[1],
  },
  highlightBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FEF3C7",
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[3],
    gap: theme.spacing[2],
  },
  highlightText: {
    flex: 1,
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.regular,
    color: "#78350F",
    lineHeight: 18,
  },
  boldText: {
    fontFamily: theme.typography.family.bold,
    color: "#92400E",
  },
  highlightEmoji: {
    fontSize: 22,
  },
  tabBar: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
    marginTop: theme.spacing[1],
  },
  tabItem: {
    paddingVertical: theme.spacing[3],
    marginRight: theme.spacing[5],
    position: "relative",
  },
  tabItemActive: {
    borderBottomWidth: 2.5,
    borderBottomColor: theme.colors.primary[500],
  },
  tabText: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.tertiary,
  },
  tabTextActive: {
    color: theme.colors.primary[500],
    fontFamily: theme.typography.family.bold,
  },
  tabContent: {
    gap: theme.spacing[3],
    paddingTop: theme.spacing[2],
  },
  sectionHeading: {
    fontSize: theme.typography.size.base,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  featuredItemCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: theme.spacing[3],
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    gap: theme.spacing[3],
  },
  featuredItemLeft: {
    flex: 1,
    justifyContent: "space-between",
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  vegIconBox: {
    width: 14,
    height: 14,
    borderWidth: 1.5,
    borderRadius: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  vegIconDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  bestsellerTag: {
    backgroundColor: theme.colors.primary[50],
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: theme.radius.xs,
  },
  bestsellerText: {
    fontSize: 10,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.primary[600],
  },
  itemTitle: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginTop: 2,
  },
  itemDescription: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    lineHeight: 16,
    marginTop: 3,
  },
  itemBottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: theme.spacing[2],
  },
  itemPrice: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  featuredItemRight: {
    width: 96,
    height: 96,
    borderRadius: theme.radius.md,
    overflow: "hidden",
  },
  featuredImage: {
    width: "100%",
    height: "100%",
    borderRadius: theme.radius.md,
  },
  descriptionBox: {
    backgroundColor: theme.colors.background.secondary,
    padding: theme.spacing[3],
    borderRadius: theme.radius.md,
  },
  infoDescText: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    lineHeight: 18,
  },
  photosGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing[2],
  },
  photoGridItem: {
    width: "31%",
    aspectRatio: 1,
    borderRadius: theme.radius.sm,
  },
});