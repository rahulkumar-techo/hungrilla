import Ionicons from "@react-native-vector-icons/ionicons";
import { FlashList } from "@shopify/flash-list";
import { useCallback, useMemo, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { theme } from "@/themes";

import { Menu } from "@/features/menus";
import RestaurantMenuBottomSheet, { RestaurantMenuBottomSheetRef } from "./RestaurantMenuBottomSheet";
import RestaurantMenuCard from "./RestaurantMenuCard";
import RestaurantMenuSeparator from "./RestaurantMenuSeparator";

type Props = {
    menus: Menu[];
};

export default function RestaurantMenusSection({ menus }: Props) {
    // Was useRef<BottomSheetModal> — now typed against our own imperative
    // handle since this no longer depends on @gorhom/bottom-sheet at all.
    // Note: BottomSheetModalProvider is no longer required anywhere in the
    // tree for this component (that was only needed for the gorhom library).
    const sheetRef = useRef<RestaurantMenuBottomSheetRef>(null);
    const [selectedMenu, setSelectedMenu] = useState<Menu | null>(null);

    const availableMenus = useMemo(() => menus.filter((item) => item.isAvailable), [menus]);

    const handleCardPress = useCallback((menu: Menu) => {
        setSelectedMenu(menu);
        sheetRef.current?.present();
    }, []);

    const handleAddToCart = useCallback((menu: Menu) => {
        sheetRef.current?.dismiss();
    }, []);

    const renderItem = useCallback(
        ({ item }: { item: Menu }) => <RestaurantMenuCard item={item} onPress={handleCardPress} />,
        [handleCardPress]
    );

    if (availableMenus.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Ionicons name="restaurant-outline" size={56} color={theme.colors.text.tertiary} />
                <Text style={styles.emptyTitle}>No Menu Available</Text>
                <Text style={styles.emptySubtitle}>This restaurant hasn&apos;t added any menu items yet.</Text>
            </View>
        );
    }

    return (
        <>
            <View style={styles.header}>
                <Text style={styles.title}>Popular Menu</Text>
                <Text style={styles.count}>{availableMenus.length} Items</Text>
            </View>

            <FlashList
                data={availableMenus}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderItem}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                ItemSeparatorComponent={RestaurantMenuSeparator}
            />

            <RestaurantMenuBottomSheet ref={sheetRef} menu={selectedMenu} onAddToCart={handleAddToCart} />
        </>
    );
}

const styles = StyleSheet.create({
    header: {
        marginBottom: theme.spacing[4],
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    title: {
        fontSize: 22,
        fontWeight: "700",
        color: theme.colors.text.primary,
    },

    count: {
        fontSize: 14,
        fontWeight: "600",
        color: theme.colors.text.secondary,
    },

    listContent: {
        paddingBottom: theme.spacing[8],
    },

    emptyContainer: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 48,
        gap: theme.spacing[3],
    },

    emptyTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: theme.colors.text.primary,
    },

    emptySubtitle: {
        textAlign: "center",
        color: theme.colors.text.secondary,
        paddingHorizontal: theme.spacing[6],
    },
});