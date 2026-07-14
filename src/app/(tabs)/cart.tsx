// src/app/(tabs)/cart.tsx
import { FlatList, Text, View, StyleSheet } from "react-native";
import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useCart, getTotalItems, getTotalPrice } from "@/store/cart.store";
import CartItemCard from "@/components/cards/CartItemCard";

export default function Cart() {
    const items = useCart((s) => s.items);
    const updateQuantity = useCart((s) => s.updateQuantity);
    const removeItem = useCart((s) => s.removeItem);
    const totalItems = useCart((s) => getTotalItems(s));
    const totalPrice = useCart((s) => getTotalPrice(s));

    if (items.length === 0) {
        return (
            <Screen>
                <ScreenHeader title="My Cart" />
                <View style={styles.empty}>
                    <Text style={styles.emptyEmoji}>🛒</Text>
                    <Text style={styles.emptyTitle}>Your cart is empty</Text>
                    <Text style={styles.emptySub}>Add items from the menu</Text>
                </View>
            </Screen>
        );
    }

    return (
        <Screen>
            <ScreenHeader title="My Cart" />
            <FlatList
                data={items}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <CartItemCard
                        image={item.image}
                        name={item.name}
                        restaurant={item.restaurantName}
                        price={item.price}
                        quantity={item.quantity}
                        onIncrement={() => updateQuantity(item.id, item.quantity + 1)}
                        onDecrement={() => updateQuantity(item.id, item.quantity - 1)}
                        onRemove={() => removeItem(item.id)}
                    />
                )}
                ListFooterComponent={
                    <View style={styles.footer}>
                        <View style={styles.row}>
                            <Text style={styles.label}>Items</Text>
                            <Text style={styles.value}>{totalItems}</Text>
                        </View>
                        <View style={styles.row}>
                            <Text style={styles.totalLabel}>Total</Text>
                            <Text style={styles.totalValue}>₹{totalPrice.toFixed(2)}</Text>
                        </View>
                    </View>
                }
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    empty: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        gap: 12,
    },
    emptyEmoji: {
        fontSize: 64,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: "600",
        color: "#333",
    },
    emptySub: {
        fontSize: 14,
        color: "#888",
    },
    footer: {
        marginTop: 24,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: "#eee",
        gap: 8,
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    label: {
        fontSize: 14,
        color: "#666",
    },
    value: {
        fontSize: 14,
        fontWeight: "500",
        color: "#333",
    },
    totalLabel: {
        fontSize: 18,
        fontWeight: "700",
        color: "#333",
    },
    totalValue: {
        fontSize: 18,
        fontWeight: "700",
        color: "#FF6B35",
    },
});