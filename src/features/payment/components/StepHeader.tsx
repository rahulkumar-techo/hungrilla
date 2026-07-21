// src/features/payment/components/StepHeader.tsx
import Ionicons from "@react-native-vector-icons/ionicons";
import { StyleSheet, Text, View } from "react-native";

import { theme } from "@/themes";

interface StepHeaderProps {
  step: number;
  title: string;
  completed?: boolean;
}

export default function StepHeader({ step, title, completed }: StepHeaderProps) {
  return (
    <View style={styles.row}>
      <View
        style={[
          styles.badge,
          completed && styles.badgeCompleted,
        ]}
      >
        {completed ? (
          <Ionicons name="checkmark" size={14} color={theme.colors.white} />
        ) : (
          <Text style={styles.badgeText}>{step}</Text>
        )}
      </View>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing[3],
  },
  badge: {
    width: 24,
    height: 24,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[500],
    justifyContent: "center",
    alignItems: "center",
    marginRight: theme.spacing[2],
  },
  badgeCompleted: {
    backgroundColor: theme.colors.success[500],
  },
  badgeText: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.white,
  },
  title: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },
});