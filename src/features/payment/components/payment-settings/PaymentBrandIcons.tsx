import React from "react";
import { StyleSheet, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

export type PaymentIconType = "card" | "upi" | "netbanking";

interface BrandIconProps {
  type: PaymentIconType;
}

export const BrandIcon = React.memo(function BrandIcon({ type }: BrandIconProps) {
  switch (type) {
    case "card":
      return (
        <View style={styles.box}>
          <Ionicons name="card-outline" size={20} color={theme.colors.primary[500]} />
        </View>
      );
    case "upi":
      return (
        <View style={styles.box}>
          <Ionicons name="at-outline" size={20} color={theme.colors.primary[500]} />
        </View>
      );
    case "netbanking":
    default:
      return (
        <View style={styles.box}>
          <Ionicons name="business-outline" size={20} color={theme.colors.primary[500]} />
        </View>
      );
  }
});

const styles = StyleSheet.create({
  box: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: theme.colors.primary[50],
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.colors.primary[100],
  },
});
