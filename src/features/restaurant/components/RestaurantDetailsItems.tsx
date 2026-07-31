import React, { memo, useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

import { theme } from "@/themes";
import { SmoothDropdown } from "@/components/wrapper/SmoothDropdown";
import { RestaurantDetails } from "../restaurant.type";

type Props = {
  restaurant: RestaurantDetails;
};

function RestaurantDetailsItemsComponent({ restaurant }: Props) {
  const isOpen = restaurant.isOpen;

  const items = useMemo(
    () => [
      {
        icon: "restaurant-outline",
        title: restaurant.cuisineTypes?.join(", ") || "-",
        subtitle: "Cuisine",
      },
      {
        icon: "business-outline",
        title: restaurant.address || "-",
        subtitle: "Address",
      },
      {
        icon: "call-outline",
        title: restaurant.phone || "-",
        subtitle: "Phone",
      },
      {
        icon: "ellipse",
        title: isOpen ? "Open Now" : "Closed",
        subtitle: "10:00 AM - 11:30 PM",
        status: true,
      },
    ],
    [restaurant, isOpen]
  );

  const summaryCuisine = useMemo(() => {
    if (!restaurant.cuisineTypes?.length) return "Various";

    return restaurant.cuisineTypes.length > 1
      ? `${restaurant.cuisineTypes[0]} +${restaurant.cuisineTypes.length - 1}`
      : restaurant.cuisineTypes[0];
  }, [restaurant.cuisineTypes]);

  const address = useMemo(
    () => restaurant.address?.split(",")[0] ?? "No address",
    [restaurant.address]
  );

  return (
    <SmoothDropdown
      header={
        <View style={styles.summaryRow}>
          <SummaryBadge
            icon="restaurant-outline"
            text={summaryCuisine}
          />

          <SummaryBadge
            icon="business-outline"
            text={address}
          />

          <StatusBadge open={isOpen} />
        </View>
      }
    >
      <View style={styles.card}>
        {items.map((item, index) => (
          <DetailRow
            key={item.subtitle}
            item={item}
            last={index === items.length - 1}
          />
        ))}
      </View>
    </SmoothDropdown>
  );
}

export default memo(RestaurantDetailsItemsComponent);

const SummaryBadge = memo(
  function SummaryBadge({ icon, text }: { icon: any; text: string }) {
    return (
      <View style={styles.badge}>
        <Ionicons
          name={icon}
          size={14}
          color={theme.colors.text.secondary}
        />
        <Text numberOfLines={1} style={styles.badgeText}>
          {text}
        </Text>
      </View>
    );
  }
);

const StatusBadge = memo(function StatusBadge({ open }: { open: boolean }) {
  return (
    <View
      style={[
        styles.badge,
        open && { backgroundColor: theme.colors.success[50] },
      ]}
    >
      <View
        style={[
          styles.dot,
          {
            backgroundColor: open
              ? theme.colors.success[500]
              : theme.colors.danger[500],
          },
        ]}
      />
      <Text
        style={[
          styles.badgeText,
          open && { color: theme.colors.success[600] },
        ]}
      >
        {open ? "Open" : "Closed"}
      </Text>
    </View>
  );
});

const DetailRow = memo(
  function DetailRow({ item, last }: any) {
    return (
      <View
        style={[
          styles.row,
          !last && styles.border,
        ]}
      >
        <View style={styles.iconBox}>
          <Ionicons
            name={item.icon}
            size={18}
            color={
              item.status
                ? theme.colors.success[500]
                : theme.colors.text.secondary
            }
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text
            numberOfLines={2}
            style={[
              styles.title,
              item.status && {
                color: theme.colors.success[600],
              },
            ]}
          >
            {item.title}
          </Text>

          <Text style={styles.subtitle}>
            {item.subtitle}
          </Text>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  summaryRow: {
    flexDirection: "row",
    gap: theme.spacing[2],
    flex: 1,
    
  },

  badge: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[1],
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing[2],
    paddingVertical: theme.spacing[1],
  },

  badgeText: {
    flex: 1,
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.primary,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 99,
  },

  card: {
    borderRadius: theme.radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border.light,
    overflow: "hidden",
    backgroundColor: theme.colors.surface.primary,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: theme.card.padding,
    gap: theme.spacing[3],
  },

  border: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border.light,
  },

  iconBox: {
    width: 32,
    height: 32,
    borderRadius: theme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.background.primary,
  },

  title: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.primary,
  },

  subtitle: {
    marginTop: 2,
    fontSize: theme.typography.size.xs,
    color: theme.colors.text.tertiary,
    fontFamily: theme.typography.family.regular,
  },
});