import { StyleSheet, View } from "react-native";
import { theme } from "@/themes";

/**
 * Thin dashed rule between menu items, matching the reference design's flat
 * list style (no card backgrounds/shadows — items are separated by a line,
 * not a gap). `borderStyle: "dashed"` renders natively on iOS and modern
 * Android/RN — if you're on an older RN version where Android renders it
 * solid, swap this for a row of small fixed-width dash Views instead.
 */
export default function RestaurantMenuSeparator() {
    return <View style={styles.line} />;
}

const styles = StyleSheet.create({
    line: {
        borderBottomWidth: 1,
        borderStyle: "dashed",
        borderColor: theme.colors.border.light,
    },
});