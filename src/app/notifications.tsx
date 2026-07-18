import React, { useCallback } from 'react';
import { View } from 'react-native';
import { FlashList, ListRenderItem } from '@shopify/flash-list';
import { useRouter } from 'expo-router';

import Screen from '@/components/layout/Screen';
import NotificationHeader from '@/features/notification/components/NotificationHeader';
import NotificationsCard from '@/features/notification/components/NotificationsCard';
import { Notification, notifications } from '../../dummy/notifications';
import { theme } from '@/themes';

import Animated, {
    FadeInDown,
    LinearTransition,
} from 'react-native-reanimated';


const Separator = () => (
    <View style={{ height: theme.layout.cardGap }} />
);

const NotificationsScreen = () => {
    const router = useRouter();

    const renderItem = useCallback<ListRenderItem<Notification>>(
        ({ item, index }) => (
            <Animated.View
                entering={FadeInDown.delay(index * 60)
                    .duration(400)
                    .springify()}
                layout={LinearTransition.springify()}
            >
                <NotificationsCard
                    title={item.title}
                    description={item.description}
                    time={item.time}
                    unread={item.unread}
                    icon={item.icon}
                    onPress={() =>
                        router.push({
                            pathname: '/notification/[id]',
                            params: { id: item.id },
                        })
                    }
                />
            </Animated.View>
        ),
        [router]
    );

    return (
        <Screen>
            <Animated.View
                entering={FadeInDown.duration(500)}
            >
                <NotificationHeader />

            </Animated.View>
            <FlashList
                data={notifications}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                ItemSeparatorComponent={Separator}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingBottom: theme.spacing[6],
                }}
            />
        </Screen>
    );
};

export default NotificationsScreen;