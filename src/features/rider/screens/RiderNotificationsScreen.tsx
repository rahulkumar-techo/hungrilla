import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import { theme } from "@/themes";
import { useRiderNotification } from "../hooks/useRiderNotification";
import { RiderNotificationItem } from "../api/rider-api.type";

type FilterType = "all" | "unread" | "delivery";

/**
 * Format timestamp into relative or human-readable format
 */
const formatNotificationTime = (isoString?: string) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return isoString;

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 1) return "Just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString([], {
    day: "numeric",
    month: "short",
  });
};

/**
 * Get icon configuration based on notification type, category, or priority
 */
const getNotificationIcon = (item: RiderNotificationItem) => {
  if (item.priority === "critical") {
    return { name: "alert-circle" as const, color: "#EF4444", bg: "#FEF2F2" };
  }
  if (item.type?.includes("delivery") || item.category === "delivery") {
    return { name: "bicycle" as const, color: "#10B981", bg: "#ECFDF5" };
  }
  if (item.type?.includes("order") || item.category === "orders") {
    return { name: "receipt-outline" as const, color: "#F59E0B", bg: "#FFFBEB" };
  }
  return { name: "notifications-outline" as const, color: "#3B82F6", bg: "#EFF6FF" };
};

export default function RiderNotificationsScreen() {
  const { bottom: safeBottom } = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");


  // Hook for rider notifications
  const {
    notifications,
    isLoading,
    isRefetching,
    error,
    refetch,
    unreadCount,
    markAsRead,
    markAllAsRead,
    isMarkingAllRead,
  } = useRiderNotification(1, 100);

  // Filtered notifications list
  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      if (activeFilter === "unread") return !item.read;
      if (activeFilter === "delivery") {
        return (
          item.category === "delivery" ||
          item.role === "delivery" ||
          item.type?.includes("delivery")
        );
      }
      return true;
    });
  }, [notifications, activeFilter]);

  // Handle tapping a notification card
  const handleItemPress = useCallback(
    (item: RiderNotificationItem) => {
      // Mark as read if not already read
      if (!item.read) {
        markAsRead(item.id);
      }

      // If notification has order ID or deepLink, handle navigation
      if (item.orderId) {
        // e.g. Navigate to active deliveries or orders tab
        router.push("/(rider)/(tabs)/active" as any);
      } else if (item.deepLink) {
        if (item.deepLink.startsWith("/")) {
          router.push(item.deepLink as any);
        }
      }
    },
    [markAsRead]
  );

  // Render individual notification card
  const renderNotificationItem = useCallback(
    ({ item }: { item: RiderNotificationItem }) => {
      const iconConfig = getNotificationIcon(item);
      const isUnread = !item.read;

      return (
        <TouchableOpacity
          style={[styles.notificationCard, isUnread && styles.unreadCard]}
          onPress={() => handleItemPress(item)}
          activeOpacity={0.75}
        >
          {/* Icon Badge */}
          <View style={[styles.iconContainer, { backgroundColor: iconConfig.bg }]}>
            <Ionicons name={iconConfig.name} size={22} color={iconConfig.color} />
          </View>

          {/* Text Content */}
          <View style={styles.cardContent}>
            <View style={styles.cardHeader}>
              <Text
                style={[styles.cardTitle, isUnread && styles.unreadTitle]}
                numberOfLines={1}
              >
                {item.title}
              </Text>
              <Text style={styles.timeText}>{formatNotificationTime(item.timestamp)}</Text>
            </View>

            <Text style={styles.cardMessage} numberOfLines={2}>
              {item.message}
            </Text>

            {item.description ? (
              <Text style={styles.cardDesc} numberOfLines={2}>
                {item.description}
              </Text>
            ) : null}

            {/* Bottom Tag Badges */}
            <View style={styles.badgeRow}>
              {item.orderId ? (
                <View style={styles.orderBadge}>
                  <Ionicons name="document-text-outline" size={11} color="#6B7280" />
                  <Text style={styles.orderBadgeText}>{item.orderId}</Text>
                </View>
              ) : null}

              {item.priority === "critical" ? (
                <View style={styles.priorityBadge}>
                  <Text style={styles.priorityText}>High Priority</Text>
                </View>
              ) : null}

              {isUnread && <View style={styles.unreadDot} />}
            </View>
          </View>
        </TouchableOpacity>
      );
    },
    [handleItemPress]
  );

  return (
    <Screen safeArea={["top"]}>
      {/* ========================================================================= */}
      {/* 1. SCREEN HEADER                                                          */}
      {/* ========================================================================= */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#111827" />
          </TouchableOpacity>

          <View>
            <View style={styles.titleRow}>
              <Text style={styles.headerTitle}>Notifications</Text>
              {unreadCount > 0 && (
                <View style={styles.unreadCountBadge}>
                  <Text style={styles.unreadCountText}>{unreadCount}</Text>
                </View>
              )}
            </View>
            <Text style={styles.headerSubtitle}>Delivery alerts & updates</Text>
          </View>
        </View>

        {unreadCount > 0 && (
          <TouchableOpacity
            style={styles.markAllButton}
            onPress={() => markAllAsRead()}
            disabled={isMarkingAllRead}
            activeOpacity={0.7}
          >
            {isMarkingAllRead ? (
              <ActivityIndicator size="small" color={theme.colors.primary[500]} />
            ) : (
              <Text style={styles.markAllText}>Mark all read</Text>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* ========================================================================= */}
      {/* 2. FILTER PILLS                                                           */}
      {/* ========================================================================= */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterPill, activeFilter === "all" && styles.activeFilterPill]}
          onPress={() => setActiveFilter("all")}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.filterPillText,
              activeFilter === "all" && styles.activeFilterPillText,
            ]}
          >
            All ({notifications.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterPill,
            activeFilter === "unread" && styles.activeFilterPill,
          ]}
          onPress={() => setActiveFilter("unread")}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.filterPillText,
              activeFilter === "unread" && styles.activeFilterPillText,
            ]}
          >
            Unread ({unreadCount})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterPill,
            activeFilter === "delivery" && styles.activeFilterPill,
          ]}
          onPress={() => setActiveFilter("delivery")}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.filterPillText,
              activeFilter === "delivery" && styles.activeFilterPillText,
            ]}
          >
            Deliveries
          </Text>
        </TouchableOpacity>
      </View>

      {/* ========================================================================= */}
      {/* 3. NOTIFICATIONS LIST & STATES                                            */}
      {/* ========================================================================= */}
      {isLoading && !isRefetching ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[500]} />
          <Text style={styles.loadingText}>Loading notifications...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={40} color={theme.colors.danger[500]} />
          <Text style={styles.errorTitle}>Failed to load notifications</Text>
          <Text style={styles.errorSub}>{error.message}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : filteredNotifications.length === 0 ? (
        <View style={styles.centerContainer}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="notifications-off-outline" size={36} color="#9CA3AF" />
          </View>
          <Text style={styles.emptyTitle}>
            {activeFilter === "unread"
              ? "No unread notifications"
              : "No notifications yet"}
          </Text>
          <Text style={styles.emptySubtitle}>
            {activeFilter === "unread"
              ? "You're all caught up with your delivery tasks!"
              : "New order alerts and delivery updates will show up here."}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredNotifications}
          keyExtractor={(item) => item.id}
          renderItem={renderNotificationItem}
          contentContainerStyle={[styles.listContainer, { paddingBottom: safeBottom + 24 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => refetch()}
              colors={[theme.colors.primary[500]]}
              tintColor={theme.colors.primary[500]}
            />
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    backgroundColor: "#FFFFFF",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  headerSubtitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    marginTop: 1,
  },
  unreadCountBadge: {
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  unreadCountText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
  },
  markAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: theme.colors.primary[50],
  },
  markAllText: {
    fontSize: 12,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.primary[600],
  },
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 18,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: "#FFFFFF",
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
  },
  activeFilterPill: {
    backgroundColor: "#111827",
  },
  filterPillText: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: "#4B5563",
  },
  activeFilterPillText: {
    color: "#FFFFFF",
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 10,
  },
  notificationCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    ...theme.shadow.sm,
  },
  unreadCard: {
    backgroundColor: "#FCFDFE",
    borderColor: "#E0E7FF",
    borderLeftWidth: 3.5,
    borderLeftColor: theme.colors.primary[500],
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  cardContent: {
    flex: 1,
    gap: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.semiBold,
    color: "#374151",
    flex: 1,
    marginRight: 6,
  },
  unreadTitle: {
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  timeText: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#9CA3AF",
  },
  cardMessage: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: "#4B5563",
    lineHeight: 18,
  },
  cardDesc: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 6,
  },
  orderBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  orderBadgeText: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#4B5563",
  },
  priorityBadge: {
    backgroundColor: "#FEF2F2",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  priorityText: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    color: "#EF4444",
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: theme.colors.primary[500],
    marginLeft: "auto",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 8,
    minHeight: 300,
  },
  loadingText: {
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: "#6B7280",
    marginTop: 8,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 18,
  },
  errorTitle: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.danger[600],
  },
  errorSub: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    textAlign: "center",
  },
  retryButton: {
    marginTop: 10,
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
  },
});
