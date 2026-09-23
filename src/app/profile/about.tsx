import React from "react";
import { StyleSheet, View } from "react-native";

import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/features/profile/components/ScreenHeader";
import AboutCard from "@/features/profile/components/AboutCard";
import AppInfoCard from "@/features/profile/components/AppInfoCard";
import { ABOUT_ITEMS } from "@/features/profile/constants/appInfo";
import { theme } from "@/themes";

// 1. Extracted divider out of the render loop for performance optimization
const ListDivider = () => <View style={styles.divider} />;

export default function AboutScreen() {
  return (
    <Screen scroll centerContentOnTablet contentContainerStyle={styles.content}>
      <ScreenHeader title="About" />
      <AppInfoCard />
      <View style={styles.card}>
        {ABOUT_ITEMS.map((item, index) => (
          <React.Fragment key={item.id}>
            <AboutCard
              title={item.title}
              description={item.description}
              icon={item.icon}
              onPress={() => {}}
            />
            {index < ABOUT_ITEMS.length - 1 && <ListDivider />}
          </React.Fragment>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  listWrapper: {
    flex: 1,
    width: "100%",
  },
  content: {
    paddingHorizontal: theme.layout.screenPadding,
    paddingTop: theme.spacing[4],
    paddingBottom: theme.spacing[8], // Safe space allocation at bottom
  },

  sectionTitle: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginBottom: theme.spacing[2],
  },

  card: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border.light,
    paddingHorizontal: theme.spacing[4],
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: theme.spacing[3],
  },

  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[50],
    alignItems: "center",
    justifyContent: "center",
    marginRight: theme.spacing[3],
  },

  rowText: {
    flex: 1,
    paddingRight: theme.spacing[2],
  },

  rowTitle: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },

  rowDescription: {
    marginTop: 2,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.xs ?? 12,
    color: theme.colors.text.secondary,
  },

  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.border.light,
    // marginVertical:theme.spacing[1]
    
  },
});
