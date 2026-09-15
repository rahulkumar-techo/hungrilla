import { useCallback } from "react";
import { useRouter } from "expo-router";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "@/themes";

import { ROUTES } from "@/constant/routes";

interface ScreenHeaderProps {
  title: string;
  rightElement?: React.ReactNode;
}

const ScreenHeader = ({ title, rightElement }: ScreenHeaderProps) => {
  const router = useRouter();

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(ROUTES.TABS.PROFILE);
    }
  }, [router]);

  return (
    <View style={styles.container}>
      <Pressable onPress={handleBack} style={styles.backButton}>
        <Ionicons
          name="chevron-back"
          size={26}
          color={theme.colors.text.primary}
        />
      </Pressable>

      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>

      <View style={styles.right}>{rightElement}</View>
    </View>
  );
};

export default ScreenHeader;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 56,
    // paddingHorizontal: theme.spacing[2],
    gap: theme.spacing[3],
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[500],
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    flex: 1,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.xl,
    color: theme.colors.text.primary,
  },
  right: {
    minWidth: 40,
    alignItems: "flex-end",
  },
});
