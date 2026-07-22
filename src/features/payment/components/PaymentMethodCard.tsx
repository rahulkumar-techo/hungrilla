// src/features/payment/components/PaymentMethodCard.tsx
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "@/themes";
import type { PaymentMethod } from "@/store/order.store";

interface PaymentMethodCardProps {
  method: PaymentMethod;
  subtitle?: string;
  selected: boolean;
  onPress: () => void;
}

const META: Record<PaymentMethod, { title: string; icon: string }> = {
  UPI: { title: "UPI", icon: "phone-portrait-outline" },
  Card: { title: "Credit / Debit Card", icon: "card-outline" },
  COD: { title: "Cash on Delivery", icon: "cash-outline" },
  Cash: { title: "Cash", icon: "cash-outline" },
  Paypal: { title: "Paypal", icon: "logo-paypal" },
  "Apple Pay": { title: "Apple Pay", icon: "logo-apple" },
  "Google Pay": { title: "Google Pay", icon: "logo-google" },
};

export default function PaymentMethodCard({
  method,
  subtitle,
  selected,
  onPress,
}: PaymentMethodCardProps) {
  const meta = META[method];
  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: theme.colors.primary[100] }}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: selected
            ? theme.colors.primary[50]
            : theme.colors.surface.primary,
          transform: [{ scale: pressed ? 0.98 : 1 }],
          opacity: pressed ? 0.9 : 1,
        },
        selected && styles.selected,
      ]}
    >
      <View style={styles.container}>
        <View
          style={[
            styles.iconContainer,
            selected && styles.iconContainerSelected,
          ]}
        >
          <Ionicons
            name={meta.icon as never}
            size={22}
            color={
              selected
                ? theme.colors.white
                : theme.colors.primary[500]
            }
          />
        </View>

        <View style={styles.content}>
          <Text
            style={[
              styles.title,
              selected && styles.titleSelected,
            ]}
          >
            {meta.title}
          </Text>

          {!!subtitle && (
            <Text style={styles.subtitle}>{subtitle}</Text>
          )}
        </View>

        <View
          style={[
            styles.radio,
            selected && styles.radioSelected,
          ]}
        >
          {selected && (
            <Ionicons
              name="checkmark"
              size={14}
              color={theme.colors.white}
            />
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing[3],
    padding: theme.spacing[4],
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },

  selected: {
    borderColor: theme.colors.primary[500],
    borderWidth: 2,
  },

  container: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[50],
    justifyContent: "center",
    alignItems: "center",
  },

  iconContainerSelected: {
    backgroundColor: theme.colors.primary[500],
  },

  content: {
    flex: 1,
    marginLeft: theme.spacing[4],
  },

  title: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },

  titleSelected: {
    color: theme.colors.primary[700],
  },

  subtitle: {
    marginTop: theme.spacing[1],
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },

  radio: {
    width: 24,
    height: 24,
    borderRadius: theme.radius.full,
    borderWidth: 2,
    borderColor: theme.colors.border.medium,
    justifyContent: "center",
    alignItems: "center",
  },

  radioSelected: {
    backgroundColor: theme.colors.primary[500],
    borderColor: theme.colors.primary[500],
  },
});
