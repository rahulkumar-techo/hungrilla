import { Image, Pressable, StyleSheet, View } from "react-native";

import { theme } from "@/themes";
import Chip from "@/components/ui/Chip";

interface Props {
    onPress: () => void;
}

const MAP ="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT29ajzx-nZqamZWiNq_bhKPzOnmBeGJd9yC1PQdH3Hkw&s=10";

export default function ExploreMap({ onPress }: Props) {
    return (
        <Pressable style={styles.container} onPress={onPress}>
            <Image
                source={{ uri: MAP }}
                style={styles.image}
            />
            <View style={styles.hint}>
                <Chip label="Tap to expand  map" />
            </View>

        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: theme.spacing[5],
        height: theme.image.banner,
        borderRadius: theme.radius.lg,
        overflow: "hidden",
    },
    image: {
        flex: 1,
    },
    hint: {
        position: "absolute",
        bottom: theme.spacing[1],
        alignSelf: "center",
        zIndex: 10,
        ...theme.shadow.sm,
    },
});