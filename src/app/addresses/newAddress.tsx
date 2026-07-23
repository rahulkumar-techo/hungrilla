import { ScrollView, StyleSheet, View } from "react-native";

import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { Button } from "@/components/buttons/Button";
import { theme } from "@/themes";
import { useAddressForm } from "@/features/address/hooks/useAddressForm";
import ReceiverDetailsCard from "@/features/address/components/ReceiverDetailsCard";
import AddressFormFields from "@/features/address/components/AddressFormFields";



export default function NewAddress() {
  const form = useAddressForm();

  return (
    <Screen keyboard scroll stickyHeaderIndices={[0]}>
      <ScreenHeader title="Add Address" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ReceiverDetailsCard
          userDetail={form.userDetail}
          useMyProfile={form.useMyProfile}
          onToggleProfile={() => form.setUseMyProfile((v) => !v)}
          name={form.name??"Rahul"}
          onNameChange={form.setName}
          phone={form.phone??914287654}
          onPhoneChange={form.setPhone}
          errors={form.errors}
          isLoading={form.isLoading}
          onLocationPress={form.handleAutofillLocation}
        />

        <AddressFormFields
          type={form.type}
          onTypeChange={form.setType}
          street={form.street}
          onStreetChange={form.setStreet}
          area={form.area}
          onAreaChange={form.setArea}
          city={form.city}
          onCityChange={form.setCity}
          state={form.state}
          onStateChange={form.setState}
          pincode={form.pincode}
          onPincodeChange={form.setPincode}
          errors={form.errors}
          isLoading={form.isLoading}
          onLocationPress={form.handleAutofillLocation}
        />
      </ScrollView>

      <View style={styles.footer}>
        <Button title="Save Address" onPress={form.handleSave} size="lg" />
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
  footer: {
    padding: theme.spacing[5],
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
    backgroundColor: theme.colors.surface.primary,
  },
});