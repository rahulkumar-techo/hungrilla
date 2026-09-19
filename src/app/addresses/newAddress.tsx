import { ScrollView, StyleSheet, View } from "react-native";

import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/features/profile/components/ScreenHeader";
import { Button } from "@/components/buttons/Button";
import { theme } from "@/themes";
import { useAddressForm } from "@/features/address/hooks/useAddressForm";
import AddressFormFields from "@/features/address/components/AddressFormFields";


export default function NewAddress() {
  const form = useAddressForm();

  return (
    <Screen centerContentOnTablet keyboard scroll stickyHeaderIndices={[0]} safeArea={["bottom","top"]}>
      <ScreenHeader title={form.isEditing ? "Edit Address" : "Add Address"} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <AddressFormFields
          label={form.label}
          onLabelChange={form.onLabelChange}
          receiverName={form.receiverName}
          onReceiverNameChange={form.onReceiverNameChange}
          receiverPhone={form.receiverPhone}
          onReceiverPhoneChange={form.onReceiverPhoneChange}
          addressLine={form.addressLine}
          onAddressLineChange={form.onAddressLineChange}
          city={form.city}
          onCityChange={form.onCityChange}
          pinCode={form.pinCode}
          onPinCodeChange={form.onPinCodeChange}
          errors={form.errors}
          isLoading={form.isLoading}
          onLocationPress={form.handleAutofillLocation}
        />
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerInner}>
          <Button
            title={form.isEditing ? "Update Address" : "Save Address"}
            onPress={form.handleSave}
            size="lg"
            loading={form.isLoading}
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
