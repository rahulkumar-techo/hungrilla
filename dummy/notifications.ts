import type { IoniconsIconName } from '@react-native-vector-icons/ionicons';

export interface Notification {
    id: string;
    title: string;
    description: string;
    time: string;
    unread: boolean;
    icon: IoniconsIconName;
}



export const notifications: Notification[] = [
    {
        id: '1',
        title: 'Order Accepted',
        description:
            'Pizza Palace has accepted your order and started preparing it.',
        time: '2 min ago',
        unread: true,
        icon: 'restaurant-outline',
    },
    {
        id: '2',
        title: 'Driver Arriving',
        description: 'Rahul is arriving in 3 minutes.',
        time: '5 min ago',
        unread: false,
        icon: 'bicycle-outline',
    },
    {
        id: '3',
        title: 'Order Picked Up',
        description: 'Your food has been picked up by the delivery partner.',
        time: '12 min ago',
        unread: true,
        icon: 'bag-check-outline',
    },
    {
        id: '4',
        title: 'Payment Received',
        description: '₹845 has been credited to your wallet.',
        time: '1 hour ago',
        unread: false,
        icon: 'wallet-outline',
    },
    {
        id: '5',
        title: 'Order Delivered',
        description: 'Enjoy your meal! Your order has been delivered.',
        time: 'Yesterday',
        unread: false,
        icon: 'checkmark-done-circle-outline',
    },
    {
        id: '6',
        title: 'Special Offer',
        description: 'Flat 50% OFF on your next food order.',
        time: '2 days ago',
        unread: true,
        icon: 'gift-outline',
    },
    {
        id: '7',
        title: 'Special Offer',
        description: 'Flat 50% OFF on your next food order.',
        time: '2 days ago',
        unread: true,
        icon: 'gift-outline',
    },
    {
        id: '8',
        title: 'Special Offer',
        description: 'Flat 50% OFF on your next food order.',
        time: '2 days ago',
        unread: true,
        icon: 'gift-outline',
    },
];