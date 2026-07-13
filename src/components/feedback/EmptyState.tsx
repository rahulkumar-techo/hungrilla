import Ionicons, { IoniconsIconName } from "@react-native-vector-icons/ionicons";
import { ReactNode } from "react";
import {
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Button } from "../buttons/Button";
import { theme } from "@/themes";

interface EmptyStateProps {
  icon?: IoniconsIconName;
  title: string;
  description?: string;

  actionLabel?: string;
  onAction?: () => void;

  children?: ReactNode;
}

export default function EmptyState({
  icon = "folder-open-outline",
  title,
  description,
  actionLabel,
  onAction,
  children,
}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.icon}>
        <Ionicons
          name={icon}
          size={48}
          color={theme.colors.primary[500]}
        />
      </View>

      <Text style={styles.title}>
        {title}
      </Text>

      {description && (
        <Text style={styles.description}>
          {description}
        </Text>
      )}

      {children}

      {actionLabel && (
        <Button
          title={actionLabel}
          onPress={onAction}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 280,
    justifyContent: "center",
    alignItems: "center",
    padding: theme.spacing[24],
  },

  icon: {
    width: 88,
    height: 88,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[50],
    justifyContent: "center",
    alignItems: "center",
    marginBottom: theme.spacing[20],
  },

  title: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.xl,
    color: theme.colors.text.primary,
    textAlign: "center",
  },

  description: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
    textAlign: "center",
    marginTop: theme.spacing[8],
    marginBottom: theme.spacing[24],
  },
});