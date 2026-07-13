import {
  StyleSheet,
  Text,
  View,
} from "react-native";

import Spinner from "./Spinner";
import { theme } from "@/themes";

interface FullScreenLoaderProps {
  title?: string;
  description?: string;
}

export default function FullScreenLoader({
  title = "Loading...",
  description,
}: FullScreenLoaderProps) {
  return (
    <View style={styles.container}>
      <Spinner />

      <Text style={styles.title}>
        {title}
      </Text>

      {!!description && (
        <Text style={styles.description}>
          {description}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: theme.spacing[24],
  },

  title: {
    marginTop: theme.spacing[20],
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.xl,
    color: theme.colors.text.primary,
  },

  description: {
    marginTop: theme.spacing[8],
    textAlign: "center",
    color: theme.colors.text.secondary,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
  },
});