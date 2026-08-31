import React, { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

import { theme } from "@/themes";

/**
 * HelpHeaderCard Component
 *
 * Header banner card displayed at the top of the Help & Support screen.
 * Mirrors the aesthetic structure of `AppInfoCard` for design uniformity across Profile screens.
 */
function HelpHeaderCard() {
  return (
    <View style={styles.container}>
      {/* Icon Badge */}
      <View style={styles.iconBadge}>
        <Ionicons
          name="headset"
          size={32}
          color={theme.colors.primary[500]}
        />
      </View>

      {/* Main Title */}
      <Text style={styles.title}>Hungrilla Support</Text>

      {/* Subtitle / Availability */}
      <Text style={styles.availability}>Available 24/7 for you</Text>

      {/* Tagline */}
      <Text style={styles.tagline}>
        We are here to help with your orders and questions
      </Text>

      {/* Supportive Description */}
      <Text style={styles.description}>
        Have an issue with your current order, payment, or delivery? Choose your preferred contact option below and our team will assist you immediately.
      </Text>
    </View>
  );
}

export default memo(HelpHeaderCard);

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: theme.spacing[6],
    paddingHorizontal: theme.spacing[5],
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border.light,
    marginBottom: theme.spacing[4],
    ...theme.shadow.xs,
  },
  iconBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.primary[50],
    justifyContent: "center",
    alignItems: "center",
    marginBottom: theme.spacing[3],
  },
  title: {
    fontFamily: theme.typography.family.bold,
    fontSize: 24,
    color: theme.colors.text.primary,
  },
  availability: {
    marginTop: 4,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.xs,
    color: theme.colors.success[600],
    backgroundColor: theme.colors.success[50],
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
  },
  tagline: {
    marginTop: 12,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.base,
    color: theme.colors.primary[500],
    textAlign: "center",
  },
  description: {
    marginTop: 10,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    lineHeight: 20,
    textAlign: "center",
    color: theme.colors.text.secondary,
    paddingHorizontal: theme.spacing[2],
  },
});
