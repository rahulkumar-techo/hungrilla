import React, { ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

type Props = {
  title: string;
  icon?: IoniconName;
  iconColor?: string;
  showSeeAll?: boolean;
  seeAllText?: string;
  onSeeAllPress?: () => void;
};

export default function SectionHeader({
  title,
  icon = "gift",
  iconColor = "#FF6B00",
  showSeeAll = true,
  seeAllText = "See all",
  onSeeAllPress,
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Ionicons
          name={icon}
          size={18}
          color={iconColor}
          style={styles.icon}
        />

        <Text style={styles.title}>{title}</Text>
      </View>

      {showSeeAll && (
        <Pressable
          style={styles.action}
          hitSlop={10}
          onPress={onSeeAllPress}
        >
          <Text style={styles.seeAll}>{seeAllText}</Text>

          <Ionicons
            name="chevron-forward"
            size={14}
            color="#FF6B00"
          />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 10,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  left: {
    flexDirection: "row",
    alignItems: "center",
  },

  icon: {
    marginRight: 6,
  },

  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1F2937",
  },

  action: {
    flexDirection: "row",
    alignItems: "center",
  },

  seeAll: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FF6B00",
    marginRight: 2,
  },
});