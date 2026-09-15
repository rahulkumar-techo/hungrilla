import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { BrandIcon, type PaymentIconType } from "./PaymentBrandIcons";
import { theme } from "@/themes";

interface PaymentOptionRowProps {
  title: string;
  subtitle?: string;
  iconType: PaymentIconType;
  hasAddPlus?: boolean;
  trailingBadge?: string;
  onPress?: () => void;
  isLast?: boolean;
}

export const PaymentOptionRow = React.memo(function PaymentOptionRow({
  title,
  subtitle,
  iconType,
  hasAddPlus = false,
  trailingBadge,
  onPress,
  isLast = false,
}: PaymentOptionRowProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.row,
        pressed && styles.rowPressed,
        !isLast && styles.rowBorder,
      ]}
      onPress={onPress}
      android_ripple={{ color: "rgba(0, 0, 0, 0.04)" }}
    >
      <View style={styles.left}>
        <BrandIcon type={iconType} />
        <View style={styles.textWrap}>
          <Text style={styles.title}>{title}</Text>
          {Boolean(subtitle) && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
      </View>

      <View style={styles.right}>
        {hasAddPlus ? (
          <Ionicons name="add" size={20} color={theme.colors.primary[500]} />
        ) : trailingBadge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{trailingBadge}</Text>
          </View>
        ) : (
          <Ionicons name="chevron-forward" size={16} color={theme.colors.text.tertiary} />
        )}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: theme.colors.surface.primary,
  },
  rowPressed: {
    backgroundColor: theme.colors.background.secondary,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border.light,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    flex: 1,
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  subtitle: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  right: {
    marginLeft: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    backgroundColor: theme.colors.primary[50],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: theme.colors.primary[200],
  },
  badgeText: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.primary[600],
  },
});
