import Ionicons from '@react-native-vector-icons/ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { theme } from '@/themes';

interface NotificationHeaderProps {
    unreadCount?: number;
    onSettingsPress?: () => void;
}

const NotificationHeader = ({
    unreadCount = 0,
    onSettingsPress,
}: NotificationHeaderProps) => {
    const router = useRouter();

    return (
        <View style={styles.container}>
            <Pressable
                style={styles.iconButton}
                onPress={router.back}
                hitSlop={8}
            >
                <Ionicons
                    name="arrow-back"
                    size={22}
                    color={theme.colors.text.primary}
                />
            </Pressable>

            <View style={styles.titleContainer}>
                <Text style={styles.title}>
                    Notifications
                </Text>

                {unreadCount > 0 && (
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>
                            {unreadCount}
                        </Text>
                    </View>
                )}
            </View>

            <Pressable
                style={styles.iconButton}
                onPress={onSettingsPress}
                hitSlop={8}
            >
                <Ionicons
                    name="settings-outline"
                    size={22}
                    color={theme.colors.text.primary}
                />
            </Pressable>
        </View>
    );
};

export default NotificationHeader;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: theme.spacing[4],
        paddingVertical: theme.spacing[3],
        backgroundColor: theme.colors.surface.primary,
    },

    iconButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },

    titleContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: theme.spacing[2],
    },

    title: {
        fontSize: theme.typography.size.xl,
        fontWeight: '700',
        color: theme.colors.text.primary,
    },

    badge: {
        minWidth: 22,
        height: 22,
        borderRadius: 11,
        paddingHorizontal: 6,
        backgroundColor: theme.colors.primary[500],
        alignItems: 'center',
        justifyContent: 'center',
    },

    badgeText: {
        color: '#FFF',
        fontSize: theme.typography.size.xs,
        fontWeight: '700',
    },
});