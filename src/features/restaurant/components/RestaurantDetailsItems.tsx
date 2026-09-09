import React, { memo, useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

import { theme } from "@/themes";
import { RestaurantDetails } from "../restaurant.type";

type Props = {
  restaurant: RestaurantDetails;
};

interface DetailItem {
  icon: any;
  title: string;
  subtitle: string;
  isStatus?: boolean;
  isOpen?: boolean;
}

function RestaurantDetailsItemsComponent({ restaurant }: Props) {
  const isOpen = restaurant.isOpen;

  const items = useMemo<DetailItem[]>(() => {
    const list: DetailItem[] = [];

    // 1. Operating status & timings
    const timingSubtitle =
      restaurant.openingTime && restaurant.closingTime
        ? `${restaurant.openingTime} - ${restaurant.closingTime}`
        : "Timings not available";

    list.push({
      icon: "time-outline",
      title: isOpen ? "Open Now" : "Closed",
      subtitle: timingSubtitle,
      isStatus: true,
      isOpen: isOpen,
    });

    // 2. Cuisines
    const cuisines =
      restaurant.cuisineTypes && restaurant.cuisineTypes.length > 0
        ? restaurant.cuisineTypes.join(", ")
        : "Multi-cuisine";

    list.push({
      icon: "restaurant-outline",
      title: cuisines,
      subtitle: "Cuisines",
    });

    // 3. Address & Pin Code
    const fullAddress = [
      restaurant.address,
      restaurant.pinCode ? `PIN: ${restaurant.pinCode}` : null,
    ]
      .filter(Boolean)
      .join(" - ");

    list.push({
      icon: "location-outline",
      title: fullAddress || "Address not available",
      subtitle: "Address",
    });

    // 4. Contact Phone
    if (restaurant.phone) {
      list.push({
        icon: "call-outline",
        title: restaurant.phone,
        subtitle: "Phone Number",
      });
    }

    // 5. Delivery & Min Order
    const deliveryMeta = [
      restaurant.avgDeliveryTime
        ? `${restaurant.avgDeliveryTime} mins delivery`
        : null,
      restaurant.minOrderAmount != null
        ? `Min. order ₹${restaurant.minOrderAmount}`
        : null,
    ].filter(Boolean);

    if (deliveryMeta.length > 0) {
      list.push({
        icon: "bicycle-outline",
        title: deliveryMeta.join(" • "),
        subtitle: "Delivery & Order Details",
      });
    }

    return list;
  }, [
    restaurant.address,
    restaurant.avgDeliveryTime,
    restaurant.closingTime,
    restaurant.cuisineTypes,
    restaurant.minOrderAmount,
    restaurant.openingTime,
    restaurant.phone,
    restaurant.pinCode,
    isOpen,
  ]);

  return (
    <View style={styles.card}>
      {items.map((item, index) => (
        <DetailRow
          key={item.subtitle}
          item={item}
          last={index === items.length - 1}
        />
      ))}
    </View>
  );
}

export default memo(RestaurantDetailsItemsComponent);

const DetailRow = memo(function DetailRow({
  item,
  last,
}: {
  item: DetailItem;
  last: boolean;
}) {
  return (
    <View style={[styles.row, !last && styles.border]}>
      <View
        style={[
          styles.iconBox,
          item.isStatus && {
            backgroundColor: item.isOpen
              ? theme.colors.success[50]
              : theme.colors.danger[50],
          },
        ]}
      >
        <Ionicons
          name={item.icon}
          size={18}
          color={
            item.isStatus
              ? item.isOpen
                ? theme.colors.success[600]
                : theme.colors.danger[600]
              : theme.colors.text.secondary
          }
        />
      </View>

      <View style={styles.contentBox}>
        <View style={styles.titleRow}>
          <Text
            numberOfLines={2}
            style={[
              styles.title,
              item.isStatus && {
                color: item.isOpen
                  ? theme.colors.success[600]
                  : theme.colors.danger[600],
              },
            ]}
          >
            {item.title}
          </Text>

          {item.isStatus && (
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: item.isOpen
                    ? theme.colors.success[500]
                    : theme.colors.danger[500],
                },
              ]}
            />
          )}
        </View>

        <Text style={styles.subtitle}>{item.subtitle}</Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    overflow: "hidden",
  },

  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: theme.spacing[3],
    paddingHorizontal: theme.spacing[4],
    gap: theme.spacing[3],
  },

  border: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },

  iconBox: {
    width: 36,
    height: 36,
    borderRadius: theme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.background.secondary,
    marginTop: 2,
  },

  contentBox: {
    flex: 1,
    justifyContent: "center",
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[2],
  },

  title: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.primary,
    lineHeight: 20,
    flexShrink: 1,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: theme.radius.full,
  },

  subtitle: {
    marginTop: 2,
    fontSize: theme.typography.size.xs,
    color: theme.colors.text.tertiary,
    fontFamily: theme.typography.family.regular,
  },
});
