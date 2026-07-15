// src/app/addresses/new.tsx
import { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";

import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/components/ui/ScreenHeader";
import Chip from "@/components/ui/Chip";
import { Button } from "@/components/buttons/Button";
import TextField from "@/features/payment/components/TextField";
import { theme } from "@/themes";
import {
  useAddress,
  type AddressType,
} from "@/store/address.store";

const TYPES: AddressType[] = ["Home", "Work", "Other"];

export default function NewAddress() {
  const router = useRouter();
  const addAddress = useAddress((s) => s.addAddress);

  const [type, setType] = useState<AddressType>("Home");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const next: Record<string, string> = {};

    if (!name.trim()) next.name = "Name is required";
    if (!phone.trim()) next.phone = "Phone is required";
    else if (!/^\d{10}$/.test(phone.trim()))
      next.phone = "Enter a valid 10-digit phone";
    if (!street.trim()) next.street = "Address is required";
    if (!city.trim()) next.city = "City is required";
    if (!state.trim()) next.state = "State is required";
    if (!pincode.trim()) next.pincode = "Pincode is required";
    else if (!/^\d{6}$/.test(pincode.trim()))
      next.pincode = "Enter a valid 6-digit pincode";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;

    const address = addAddress({
      type,
      name: name.trim(),
      phone: phone.trim(),
      street: street.trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
    });

    Alert.alert("Address saved", undefined, [
      {
        text: "OK",
        onPress: () => {
          // setSelectedAddress is handled inside addAddress,
          // return to the previous screen (cart) so the flow continues.
          router.back();
        },
      },
    ]);

    return address;
  };

  return (
    <Screen keyboard scroll>
      <ScreenHeader title="Add Address" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionLabel}>Save as</Text>
        <View style={styles.chips}>
          {TYPES.map((t) => (
            <Chip
              key={t}
              label={t}
              selected={type === t}
              onPress={() => setType(t)}
            />
          ))}
        </View>

        <TextField
          label="Full Name"
          placeholder="e.g. Rahul Sharma"
          value={name}
          onChangeText={setName}
          error={errors.name}
          leftIcon="person-outline"
          autoCapitalize="words"
        />

        <TextField
          label="Phone Number"
          placeholder="10-digit mobile number"
          value={phone}
          onChangeText={setPhone}
          error={errors.phone}
          leftIcon="call-outline"
          keyboardType="phone-pad"
          maxLength={10}
        />

        <TextField
          label="Flat / House / Street"
          placeholder="e.g. 12, MG Road"
          value={street}
          onChangeText={setStreet}
          error={errors.street}
          leftIcon="location-outline"
        />

        <View style={styles.row}>
          <View style={styles.half}>
            <TextField
              label="City"
              placeholder="e.g. Bengaluru"
              value={city}
              onChangeText={setCity}
              error={errors.city}
            />
          </View>
          <View style={styles.half}>
            <TextField
              label="State"
              placeholder="e.g. Karnataka"
              value={state}
              onChangeText={setState}
              error={errors.state}
            />
          </View>
        </View>

        <TextField
          label="Pincode"
          placeholder="6-digit pincode"
          value={pincode}
          onChangeText={setPincode}
          error={errors.pincode}
          leftIcon="mail-outline"
          keyboardType="number-pad"
          maxLength={6}
        />
      </ScrollView>

      <View style={styles.footer}>
        <Button title="Save Address" onPress={handleSave} size="lg" />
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
  sectionLabel: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[2],
  },
  chips: {
    flexDirection: "row",
    gap: theme.spacing[2],
    marginBottom: theme.spacing[4],
  },
  row: {
    flexDirection: "row",
    gap: theme.spacing[3],
  },
  half: {
    flex: 1,
  },
  footer: {
    padding: theme.spacing[5],
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
    backgroundColor: theme.colors.surface.primary,
  },
});
