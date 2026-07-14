import Ionicons from "@react-native-vector-icons/ionicons";
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import { theme } from "@/themes";

interface Props {
  visible: boolean;
  onClose: () => void;
}

const MAP =
  "https://ubilabs.com/media/pages/google-maps/api-sdk/0d03d47c02-1707910110/data-driven-styling-style-examples.png";

export default function FullScreenMap({
  visible,
  onClose,
}: Props) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      statusBarTranslucent
    >
      <View style={styles.container}>

        <Image
          source={{ uri: MAP }}
          style={styles.map}
        />

       

        <Pressable
          style={styles.close}
          onPress={onClose}
        >
          <Ionicons
            name="close"
            size={26}
            color={theme.colors.black}
          />
        </Pressable>

        <Pressable style={styles.location}>
          <Ionicons
            name="locate"
            size={24}
            color={theme.colors.primary[500]}
          />
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },

  map: {
    flex: 1,
  },

  close: {
    position: "absolute",
    top: 60,
    right: theme.spacing[5],

    width: theme.avatar.lg,
    height: theme.avatar.lg,

    borderRadius: theme.avatar.lg / 2,

    backgroundColor: theme.colors.surface.primary,

    alignItems: "center",
    justifyContent: "center",

    ...theme.shadow.md,
  },

  location: {
    position: "absolute",
    bottom: theme.spacing[10],
    right: theme.spacing[5],

    width: theme.avatar.xl,
    height: theme.avatar.xl,

    borderRadius: theme.avatar.xl / 2,

    backgroundColor: theme.colors.surface.primary,

    alignItems: "center",
    justifyContent: "center",

    ...theme.shadow.md,
  },

});