import Ionicons from "@react-native-vector-icons/ionicons";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { theme } from "@/themes";
import { ReviewEmptyState } from "../components/ReviewEmptyState";
import { ReviewItem } from "../components/ReviewItem";
import { ReviewScoreBanner } from "../components/ReviewScoreBanner";
import { WriteReviewModal } from "../components/WriteReviewModal";
import {
  useCanReviewRestaurant,
  useRestaurantReviews,
} from "../hooks/useReview.hook";
import type { Review } from "../review-types";

type FilterTab =
  | "all"
  | "5"
  | "4"
  | "3"
  | "2"
  | "1"
  | "food"
  | "delivery"
  | "with_photos";

interface FilterOption {
  id: FilterTab;
  label: string;
}

const FILTER_OPTIONS: FilterOption[] = [
  { id: "all", label: "All" },
  { id: "5", label: "5 ★" },
  { id: "4", label: "4 ★" },
  { id: "3", label: "3 ★" },
  { id: "2", label: "2 ★" },
  { id: "1", label: "1 ★" },
  { id: "food", label: "Food" },
  { id: "delivery", label: "Delivery" },
  { id: "with_photos", label: "Photos" },
];

export interface ReviewScreenProps {
  restaurantId?: string;
}

/**
 * ReviewScreen Component
 * Displays complete customer reviews, rating distribution, filter tabs, and photo galleries.
 * Only verified customers who ordered from this restaurant can write a review (Zomato/Swiggy standard).
 */
export const ReviewScreen = (props: ReviewScreenProps) => {
  const params = useLocalSearchParams<{ restaurantId?: string }>();
  const restaurantId = props.restaurantId || params.restaurantId || "";

  const [selectedFilter, setSelectedFilter] = useState<FilterTab>("all");
  const [writeReviewVisible, setWriteReviewVisible] = useState(false);

  const { canReview, eligibleOrder } = useCanReviewRestaurant(restaurantId);

  const {
    data,
    isLoading,
    isRefetching,
    error,
    refetch,
  } = useRestaurantReviews(restaurantId, {
    enabled: !!restaurantId,
  });

  const reviews: Review[] = useMemo(() => data?.reviews ?? [], [data?.reviews]);
  const totalReviews = reviews.length;

  const avgRating = useMemo(() => {
    if (totalReviews === 0) return "0.0";
    const sum = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
    return (sum / totalReviews).toFixed(1);
  }, [reviews, totalReviews]);

  // Filter reviews according to selected tab
  const filteredReviews = useMemo(() => {
    if (selectedFilter === "all") return reviews;
    if (["5", "4", "3", "2", "1"].includes(selectedFilter)) {
      const star = Number(selectedFilter);
      return reviews.filter(
        (r) => Math.round(r.rating || 5) === star
      );
    }
    if (selectedFilter === "food") {
      return reviews.filter((r) => r.reviewType === "food");
    }
    if (selectedFilter === "delivery") {
      return reviews.filter((r) => r.reviewType === "delivery");
    }
    if (selectedFilter === "with_photos") {
      return reviews.filter((r) => r.images && r.images.length > 0);
    }
    return reviews;
  }, [reviews, selectedFilter]);

  return (
    <Screen>
      <ScreenHeader
        title="Ratings & Reviews"
        rightIcon={canReview ? "create-outline" : undefined}
        onRightPress={canReview ? () => setWriteReviewVisible(true) : undefined}
      />

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[500]} />
          <Text style={styles.loadingText}>Loading reviews...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={40}
            color={theme.colors.danger[500]}
          />
          <Text style={styles.errorText}>Could not load reviews.</Text>
          <Pressable style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={filteredReviews}
          keyExtractor={(item, index) => item.id || `review-${index}`}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor={theme.colors.primary[500]}
            />
          }
          ListHeaderComponent={
            <View style={styles.headerSection}>
              {/* Rating Summary Breakdown Box */}
              <View style={styles.summaryCard}>
                <ReviewScoreBanner
                  avgRating={avgRating}
                  totalReviews={totalReviews}
                  reviews={reviews}
                />
              </View>

              {/* Filter Tabs Row */}
              <View style={styles.filterSection}>
                <Text style={styles.sectionHeading}>
                  Customer Feedback ({filteredReviews.length})
                </Text>
                <FlatList
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  data={FILTER_OPTIONS}
                  keyExtractor={(item) => item.id}
                  contentContainerStyle={styles.filterList}
                  renderItem={({ item }) => {
                    const isSelected = selectedFilter === item.id;
                    return (
                      <Pressable
                        onPress={() => setSelectedFilter(item.id)}
                        style={[
                          styles.filterChip,
                          isSelected && styles.filterChipActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.filterChipText,
                            isSelected && styles.filterChipTextActive,
                          ]}
                        >
                          {item.label}
                        </Text>
                      </Pressable>
                    );
                  }}
                />
              </View>
            </View>
          }
          ItemSeparatorComponent={() => <View style={styles.divider} />}
          renderItem={({ item }) => <ReviewItem review={item} />}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <ReviewEmptyState
                onWriteReview={canReview ? () => setWriteReviewVisible(true) : undefined}
              />
            </View>
          }
        />
      )}

      {/* Write a Review Modal */}
      {writeReviewVisible && (
        <WriteReviewModal
          visible={writeReviewVisible}
          onClose={() => setWriteReviewVisible(false)}
          restaurantId={restaurantId}
          orderId={eligibleOrder?.id}
        />
      )}
    </Screen>
  );
};

export default ReviewScreen;

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: theme.spacing[4],
    paddingBottom: theme.spacing[8],
  },
  headerSection: {
    paddingTop: theme.spacing[3],
    paddingBottom: theme.spacing[3],
    gap: theme.spacing[3],
  },
  summaryCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: theme.spacing[3],
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },
  filterSection: {
    gap: theme.spacing[2],
  },
  sectionHeading: {
    fontSize: theme.typography.size.base,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  filterList: {
    gap: theme.spacing[2],
  },
  filterChip: {
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[1] + 2,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.primary,
    borderWidth: 1,
    borderColor: theme.colors.border.medium,
  },
  filterChipActive: {
    backgroundColor: theme.colors.primary[500],
    borderColor: theme.colors.primary[500],
  },
  filterChipText: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
  filterChipTextActive: {
    color: theme.colors.surface.primary,
    fontFamily: theme.typography.family.semiBold,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.border.light,
    marginVertical: theme.spacing[2],
  },
  emptyWrap: {
    paddingTop: theme.spacing[4],
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing[2],
    padding: theme.spacing[4],
  },
  loadingText: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
  },
  errorText: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.danger[500],
  },
  retryButton: {
    marginTop: theme.spacing[2],
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[2],
    backgroundColor: theme.colors.primary[500],
    borderRadius: theme.radius.full,
  },
  retryButtonText: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.surface.primary,
  },
});
