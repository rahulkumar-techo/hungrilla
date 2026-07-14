import { memo } from "react";
import {
    Pressable,
    StyleSheet,
    Text,
    View,
    type StyleProp,
    type ViewStyle,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

import Card from "@/components/cards/Card";
import { theme } from "@/themes";

interface ProfileItemCardProps {
    title: string;
    icon: React.ReactNode;
    onPress?: () => void;
    rightIcon?: React.ReactNode;
    containerStyle?: StyleProp<ViewStyle>;
}

const ProfileItemCard = ({
    title,
    icon,
    onPress,
    rightIcon,
    containerStyle,
}: ProfileItemCardProps) => {
    return (
        <Card style={[styles.card, containerStyle]}>
            <Pressable
                android_ripple={{ color: "#F3F4F6" }}
                onPress={onPress}
                style={styles.container}
            >
                <View style={styles.left}>
                    <View style={styles.iconContainer}>{icon}</View>

                    <Text numberOfLines={1} style={styles.title}>
                        {title}
                    </Text>
                </View>

                {rightIcon ?? (
                    <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={theme.colors.primary[500]}
                    />
                )}
            </Pressable>
        </Card>
    );
};

export default memo(ProfileItemCard);

const styles = StyleSheet.create({
    card: {
        padding: 0,
        overflow: "hidden",
        borderRadius: 18,
        marginBottom: 12,
    },
    container: {
        minHeight: 64,
        paddingHorizontal: 18,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    left: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
    },
    iconContainer: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: "#F7F7F7",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 14,
    },
    title: {
        flex: 1,
        fontSize: 16,
        fontWeight: "500",
        color: "#222",
    },
});