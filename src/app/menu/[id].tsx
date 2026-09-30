import Ionicons from "@react-native-vector-icons/ionicons";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTransitionLock } from "@/hooks/native-performace/useTransitionLock";
import AddMenuBtn from "@/components/buttons/AddMenuBtn";
import MenuDetailsFooter from "@/components/footers/MenuDetailsFooter";
import Screen from "@/components/layout/Screen";
import MenuDetailsSkeleton from "@/components/skeleton/MenuDetailsSkeleton";
import CartAnimation from "@/components/ui/CartAnimation";
import { MenuItemCustomizationModal, useMenu } from "@/features/menus";
import { RestaurantBanner } from "@/features/restaurant/components/RestaurantBanner";
import RestaurantDetailsItems from "@/features/restaurant/components/RestaurantDetailsItems";
import RestaurantMenusSection from "@/features/restaurant/components/RestaurantMenusSection";
import {
  useRestaurantDetails,
  useRestaurantMenus,
} from "@/features/restaurant/hook/useRestaurantQuery";
import { ReviewCard } from "@/features/review/components/ReviewCard";
import { ReviewScoreBanner } from "@/features/review/components/ReviewScoreBanner";
import { WriteReviewModal } from "@/features/review/components/WriteReviewModal";
import {
  useCanReviewRestaurant,
  useRestaurantReviews,
} from "@/features/review/hooks/useReview.hook";
import { useCart } from "@/store/cart.store";
import { theme } from "@/themes";
import { useDeviceType } from "@/hooks/useDeviceType";

type TabType = "menu" | "reviews" | "photos" | "info";

