import { useCallback, useMemo } from "react";
import { ScrollView, StyleSheet, Text, View , Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import Ionicons from "@react-native-vector-icons/ionicons";

import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/features/profile/components/ScreenHeader";
import AddressCard from "@/components/cards/AddressCard";
import { Button } from "@/components/buttons/Button";
import { theme } from "@/themes";
import { type Address as LocalAddress, type AddressLabel } from "@/features/address/types";
import { useUserAddresses } from "@/features/customer/hooks/useUserQuery";
import { useDeleteUserAddress } from "@/features/customer/hooks/useUserMutation";
import { useUserStore } from "@/store/user.store";
import { useAddressSelection } from "@/features/address";

export default function AddressList() {
  const router = useRouter();
  const params = useLocalSearchParams<{ select?: string }>();
  const { setSelectedAddress, selectedAddress } = useAddressSelection();
  const profile = useUserStore((s) => s.user);
  const removeAddress = useDeleteUserAddress();

  const shouldFetch = !!profile?.id;
  const { data: addressessApi, isLoading, error } = useUserAddresses(profile?.id as string);

  const addressesFromApi = useMemo(() => {
    if (!addressessApi?.addresses) return [];
    return addressessApi.addresses.map((addr) => ({
      ...addr,
      type: (addr?.label as AddressLabel) || "Other",
    }));
  }, [addressessApi]);

  const isSelecting = params.select === "true";

  const handleSelect = useCallback(
    (address: LocalAddress) => {
      setSelectedAddress(address);
      if (isSelecting) {
        router.back();
      }
    },
    [setSelectedAddress, isSelecting, router]
  );

  const handleEdit = useCallback(
    (addressId: string) => {
      router.push(`/addresses/newAddress?edit=true&id=${addressId}`);
    },
    [router]
  );

  const handleDelete = useCallback(
    (addressId: string) => {
      if (!profile?.id) return;
      removeAddress.mutate(
        { userId: profile.id, addressId },
        {
          onSuccess: () => {
            Alert.alert("Deleted", "Address removed successfully");
          },
          onError: () => {
            Alert.alert("Error", "Could not delete address");
          },
        }
      );
    },
    [profile, removeAddress]
  );

  return (
    <Screen centerContentOnTablet safeArea={["bottom","top"]}>
      <ScreenHeader title="Delivery Address" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {!shouldFetch ? (
          <View style={styles.empty}>
            <Text style={styles.loadingText}>Loading profile...</Text>
          </View>
        ) : isLoading ? (
          <View style={styles.empty}>
            <Text style={styles.loadingText}>Loading addresses...</Text>
          </View>
        ) : error || addressesFromApi.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons
              name="location-outline"
              size={48}
              color={theme.colors.text.tertiary}
            />
            <View style={styles.emptyText}>
              <Text style={styles.emptyTitle}>No saved addresses</Text>
              <Text style={styles.emptySub}>Add a delivery address to continue.</Text>
            </View>
          </View>
        ) : (
          addressesFromApi.map((address) => {
            const selected = !!selectedAddress && selectedAddress.id === address.id;
            return (
              <AddressCard
                key={address.id}
                type={(address?.label as AddressLabel) || "Other"}
                title={address.label}
                address={`${address.addressLine}, ${address.city} - ${address.pinCode}`}
                isDefault={address.isDefault}
                isSelected={selected}
                onPress={() => handleSelect(address as unknown as LocalAddress)}
                onEdit={() => handleEdit(address.id)}
                onDelete={() => handleDelete(address.id)}
              />
            );
          })
        )}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerInner}>
          <Button
            title="Add New Address"
            size="lg"
            onPress={() => router.push("/addresses/newAddress")}
          />
        </View>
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
    paddingHorizontal: theme.spacing[5],
  },
  loadingText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.secondary,
    textAlign: "center",
    marginTop: theme.spacing[12],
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
  footerInner: {
    maxWidth: 640,
    width: "100%",
    alignSelf: "center",
  },
});
