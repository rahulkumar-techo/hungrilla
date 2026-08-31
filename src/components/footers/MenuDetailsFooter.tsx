import React, { memo } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';

import { theme } from '@/themes';

/**
 * Props for the MenuDetailsFooter component.
 */
export interface MenuDetailsFooterProps {
  /** Optional custom FSSAI license number (defaults to a standard registered license) */
  licenseNo?: string;
  /** Optional restaurant name to display in disclaimer/report context */
  restaurantName?: string;
  /** Optional callback triggered when user taps the sustainability/eco banner */
  onBannerPress?: () => void;
  /** Optional callback triggered when user taps the "Report an issue" action */
  onReportPress?: () => void;
  /** Optional container style override */
  style?: StyleProp<ViewStyle>;
}

/**
 * MenuDetailsFooter Component
 *
 * Appended at the bottom of Menu/Restaurant details screens (similar to industry standards):
 * 1. Sustainability/Eco delivery promise banner
 * 2. Mandatory FSSAI nutritional & allergen disclaimers
 * 3. Report issue with menu action button
 * 4. FSSAI food safety license verification badge
 */
function MenuDetailsFooter({
  licenseNo = 'Lic. No. 21125002000013',
  restaurantName,
  onBannerPress,
  onReportPress,
  style,
}: MenuDetailsFooterProps) {
  return (
    <View style={[styles.footerContainer, style]}>
      {/* ─── 1. Sustainability / Eco Delivery Banner ─── */}
      <Pressable
        style={styles.bannerContainer}
        onPress={onBannerPress}
        hitSlop={8}
      >
        <View style={styles.bannerTextWrapper}>
          <Text style={styles.bannerPreText}>Delivering for</Text>
          <View style={styles.bannerRow}>
            <Text style={styles.bannerMainText}>people and planet</Text>
            <View style={styles.arrowCircle}>
              <Ionicons
                name="arrow-forward"
                size={12}
                color="#0c2d24"
              />
            </View>
          </View>
        </View>

        {/* Eco leaf illustration icon */}
        <View style={styles.ecoIconContainer}>
          <Ionicons
            name="leaf"
            size={28}
            color="#22C55E"
          />
        </View>
      </Pressable>

      {/* ─── 2. Nutritional & Regulatory Disclaimer Bullets ─── */}
      <View style={styles.bulletSection}>
        <View style={styles.bulletRow}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.disclaimerText}>
            Menu items, nutritional information and prices are set directly by {restaurantName ? `"${restaurantName}"` : 'the restaurant'}.
          </Text>
        </View>

        <View style={styles.bulletRow}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.disclaimerText}>
            Nutritional information values displayed are indicative, per serving and may vary depending on the ingredients, portion size and customizations.
          </Text>
        </View>

        <View style={styles.bulletRow}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.disclaimerText}>
            An average active adult requires 2,000 kcal energy per day, however, calorie needs may vary.
          </Text>
        </View>

        <View style={styles.bulletRow}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.disclaimerText}>
            Additional taxes & charges including platform fee, delivery and packaging charges may be applicable on cart.
          </Text>
        </View>
      </View>

      {/* ─── 3. Report Menu Issue Action Button ─── */}
      <Pressable
        style={styles.reportButton}
        onPress={onReportPress}
        hitSlop={8}
      >
        <Ionicons
          name="flag-outline"
          size={16}
          color={theme.colors.danger[500]}
          style={styles.reportIcon}
        />
        <Text style={styles.reportText}>Report an issue with the menu</Text>
        <Ionicons
          name="chevron-forward"
          size={14}
          color={theme.colors.danger[500]}
        />
      </Pressable>

      {/* ─── 4. FSSAI Food Safety License Footer ─── */}
      <View style={styles.licenseContainer}>
        <Text style={styles.fssaiLogoText}>fssai</Text>
        <Text style={styles.licenseNoText}>{licenseNo}</Text>
      </View>
    </View>
  );
}

export default memo(MenuDetailsFooter);

const styles = StyleSheet.create({
  // Outer footer wrapper with clean padding
  footerContainer: {
    paddingHorizontal: theme.layout.screenPadding,
    paddingTop: theme.spacing[5],
    paddingBottom: theme.spacing[8],
    marginTop: theme.spacing[4],
  },

  // Sustainability banner card
  bannerContainer: {
    backgroundColor: '#0c2d24',
    borderRadius: theme.radius.md,
    padding: theme.spacing[4],
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing[6],
    overflow: 'hidden',
  },

  bannerTextWrapper: {
    flex: 1,
  },

  bannerPreText: {
    color: '#a3b8b0',
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.medium,
  },

  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },

  bannerMainText: {
    color: theme.colors.white,
    fontSize: theme.typography.size.lg,
    fontFamily: theme.typography.family.bold,
    fontWeight: '700',
    marginRight: 8,
  },

  arrowCircle: {
    backgroundColor: theme.colors.white,
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },

  ecoIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },

  // Disclaimer list
  bulletSection: {
    marginBottom: theme.spacing[5],
  },

  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing[3],
  },

  bullet: {
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.size.md,
    marginRight: 8,
    lineHeight: 20,
  },

  disclaimerText: {
    color: theme.colors.text.secondary,
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.regular,
    lineHeight: 18,
    flex: 1,
  },

  // Report button
  reportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing[6],
    paddingVertical: theme.spacing[1],
  },

  reportIcon: {
    marginRight: 6,
  },

  reportText: {
    color: theme.colors.danger[500],
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.medium,
    marginRight: 4,
  },

  // FSSAI license row
  licenseContainer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.border.light,
    paddingTop: theme.spacing[4],
  },

  fssaiLogoText: {
    color: theme.colors.text.secondary,
    fontSize: theme.typography.size.lg,
    fontFamily: theme.typography.family.bold,
    fontStyle: 'italic',
    fontWeight: '700',
    marginBottom: 2,
    letterSpacing: 1,
  },

  licenseNoText: {
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.regular,
  },
});

