// src/app/(tabs)/cart.tsx
import { Pressable, Text, View, StyleSheet } from "react-native";
import { FlashList } from "@shopify/flash-list";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { useState } from "react";

import Screen from "@/components/layout/Screen";
import Container from "@/components/layout/Container";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { Button } from "@/components/buttons/Button";
import CartItemCard from "@/components/cards/CartItemCard";
import AddressModal from "@/components/ui/AddressModal";
import { useCart } from "@/store/cart.store";
import { useAddress, useSelectedAddress, formatAddress } from "@/store/address.store";
import { theme } from "@/themes";
import { DELIVERY_FEE } from "@/store/order.store";


export default function Cart() {
  const router = useRouter();

  const items = useCart((s) => s.items);
  const updateQuantity = useCart((s) => s.updateQuantity);
  const removeItem = useCart((s) => s.removeItem);

  const savedAddresses = useAddress((s) => s.addresses);
  const selectedAddress = useSelectedAddress();

  const [showAddressModal, setShowAddressModal] = useState(false);
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  // const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0) + DELIVERY_FEE;
  const handleProceed = () => {
    if (!selectedAddress) {
      setShowAddressModal(true);
      return;
    }
    router.push("/payment/orderSummary");
  };

  if (items.length === 0) {
    return (
      <Screen>
        <ScreenHeader title="My Cart" />
        <Container>
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🛒</Text>
            <Text style={styles.emptyTitle}>Your cart is empty</Text>
            <Text style={styles.emptySub}>Add items from the menu</Text>
          </View>
        </Container>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="My Cart" />

      <FlashList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <CartItemCard
            image={item.image}
            name={item.name}
            restaurant={item.restaurantName||"No restrant name"}
            price={item.price}
            quantity={item.quantity}
            onIncrement={() => updateQuantity(item.id, item.quantity + 1)}
            onDecrement={() => updateQuantity(item.id, item.quantity - 1)}
            onRemove={() => removeItem(item.id)}
          />
        )}
      />


      <Container>

        <View style={styles.bottom}>
          {selectedAddress ? (
            <Pressable
              style={styles.addressRow}
              onPress={() => setShowAddressModal(true)}
            >
              <View style={styles.addressCheck}>
                <Ionicons
                  name="checkmark"
                  size={16}
                  color={theme.colors.white}
                />
              </View>
              <View style={styles.addressContent}>
                <Text style={styles.addressTitle}>
                  Deliver to · {selectedAddress.type}
                </Text>
                <Text style={styles.addressLine} numberOfLines={1}>
                  {formatAddress(selectedAddress)}
                </Text>
              </View>
              <Text style={styles.changeText}>Change</Text>
            </Pressable>
          ) : (
            <Pressable
              style={styles.addressPrompt}
              onPress={() => setShowAddressModal(true)}
            >
              <Ionicons
                name="location-outline"
                size={20}
                color={theme.colors.primary[500]}
              />
              <Text style={styles.addressPromptText}>
                Add a delivery address
              </Text>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={theme.colors.text.tertiary}
              />
            </Pressable>
          )}

          <View style={styles.totalRow}>
            <View style={styles.totalLine}>
              <Text style={styles.totalLabel}>Items Selected</Text>
              <Text style={styles.totalValue}>{totalItems}</Text>
            </View>

            {/*
            <View style={styles.totalLine}>
              <Text style={styles.totalLabel}>Item Total</Text>
              <Text style={styles.totalValue}>₹{items.reduce((sum, item) => sum + item.price * item.quantity, 0)}</Text>
            </View>
            <View style={styles.totalLine}>
              <Text style={styles.totalLabel}>Delivery Fee</Text>
              <Text style={[styles.totalValue, styles.freeDelivery]}>₹{DELIVERY_FEE}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.totalLine}>
              <Text style={styles.totalLabel}>Item Total</Text>
              <Text style={styles.totalValue}>₹{total}</Text>
            </View>
            */}
          </View>

          <Button
            title={selectedAddress ? "Proceed to Payment" : "Proceed to Checkout"}
            size="lg"
            onPress={handleProceed}
          />
        </View>
      </Container>


      <AddressModal
        visible={showAddressModal}
        hasSavedAddresses={savedAddresses.length > 0}
        onClose={() => setShowAddressModal(false)}
        onAddAddress={() => {
          setShowAddressModal(false);
          router.push("/addresses/newAddress");
        }}
        onChooseAddress={() => {
          setShowAddressModal(false);
          router.push("/addresses");
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingVertical: theme.spacing[4],
    paddingBottom: theme.spacing[2],
  },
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
  bottom: {
    padding: theme.spacing[5],
    gap: theme.spacing[3],
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
    backgroundColor: theme.colors.surface.primary,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.primary[50],
    borderRadius: theme.radius.lg,
    padding: theme.spacing[3],
  },
  addressCheck: {
    width: 28,
    height: 28,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.success[500],
    justifyContent: "center",
    alignItems: "center",
  },
  addressContent: {
    flex: 1,
    marginLeft: theme.spacing[3],
  },
  addressTitle: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },
  addressLine: {
    marginTop: 2,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.border.light,
    marginVertical: theme.spacing[3],
  },
  changeText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.primary[500],
  },
  addressPrompt: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: theme.colors.border.medium,
    borderRadius: theme.radius.lg,
    padding: theme.spacing[3],
  },
  addressPromptText: {
    flex: 1,
    marginLeft: theme.spacing[2],
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },
  totalRow: {
    gap: theme.spacing[2],
  },
  totalLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },
  totalValue: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },
  freeDelivery: {
    color: theme.colors.success[500],
  },
});
