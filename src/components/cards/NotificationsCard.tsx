import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import Card from './Card';

import { theme } from '@/themes';
import Avatar from '../ui/Avatar';

interface NotificationCardProps {
    title: string;
    description: string;
    time: string;
    avatar?: string;
    icon?: keyof typeof Ionicons.glyphMap;
    unread?: boolean;
    onPress?: () => void;
}

const NotificationCard = ({
    title,
    description,
    time,
    avatar,
    icon = 'notifications-outline',
    unread = false,
    onPress,
}: NotificationCardProps) => {
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.pressable,
                pressed && styles.pressed,
            ]}
        >
            <Card
                borderless
                style={[
                    styles.container,
                    {
                        backgroundColor: unread
                            ? theme.colors.primary[50]
                            : theme.colors.surface.primary,
                        borderColor: unread
                            ? theme.colors.primary[100]
                            : theme.colors.border.light,
                    },
                ]}
            >
                {unread && <View style={styles.accentBar} />}

                <View style={styles.left}>
                    {avatar ? (
                        <Avatar source={{ uri: avatar }} size={52} />
                    ) : (
                        <View
                            style={[
                                styles.iconContainer,
                                unread && styles.iconContainerUnread,
                            ]}
                        >
                            <Ionicons
                                name={icon}
                                size={24}
                                color={theme.colors.primary[500]}
                            />
                        </View>
                    )}
                </View>

                <View style={styles.content}>
                    <View style={styles.header}>
                        <Text
                            style={styles.title}
                            numberOfLines={1}
                        >
                            {title}
                        </Text>

                        <Text style={styles.time}>{time}</Text>
                    </View>

                    <Text
                        numberOfLines={2}
                        style={styles.description}
                    >
                        {description}
                    </Text>
                </View>

                <View style={styles.right}>
                    {unread && <View style={styles.dot} />}

                    <Ionicons
                        name="chevron-forward"
                        size={18}
                        color={theme.colors.surface.pressed[400]}
                    />
                </View>
            </Card>
        </Pressable>
    );
};

export default NotificationCard;

const styles = StyleSheet.create({
    pressable: {
        width: '100%',
        alignSelf: 'stretch',
    },

    pressed: {
        opacity: 0.9,
        transform: [{ scale: 0.995 }],
    },

    container: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'flex-start',
        overflow: 'hidden',

        // padding: theme.spacing[4],
        borderRadius: theme.radius.lg,

        borderWidth: 1,

        marginBottom: theme.layout.cardGap,

        ...theme.shadow.md,
    },

    accentBar: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 4,
        backgroundColor: theme.colors.primary[500],
    },

    left: {
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: theme.spacing[3],
    },

    iconContainer: {
        width: 52,
        height: 52,
        borderRadius: 26,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.primary[50],
    },

    iconContainerUnread: {
        backgroundColor: theme.colors.primary[100],
    },

    content: {
        // flex: 1,
        // gap: 4,
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    title: {
        flex: 1,
        marginRight: 8,
        fontSize: theme.typography.size.base,
        fontWeight: '600',
        color: theme.colors.text.primary,
    },

    time: {
        fontSize: theme.typography.size.xs,
        color: theme.colors.text.tertiary,
    },

    description: {
        fontSize: theme.typography.size.md,
        lineHeight: theme.typography.lineHeight.md,
        color: theme.colors.text.secondary,
    },

    right: {
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 52,
        marginLeft: theme.spacing[2],
    },

    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: theme.colors.primary[500],
        borderWidth: 2,
        borderColor: theme.colors.surface.primary,
    },
});