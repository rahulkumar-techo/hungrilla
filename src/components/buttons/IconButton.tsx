import { Pressable, StyleSheet } from "react-native";
import Ionicons, { IoniconsIconName } from "@react-native-vector-icons/ionicons";
import { theme } from "../../themes";

interface Props {
  icon: IoniconsIconName;
  onPress?: () => void;
  filled?: boolean;
  size?: number;
}

export function IconButton({
  icon,
  onPress,
  filled,
  size = 56,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.button,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: filled ? theme.colors.primary[500] : theme.colors.surface.secondary,
        },
      ]}
    >
      <Ionicons
        name={icon}
        size={22}
        color={filled ? "#fff" : theme.colors.text.primary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    justifyContent: "center",
    alignItems: "center",
  },
});