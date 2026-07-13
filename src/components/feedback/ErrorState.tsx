import Ionicons from "@react-native-vector-icons/ionicons";
import {
    StyleSheet,
    Text,
    View,
} from "react-native";

import { Button } from "@/components/buttons/Button";
import { theme } from "@/themes";

interface ErrorStateProps {
    title?: string;
    description?: string;
    buttonTitle?: string;
    onRetry?: () => void;
}

export default function ErrorState({
    title = "Something went wrong",
    description = "Please try again.",
    buttonTitle = "Try Again",
    onRetry,
}: ErrorStateProps) {
    return (
        <View style={styles.container}>
            <View style={styles.icon}>
                <Ionicons
                    name="alert-circle-outline"
                    size={48}
                    color={theme.colors.danger[500]}
                />
            </View>

            <Text style={styles.title}>
                {title}
            </Text>

            <Text style={styles.description}>
                {description}
            </Text>

            {!!onRetry && (
                <Button
                    title={buttonTitle}
                    onPress={onRetry}
                />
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

    icon: {
        width: 88,
        height: 88,
        borderRadius: theme.radius.full,
        backgroundColor: theme.colors.danger[50],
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
        marginTop: theme.spacing[8],
        marginBottom: theme.spacing[24],
        textAlign: "center",
        color: theme.colors.text.secondary,
        fontFamily: theme.typography.family.regular,
        fontSize: theme.typography.size.sm,
    },
});