import { StyleSheet, View } from "react-native";

import Screen from "@/components/layout/Screen";
import Skeleton from "./Skeleton";
import { theme } from "@/themes";

export default function MenuDetailsSkeleton() {
  return (
    <Screen scroll>
      <Skeleton
        width="100%"
        height={320}
        borderRadius={0}
      />

      <View style={styles.content}>
        <View style={styles.row}>
          <Skeleton width="65%" height={30} />
          <Skeleton width={80} height={30} />
        </View>

        <View style={styles.ratingRow}>
          <Skeleton width={90} height={18} />
          <Skeleton width={70} height={18} />
        </View>

        <View style={styles.section}>
          <Skeleton width={120} height={22} />

          <Skeleton
            width="100%"
            height={14}
            style={styles.line}
          />

          <Skeleton
            width="95%"
            height={14}
            style={styles.line}
          />

          <Skeleton
            width="80%"
            height={14}
            style={styles.line}
          />
        </View>

        <View style={styles.section}>
          <Skeleton width={120} height={22} />

          <Skeleton
            width={180}
            height={18}
            style={styles.line}
          />
        </View>

        <View style={styles.info}>
          <Skeleton width={70} height={16} />
          <Skeleton width={110} height={16} />
        </View>

        <View style={styles.info}>
          <Skeleton width={70} height={16} />
          <Skeleton width={110} height={16} />
        </View>

        <Skeleton
          width="100%"
          height={52}
          borderRadius={theme.radius.lg}
          style={styles.button}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: theme.layout.screenPadding,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: theme.spacing[4],
  },

  ratingRow: {
    flexDirection: "row",
    gap: theme.spacing[3],
    marginTop: theme.spacing[3],
  },

  section: {
    marginTop: theme.spacing[7],
    gap: theme.spacing[2],
  },

  line: {
    marginTop: theme.spacing[1],
  },

  info: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: theme.spacing[5],
  },

  button: {
    marginTop: theme.spacing[8],
    marginBottom: theme.spacing[6],
  },
});