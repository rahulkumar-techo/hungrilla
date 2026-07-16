import type { IoniconsIconName } from '@react-native-vector-icons/ionicons';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import Avatar from '@/components/ui/Avatar';
import { theme } from '@/themes';

interface NotificationCardProps {
    title: string;
    description?: string;
    time: string;
    avatar?: string;
    image?: string;
    icon?: IoniconsIconName;
    unread?: boolean;
    onPress?: () => void;
}

const NotificationCard = ({
    title,
    description,
    time,
    avatar,
    image,
    icon = 'notifications-outline',
    unread = false,
    onPress,
}: NotificationCardProps) => {
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.container,
                pressed && styles.pressed,
            ]}
        >
            <View style={styles.leading}>
                {avatar ? (
                    <Avatar
                        source={{ uri: avatar }}
                        size={46}
                    />
                ) : (
                    <View style={styles.iconContainer}>
                        <Ionicons
                            name={icon}
                            size={22}
                            color={theme.colors.primary[500]}
                        />
                    </View>
                )}

                {unread && <View style={styles.unreadDot} />}
            </View>

            <View style={styles.content}>
                <Text
                    numberOfLines={2}
                    style={styles.title}
                >
                    {title}
                </Text>

                {description ? (
                    <Text
                        numberOfLines={2}
                        style={styles.description}
                    >
                        {description}
                    </Text>
                ) : null}

                <Text style={styles.time}>{time}</Text>
            </View>

            {image ? (
                <Image
                    source={{ uri: image }}
                    style={styles.thumbnail}
                />
            ) : null}
        </Pressable>
    );
};

export default React.memo(NotificationCard);

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: theme.spacing[4],
        paddingHorizontal: theme.spacing[4],
        backgroundColor: theme.colors.surface.primary,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: theme.colors.border.light,
    },

    pressed: {
        opacity: 0.7,
    },

    leading: {
        marginRight: theme.spacing[3],
        position: 'relative',
    },

    iconContainer: {
        width: 46,
        height: 46,
        borderRadius: 23,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.primary[50],
    },

    unreadDot: {
        position: 'absolute',
        top: 2,
        right: 2,
        width: 20,
        height: 20,
        borderRadius: "100%",
        backgroundColor: theme.colors.primary[500],
        borderWidth: 2,
        borderColor: theme.colors.surface.primary,
    },

    content: {
        flex: 1,
        justifyContent: 'center',
    },

    title: {
        fontSize: theme.typography.size.base,
        fontWeight: '600',
        color: theme.colors.text.primary,
        lineHeight: 22,
    },

    description: {
        marginTop: 2,
        fontSize: theme.typography.size.sm,
        color: theme.colors.text.secondary,
        lineHeight: 20,
    },

    time: {
        marginTop: 4,
        fontSize: theme.typography.size.xs,
        color: theme.colors.text.tertiary,
    },

    thumbnail: {
        width: 56,
        height: 56,
        borderRadius: theme.radius.md,
        marginLeft: theme.spacing[3],
    },
});