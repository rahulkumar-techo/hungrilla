import { StyleSheet, Text, View } from "react-native";
import { APP_INFO } from "../constants/appInfo";
import { theme } from "@/themes";

export default function AppInfoCard() {
    return (
        <View style={styles.container}>
            <Text style={styles.name}>{APP_INFO.name}</Text>

            <Text style={styles.version}>
                Version {APP_INFO.version}
            </Text>

            <Text style={styles.tagline}>
                {APP_INFO.tagline}
            </Text>

            <Text style={styles.description}>
                {APP_INFO.description}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
        paddingVertical: theme.spacing[6] ?? 24, // Fixed to standard array lookup spacing token
        paddingHorizontal: theme.spacing[5] ?? 20,
        backgroundColor: theme.colors.surface.primary,
        marginBottom: theme.spacing[4] ?? 16,
    },
    name: {
        fontFamily: theme.typography.family.bold,
        fontSize: 28,
        color: theme.colors.text.primary,
    },
    version: {
        marginTop: 6,
        fontFamily: theme.typography.family.regular,
        fontSize: 14,
        color: theme.colors.text.secondary,
    },
    tagline: {
        marginTop: 12,
        fontFamily: theme.typography.family.semiBold,
        fontSize: 16,
        // FIX: Picked explicit string key entry shade index 500 from the primary color object map
        color: theme.colors.primary[500],
        textAlign: "center",
    },
    description: {
        marginTop: 16,
        fontFamily: theme.typography.family.regular,
        fontSize: 14,
        lineHeight: 22,
        textAlign: "center",
        color: theme.colors.text.secondary,
        paddingHorizontal: theme.spacing[2] ?? 8,
    },
});
