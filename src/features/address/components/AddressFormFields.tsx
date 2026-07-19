import TextField from "@/components/form/TextField";
import Chip from "@/components/ui/Chip";
import { type AddressType } from "@/store/address.store";
import { theme } from "@/themes";
import Ionicons from "@react-native-vector-icons/ionicons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ADDRESS_TYPES } from "../hooks/useAddressForm";

interface AddressFormFieldsProps {
  type: AddressType;
  onTypeChange: (t: AddressType) => void;

  street: string;
  onStreetChange: (v: string) => void;
  area: string;
  onAreaChange: (v: string) => void;
  city: string;
  onCityChange: (v: string) => void;
  state: string;
  onStateChange: (v: string) => void;
  pincode: string;
  onPincodeChange: (v: string) => void;

  errors: Record<string, string>;
  isLoading: boolean;
  onLocationPress: () => void;
}

export default function AddressFormFields({
  type,
  onTypeChange,
  street,
  onStreetChange,
  area,
  onAreaChange,
  city,
  onCityChange,
  state,
  onStateChange,
  pincode,
  onPincodeChange,
  errors,
  isLoading,
  onLocationPress,
}: AddressFormFieldsProps) {
  return (
    <>
      <Text style={styles.sectionLabel}>Save address as</Text>
      <View style={styles.chips}>
        {ADDRESS_TYPES.map((t) => (
          <Chip key={t} label={t} selected={type === t} onPress={() => onTypeChange(t)} />
        ))}
      </View>

      <TextField
        label="House / Flat / Building / Street *"
        placeholder="e.g. Flat 302, 12 MG Road"
        value={street}
        onChangeText={onStreetChange}
        error={errors.street}
        leftIcon="home-outline"
      />

      <View style={styles.fieldHeaderRow}>
        <Text style={styles.fieldHeaderLabel}>Area / Locality</Text>
        <TouchableOpacity
          style={styles.changeLink}
          onPress={onLocationPress}
          disabled={isLoading}
          activeOpacity={theme.opacity.pressed}
        >
          <Ionicons name="location" size={theme.icon.xs} color={theme.colors.primary[500]} />
          <Text style={styles.changeLinkText}>{area ? "Change" : "Use current location"}</Text>
        </TouchableOpacity>
      </View>

      <TextField
        placeholder="Area, sector, landmark"
        value={area}
        multiline
        onChangeText={onAreaChange}
        error={errors.area}
        leftIcon="business-outline"
      />

      <View style={styles.row}>
        <View style={styles.half}>
          <TextField
            label="City"
            placeholder="e.g. Bengaluru"
            value={city}
            onChangeText={onCityChange}
            error={errors.city}
          />
        </View>
        <View style={styles.half}>
          <TextField
            label="State"
            placeholder="e.g. Karnataka"
            value={state}
            onChangeText={onStateChange}
            error={errors.state}
          />
        </View>
      </View>

      <TextField
        label="Pincode"
        placeholder="6-digit pincode"
        value={pincode}
        onChangeText={onPincodeChange}
        error={errors.pincode}
        leftIcon="mail-outline"
        keyboardType="number-pad"
        maxLength={6}
      />
    </>
  );
}

const styles = StyleSheet.create({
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
  fieldHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: theme.spacing[1],
  },
  fieldHeaderLabel: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },
  changeLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  changeLinkText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.xs,
    color: theme.colors.primary[500],
  },
  row: {
    flexDirection: "row",
    gap: theme.spacing[3],
  },
  half: {
    flex: 1,
  },
});