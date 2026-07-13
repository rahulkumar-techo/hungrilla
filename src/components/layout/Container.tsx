import { ReactNode } from "react";
import { StyleProp, View, ViewStyle } from "react-native";
import { theme } from "@/themes";

type ContainerProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  maxWidth?: number;
  paddingHorizontal?: number;
  paddingVertical?: number;
  flex?: ViewStyle["flex"];
  alignItems?: ViewStyle["alignItems"];
  justifyContent?: ViewStyle["justifyContent"];
};

export default function Container({
  children,
  style,
  maxWidth = theme.layout.maxWidth,
  paddingHorizontal = 0,
  paddingVertical = 0,
  flex,
  alignItems,
  justifyContent,
}: ContainerProps) {
  return (
    <View
      style={[
        {
          flex,
          width: "100%",
          maxWidth,
          alignSelf: "center",
          paddingHorizontal,
          paddingVertical,
          alignItems,
          justifyContent,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}