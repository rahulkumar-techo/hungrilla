import Ionicons from "@react-native-vector-icons/ionicons";
import { Image, StyleSheet, Text, View } from "react-native";

import Card from "./Card";
import { theme } from "@/themes";

export interface ReviewCardProps {
  avatar: string;
  name: string;
  rating: number;
  date: string;
  review: string;
}

export default function ReviewCard({
  avatar,
  name,
  rating,
  date,
  review,
}: ReviewCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Image
          source={{ uri: avatar }}
          style={styles.avatar}
        />

        <View style={styles.userInfo}>
          <Text
            numberOfLines={1}
            style={styles.name}
          >
            {name}
          </Text>

          <Text style={styles.date}>
            {date}
          </Text>
        </View>

        <View style={styles.rating}>
          <Ionicons
            name="star"
            size={14}
            color={theme.colors.rating}
          />

          <Text style={styles.ratingText}>
            {rating.toFixed(1)}
          </Text>
        </View>
      </View>

      <Text style={styles.review}>
        {review}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing[4],
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.disabled,
  },

  userInfo: {
    flex: 1,
    marginLeft: theme.spacing[3],
  },

  name: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },

  date: {
    marginTop: 2,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.tertiary,
  },

  rating: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.secondary[50],
    paddingHorizontal: theme.spacing[2],
    paddingVertical: 4,
    borderRadius: theme.radius.full,
  },

  ratingText: {
    marginLeft: 4,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },

    review: {
        marginTop: theme.spacing[4],
        fontFamily: theme.typography.family.regular,
        fontSize: theme.typography.size.base,
        lineHeight: theme.typography.lineHeight.base,
        color: theme.colors.text.secondary,
    },
});