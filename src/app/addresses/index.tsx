// src/app/addresses/index.tsx
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import Ionicons from "@react-native-vector-icons/ionicons";

import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/components/ui/ScreenHeader";
import AddressCard from "@/components/cards/AddressCard";
import { Button } from "@/components/buttons/Button";
import { theme } from "@/themes";
import {
  useAddress,
  formatAddress,
  type Address,
} from "@/store/address.store";

export default function AddressList() {
  const router = useRouter();
  const addresses = useAddress((s) => s.addresses);
  const setSelectedAddress = useAddress((s) => s.setSelectedAddress);

  const handleSelect = (address: Address) => {
    setSelectedAddress(address.id);
    router.back();
  };

  return (
    <Screen>
      <ScreenHeader title="Delivery Address" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {addresses.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons
              name="location-outline"
              size={48}
              color={theme.colors.text.tertiary}
            />
            <View style={styles.emptyText}>
              <Text style={styles.emptyTitle}>
                No saved addresses
              </Text>
              <Text style={styles.emptySub}>
                Add a delivery address to continue.
              </Text>
            </View>
          </View>
        ) : (
          addresses.map((address) => (
            <AddressCard
              key={address.id}
              type={address.type}
              title={`${address.name} · ${address.phone}`}
              address={formatAddress(address)}
              isDefault={address.isDefault}
              onPress={() => handleSelect(address)}
              onEdit={() => handleSelect(address)}
            />
          ))
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Add New Address"
          size="lg"
          onPress={() => router.push("/addresses/newAddress")}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingVertical: theme.spacing[5],
  },
  empty: {
    alignItems: "center",
    gap: theme.spacing[3],
    paddingVertical: theme.spacing[12],
  },
  emptyText: {
    alignItems: "center",
  },
  emptyTitle: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },
  emptySub: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },
  footer: {
    padding: theme.spacing[5],
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
    backgroundColor: theme.colors.surface.primary,
  },
});
