// src/features/profile/constants/profile-menu.ts

import type { ComponentProps } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import type { Href } from "expo-router";

export type IoniconName = ComponentProps<typeof Ionicons>["name"];

export interface ProfileMenuItem {
    id: string;
    title: string;
    icon: IoniconName;
    route: Href;
    onPress?: () => void;
}

export interface ProfileMenuSection {
    title: string;
    data: ProfileMenuItem[];
}

export const PROFILE_MENU: ProfileMenuSection[] = [
    {
        title: "Personal",
        data: [
            // {
            //     id: "profile",
            //     title: "My Profile",
            //     icon: "person-outline",
            //     route: "/profile/edit",
            // },
            {
                id: "address",
                title: "Manage Address",
                icon: "location-outline",
                route: "/addresses",
            },
            {
                id: "payment",
                title: "Payment Methods",
                icon: "card-outline",
                route: "/profile/payment-methods",
            },
        ],
    },
    {
        title: "Orders",
        data: [
            {
                id: "orders",
                title: "My Orders",
                icon: "receipt-outline",
                route: "/profile/orders",
            },
            {
                id: " history",
                title: "Orders History",
                icon: "time-outline",
                route: "/profile/order-history",
            },
            // {
            //     id: "bookings",
            //     title: "My Bookings",
            //     icon: "calendar-outline",
            //     route: "/profile/bookings",
            // },
            {
                id: "coupons",
                title: "My Offers or Coupons",
                icon: "ticket-outline",
                route: "/offers",
            },
            // {
            //     id: "favorites",
            //     title: "Favorites",
            //     icon: "heart-outline",
            //     route: "/profile/favorites",
            // },
        ],
    },
    {
        title: "Preferences",
        data: [
            // {
            //     id: "notifications",
            //     title: "Notifications",
            //     icon: "notifications-outline",
            //     route: "/profile/notifications",
            // },
            {
                id: "settings",
                title: "Settings",
                icon: "settings-outline",
                route: "/profile/settings",
            },
        ],
    },
    {
        title: "Support",
        data: [
            {
                id: "help",
                title: "Help & Support",
                icon: "help-circle-outline",
                route: "/profile/help",
            },
            {
                id: "about",
                title: "About",
                icon: "information-circle-outline",
                route: "/profile/about",
            },
        ],
    },
    // {
    //     title: "Actions",
    //     data: [
    //         {
    //             id: "logout",
    //             title: "Logout",
    //             icon: "log-out-outline",
    //             route: "/(auth)/login",
    //         },
    //     ],
    // },
];