export default function MenuDetailsScreen() {
  const router = useRouter();
  const { isTablet, isDesktop } = useDeviceType();
  const insets = useSafeAreaInsets();
  const isTransitionComplete = useTransitionLock();
  const [activeTab, setActiveTab] = useState<TabType>("menu");
  const [searchQuery, setSearchQuery] = useState("");
  const [customizationVisible, setCustomizationVisible] = useState(false);
  const [writeReviewVisible, setWriteReviewVisible] = useState(false);

  // Read the dynamic `id` route param (e.g. /menu/12)
  const { id } = useLocalSearchParams<{ id: string }>();
  const { rest_id_fromExplore } = useLocalSearchParams<{ rest_id_fromExplore: string }>();

  // Fetch the menu details for the given id
  const { data: menu, isLoading } = useMenu(id || "");

  const restaurantId =
    (menu?.restaurantId ? String(menu.restaurantId) : "") ||
    ((menu as any)?.restaurant_id ? String((menu as any).restaurant_id) : "") ||
    ((menu as any)?.restaurant?.id ? String((menu as any).restaurant.id) : "") ||
    ((menu as any)?.restaurant?._id ? String((menu as any).restaurant._id) : "") ||
    rest_id_fromExplore ||
    (id && String(id).startsWith("rest-") ? String(id) : "") ||
    "";

  const { canReview, eligibleOrder } = useCanReviewRestaurant(restaurantId, {
    enabled: isTransitionComplete && !!restaurantId,
  });

  // Defer heavy secondary queries until the slide transition finishes
  const { data: rest_details } = useRestaurantDetails(restaurantId, {
    enabled: isTransitionComplete && !!restaurantId,
  });
  const { data: rest_menus, isLoading: isLoadingRestaurantMenus } =
    useRestaurantMenus(restaurantId, {
      enabled: isTransitionComplete && !!restaurantId,
    });
  const { data: reviewData } = useRestaurantReviews(restaurantId, {
    enabled: isTransitionComplete && !!restaurantId,
  });

  const items = useCart((s) => s.items) ?? [];
  const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);

  const menus = useMemo(() => rest_menus?.items ?? [], [rest_menus?.items]);
  const featuredMenu = menu || menus[0] || null;
  const available = Boolean(featuredMenu?.isAvailable && (featuredMenu.stock ?? 1) > 0);

  const filterItems = useMemo(() => {
    let list = menus.filter((item) => String(item.id) !== String(id) && String(item.id) !== String(featuredMenu?.id));
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.description?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [menus, id, featuredMenu?.id, searchQuery]);

  const reviews = reviewData?.reviews ?? [];
  const totalReviews = reviews.length;
  const avgRating =
    totalReviews > 0
      ? (
        reviews.reduce((acc, r) => acc + (r.rating || 0), 0) / totalReviews
      ).toFixed(1)
      : "0";

  const headerHeight = Math.max(insets.top, 12) + 52;

  // Reanimated scroll tracking for header visibility
  const headerTranslateY = useSharedValue(0);
  const lastScrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      const currentY = event.contentOffset.y;
      const delta = currentY - lastScrollY.value;

      // 1. Top of screen: always reveal header
      if (currentY <= 15) {
        headerTranslateY.value = withTiming(0, { duration: 180 });
      }
      // 2. Scrolling down past threshold: hide header
      else if (delta > 6 && currentY > 50) {
        headerTranslateY.value = withTiming(-headerHeight, { duration: 200 });
      }
      // 3. Scrolling up: reveal header
      else if (delta < -6) {
        headerTranslateY.value = withTiming(0, { duration: 180 });
      }

      lastScrollY.value = currentY;
    },
  });

  const animatedHeaderStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: headerTranslateY.value }],
    opacity: interpolate(headerTranslateY.value, [-headerHeight, 0], [0, 1]),
  }));

  const isDirectRestMode = Boolean(rest_id_fromExplore || (id && String(id).startsWith("rest-")));
  const isScreenLoading = isDirectRestMode
    ? isLoadingRestaurantMenus && !rest_details
    : isLoading && !featuredMenu;

  if (!isTransitionComplete || isScreenLoading || (!featuredMenu && !rest_details?.restaurant)) {
    return (
      <Screen>
        <MenuDetailsSkeleton />
      </Screen>
    );
  }

  const isVeg = featuredMenu ? featuredMenu.vegOrNonVeg === "Veg" : true;

  const tabs: { id: TabType; label: string }[] = [
    { id: "menu", label: "Menu" },
    { id: "reviews", label: `Reviews (${totalReviews})` },
    { id: "info", label: "Info" },
  ];


  return (
    <Screen
      safeArea={["bottom"]}
      style={{ marginTop: 0 }}
      horizontalPadding={false}
    >
      {/* Top Header Bar matching Status Bar Background */}
      <Animated.View
        style={[
          styles.headerContainer,
          {
            paddingTop: Math.max(insets.top, 8),
            height: headerHeight,
          },
          animatedHeaderStyle,
        ]}
      >
        <View style={[styles.headerInner, (isTablet || isDesktop) && styles.tabletHeaderInner]}>
          {/* Back Button (Left) */}
          <Pressable
            style={styles.headerIconBtn}
            onPress={router.back}
            hitSlop={8}
          >
            <Ionicons
              name="chevron-back"
              size={22}
              color={theme.colors.text.primary}
            />
          </Pressable>

          {/* Enhanced Search Input Box (Center) */}
          <View style={styles.searchBarContainer}>
            <Ionicons
              name="search-outline"
              size={18}
              color={theme.colors.text.tertiary}
            />
            <TextInput
              style={styles.searchInput}
              placeholder={`Search in ${rest_details?.restaurant?.name || "menu"}...`}
              placeholderTextColor={theme.colors.text.tertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
                <Ionicons
                  name="close-circle"
                  size={16}
                  color={theme.colors.text.tertiary}
                />
              </Pressable>
            )}
          </View>

          {/* Action Button (Right: Three Dots) */}
          <Pressable style={styles.headerIconBtn} hitSlop={8}>
            <Ionicons
              name="ellipsis-vertical"
              size={20}
              color={theme.colors.text.primary}
            />
          </Pressable>
        </View>
      </Animated.View>

      <CartAnimation
        count={totalQty}
        onPress={() => router.push("/(tabs)/cart" as any)}
      />

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: headerHeight + 6 },
        ]}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
      >
        {/* Restaurant Details Banner */}
        <View style={[(isTablet || isDesktop) && styles.tabletContent]}>
          <RestaurantBanner
            name={rest_details?.restaurant?.name || `Restaurant`}
            logo={rest_details?.restaurant?.logo || null}
            cuisines={
              rest_details?.restaurant?.cuisineTypes ||
              "Biryani, North Indian, Chinese"
            }
            deliveryTime={rest_details?.restaurant?.avgDeliveryTime || "0 mins"}
            // distance="2.5 km"
            priceTier={`Minimum Order Ammount :${rest_details?.restaurant?.minOrderAmount}` || '0'}
          />
        </View>

        {/* Main Content Area */}
        <View style={[styles.content, (isTablet || isDesktop) && styles.tabletContent]}>
          {/* 3. Rating Score Breakdown Banner (Tappable to view all reviews) */}
          <Pressable
            style={styles.ratingCardPressable}
            onPress={() => setActiveTab("reviews")}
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
                  onPress={() => setActiveTab(tab.id)}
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

              {/* if don't display current item card if come from restaurant sections */}
              {!rest_id_fromExplore && (
                <>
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
                      <Text style={styles.itemTitle}>{featuredMenu?.name}</Text>
                      <Text style={styles.itemDescription} numberOfLines={2}>
                        {featuredMenu?.description}
                      </Text>

                      {/* Price & Add Button Row */}
                      <View style={styles.itemBottomRow}>
                        <Text style={styles.itemPrice}>₹{featuredMenu?.price}</Text>
                        {featuredMenu && (
                          <AddMenuBtn
                            item={featuredMenu}
                            available={available}
                            layout="inline"
                            isCustomisable={true}
                            onPressCustomize={() => setCustomizationVisible(true)}
                          />
                        )}
                      </View>
                    </View>

                    {/* Right: Featured Food Image */}
                    <View style={styles.featuredItemRight}>
                      <Image
                        source={{ uri: featuredMenu?.image }}
                        style={styles.featuredImage}
                        contentFit="cover"
                        transition={150}
                      />
                    </View>
                  </View>
                </>
              )}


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

          {activeTab === "reviews" && (
            <View style={styles.tabContent}>
              <ReviewCard
                restaurantId={restaurantId}
                onWriteReview={canReview ? () => setWriteReviewVisible(true) : undefined}
                onSeeAll={() =>
                  router.push(`/reviews?restaurantId=${restaurantId}` as any)
                }
              />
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
                    featuredMenu?.description ||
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
      </Animated.ScrollView>

      {/* Customizable items */}
      {featuredMenu && customizationVisible && (
        <MenuItemCustomizationModal
          visible={customizationVisible}
          onClose={() => setCustomizationVisible(false)}
          menu={featuredMenu}
        />
      )}

      {/* Write a Review Modal */}
      {writeReviewVisible && (
        <WriteReviewModal
          visible={writeReviewVisible}
          onClose={() => setWriteReviewVisible(false)}
          restaurantId={restaurantId}
          orderId={eligibleOrder?.id}
          restaurantName={rest_details?.restaurant?.name || menu?.name || "Restaurant"}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: theme.spacing[8],
  },
  headerContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: theme.colors.background.primary,
    zIndex: 50,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border.light,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 3,
    justifyContent: "center",
  },
  headerInner: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: theme.spacing[4],
    gap: 10,
    width: "100%",
  },
  tabletHeaderInner: {
    maxWidth: 720,
    alignSelf: "center",
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  searchBarContainer: {
    flex: 1,
    height: 38,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.primary,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  searchInput: {
    flex: 1,
    height: "100%",
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.primary,
    paddingVertical: 0,
  },
  content: {
    paddingHorizontal: theme.spacing[4],
    paddingTop: theme.spacing[2],
    gap: theme.spacing[3],
  },
  tabletContent: {
    maxWidth: 720,
    width: "100%",
    alignSelf: "center",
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