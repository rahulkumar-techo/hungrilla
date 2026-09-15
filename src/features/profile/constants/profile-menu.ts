import type { ComponentProps } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import type { Href } from "expo-router";
import { ROUTES } from "@/constant/routes";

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
            {
                id: "address",
                title: "Manage Address",
                icon: "location-outline",
                route: ROUTES.ADDRESSES.LIST,
            },
            {
                id: "payment",
                title: "Payment Settings",
                icon: "card-outline",
                route: ROUTES.PROFILE.PAYMENTS,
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
                route: ROUTES.PROFILE.ORDERS,
            },
            {
                id: "history",
                title: "Orders History",
                icon: "time-outline",
                route: ROUTES.PROFILE.ORDER_HISTORY,
            },
            {
                id: "coupons",
                title: "My Offers or Coupons",
                icon: "ticket-outline",
                route: ROUTES.OFFERS,
            },
        ],
    },
    {
        title: "Preferences",
        data: [
            {
                id: "settings",
                title: "Settings",
                icon: "settings-outline",
                route: ROUTES.PROFILE.SETTINGS,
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
                route: ROUTES.PROFILE.HELP,
            },
            {
                id: "about",
                title: "About",
                icon: "information-circle-outline",
                route: ROUTES.PROFILE.ABOUT,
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