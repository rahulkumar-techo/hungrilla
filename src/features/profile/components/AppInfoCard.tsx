import { StyleSheet, Text, View } from "react-native";

import Card from "@/components/cards/Card";
import { APP_INFO } from "../constants/appInfo";
import { theme } from "@/themes";

export default function AppInfoCard() {
    return (
        <Card>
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
        </Card>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
        paddingVertical: 24,
        paddingHorizontal: 20,
    },
    name: {
        fontSize: 28,
        fontWeight: "700",
        color: theme.colors.text.primary,
    },
    version: {
        marginTop: 6,
        fontSize: 14,
        color: theme.colors.text.tertiary,
    },
    tagline: {
        marginTop: 12,
        fontSize: 16,
        fontWeight: "600",
        color: theme.colors.primary[500],
        textAlign: "center",
    },
    description: {
        marginTop: 16,
        fontSize: 14,
        lineHeight: 22,
        textAlign: "center",
        color: theme.colors.text.secondary,
    },
});