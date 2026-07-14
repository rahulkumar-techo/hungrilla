import type { ComponentProps } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";

export type IoniconName = ComponentProps<typeof Ionicons>["name"];

export interface AboutItem {
  id: string;
  title: string;
  description: string;
  icon: IoniconName;
}

export const APP_INFO = {
  name: "Hungrilla",
  version: "1.0.0",
  tagline: "Fast, Fresh & Delivered.",
  description:
    "Hungrilla is a modern food delivery platform that connects customers with their favorite restaurants, offering fast ordering, secure payments, and real-time order tracking.",
};

export const ABOUT_ITEMS: AboutItem[] = [
  {
    id: "terms",
    title: "Terms & Conditions",
    description: "Read the terms that govern the use of Hungrilla.",
    icon: "document-text-outline",
  },
  {
    id: "privacy",
    title: "Privacy Policy",
    description: "Learn how we collect and protect your information.",
    icon: "shield-checkmark-outline",
  },
  {
    id: "licenses",
    title: "Open Source Licenses",
    description: "View third-party libraries used in the app.",
    icon: "code-slash-outline",
  },
  {
    id: "rate",
    title: "Rate Our App",
    description: "Share your experience on the App Store or Play Store.",
    icon: "star-outline",
  },
  {
    id: "share",
    title: "Share Hungrilla",
    description: "Invite your friends and family.",
    icon: "share-social-outline",
  },
];