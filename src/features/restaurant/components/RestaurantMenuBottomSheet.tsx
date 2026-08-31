import Ionicons from "@react-native-vector-icons/ionicons";
import { Image } from "expo-image";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { BackHandler, StyleSheet, Text, View } from "react-native";

import {
    BottomSheetBackdrop,
    BottomSheetBackdropProps,
    BottomSheetModal,
    BottomSheetScrollView,
} from "@gorhom/bottom-sheet";

import { Menu } from "@/features/menus";
import { theme } from "@/themes";

type Props = {
    menu: Menu | null;
    onAddToCart?: (menu: Menu) => void;
};

export interface RestaurantMenuBottomSheetRef {
    present: () => void;
    dismiss: () => void;
}

const RestaurantMenuBottomSheet = forwardRef<RestaurantMenuBottomSheetRef, Props>(
    function RestaurantMenuBottomSheet({ menu }, ref) {
        const sheetRef = useRef<BottomSheetModal>(null);
        const [isOpen, setIsOpen] = useState(false);

        const snapPoints = useMemo(() => ["80%"], []);

        const present = useCallback(() => {
            setIsOpen(true);
            sheetRef.current?.present();
        }, []);

        const dismiss = useCallback(() => {
            setIsOpen(false);
            sheetRef.current?.dismiss();
        }, []);

        useImperativeHandle(ref, () => ({ present, dismiss }), [present, dismiss]);

        // Intercept Android back gesture & hardware back button when the bottom sheet is open.
        // This ensures the back gesture dismisses the sheet instead of popping the parent screen (e.g. going back to Home).
        useEffect(() => {
            if (!isOpen) return;

            const onBackPress = () => {
                dismiss();
                return true; // Stop event propagation to React Navigation
            };

            const subscription = BackHandler.addEventListener("hardwareBackPress", onBackPress);
            return () => subscription.remove();
        }, [isOpen, dismiss]);

        const handleSheetChanges = useCallback((index: number) => {
            setIsOpen(index >= 0);
        }, []);

        // Tap-outside-to-close backdrop, fades in with the sheet
        const renderBackdrop = useCallback(
            (props: BottomSheetBackdropProps) => (
                <BottomSheetBackdrop
                    {...props}
                    disappearsOnIndex={-1}
                    appearsOnIndex={0}
                    opacity={0.45}
                    pressBehavior="close"
                />
            ),
            []
        );

        return (
            <BottomSheetModal
                ref={sheetRef}
                index={0}
                snapPoints={snapPoints}
                enableDynamicSizing={false}
                enablePanDownToClose
                onChange={handleSheetChanges}
                onDismiss={() => setIsOpen(false)}
                backdropComponent={renderBackdrop}
                keyboardBehavior="interactive"
                keyboardBlurBehavior="restore"
                backgroundStyle={styles.sheetBackground}
                handleIndicatorStyle={styles.indicator}
            >
                {menu && (
                    <BottomSheetScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.content}
                    >
                        <Image
                            source={{ uri: menu.image }}
                            contentFit="cover"
                            transition={200}
                            cachePolicy="memory-disk"
                            style={styles.image}
                        />

                        <View style={styles.header}>
                            <View>
                                <Text style={styles.name}>{menu.name}</Text>
                                <Text style={styles.price}>₹{menu.price}</Text>
                            </View>

                            <View
                                style={[
                                    styles.vegBadge,
                                    {
                                        backgroundColor:
                                            menu.vegOrNonVeg === "Veg"
                                                ? theme.colors.success[500]
                                                : theme.colors.danger[500],
                                    },
                                ]}
                            >
                                <Text style={styles.vegText}>{menu.vegOrNonVeg}</Text>
                            </View>
                        </View>

                        <View style={styles.ratingRow}>
                            <Ionicons name="star" size={18} color="#F59E0B" />
                            <Text style={styles.rating}>{(menu.rating ?? 0).toFixed(1)}</Text>
                            <Text style={styles.dot}>•</Text>
                            <Text style={styles.category}>{menu.category}</Text>
                        </View>

                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Description</Text>
                            <Text style={styles.description}>{menu.description}</Text>
                        </View>

                        <View style={styles.infoCard}>
                            <InfoRow icon="cube-outline" title="Stock" value={`${menu.stock}`} />
                            <InfoRow
                                icon="checkmark-circle-outline"
                                title="Availability"
                                value={menu.isAvailable ? "Available" : "Unavailable"}
                            />
                            <InfoRow icon="restaurant-outline" title="Restaurant" value={menu.restaurantId} />
                            <InfoRow
                                icon="calendar-outline"
                                title="Created"
                                value={new Date(menu.createdAt).toLocaleDateString()}
                            />
                            <InfoRow
                                icon="calendar-outline"
                                title="Update"
                                value={new Date(menu.updatedAt).toLocaleDateString()}
                            />
                        </View>
                    </BottomSheetScrollView>
                )}
            </BottomSheetModal>
        );
    }
);

export default RestaurantMenuBottomSheet;

type RowProps = {
    icon: string;
    title: string;
    value: string;
};

function InfoRow({ icon, title, value }: RowProps) {
    return (
        <View style={styles.row}>
            <View style={styles.rowLeft}>
                <Ionicons name={icon as any} size={18} color={theme.colors.primary[500]} />
                <Text style={styles.rowTitle}>{title}</Text>
            </View>
            <Text style={styles.rowValue}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    sheetBackground: {
        backgroundColor: theme.colors.background.primary,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
    },

    indicator: {
        width: 48,
        height: 5,
        borderRadius: 3,
        backgroundColor: "#D1D5DB",
    },

    content: {
        padding: theme.spacing[4],
        paddingBottom: theme.spacing[8],
    },

    image: {
        width: "100%",
        height: 220,
        borderRadius: theme.radius.xl,
        marginBottom: theme.spacing[4],
    },

    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    name: {
        fontSize: 24,
        fontWeight: "700",
        color: theme.colors.text.primary,
    },

    price: {
        marginTop: 4,
        fontSize: 22,
        fontWeight: "800",
        color: theme.colors.primary[500],
    },

    vegBadge: {
        borderRadius: 999,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },

    vegText: {
        color: "#fff",
        fontWeight: "700",
        fontSize: 12,
    },

    ratingRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: theme.spacing[3],
        gap: 6,
    },

    rating: {
        fontWeight: "700",
    },

    dot: {
        color: "#9CA3AF",
    },

    category: {
        color: theme.colors.text.secondary,
    },

    section: {
        marginTop: theme.spacing[5],
    },

    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        marginBottom: theme.spacing[2],
    },

    description: {
        lineHeight: 24,
        color: theme.colors.text.secondary,
    },

    infoCard: {
        marginTop: theme.spacing[5],
        borderRadius: theme.radius.xl,
        backgroundColor: theme.colors.background.secondary,
        padding: theme.spacing[4],
        gap: theme.spacing[3],
    },

    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    rowLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },

    rowTitle: {
        color: theme.colors.text.secondary,
        fontWeight: "600",
    },

    rowValue: {
        fontWeight: "700",
        color: theme.colors.text.primary,
        maxWidth: "55%",
        textAlign: "right",
    },
});