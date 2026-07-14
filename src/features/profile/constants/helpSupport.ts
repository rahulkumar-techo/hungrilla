import type { ComponentProps } from "react";
import Ionicons from "@react-native-vector-icons/ionicons";

export type IoniconName = ComponentProps<typeof Ionicons>["name"];

export interface HelpSupportItem {
  id: string;
  title: string;
  description: string;
  icon: IoniconName;
}

export const HELP_SUPPORT: HelpSupportItem[] = [
  {
    id: "chat",
    title: "Live Chat",
    description: "Chat with our support team anytime.",
    icon: "chatbubble-ellipses-outline",
  },
  {
    id: "call",
    title: "Call Support",
    description: "+91 98765 43210",
    icon: "call-outline",
  },
  {
    id: "email",
    title: "Email Support",
    description: "support@hungrilla.com",
    icon: "mail-outline",
  },
];