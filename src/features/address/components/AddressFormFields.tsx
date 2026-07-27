import TextField from "@/components/form/TextField";
import Chip from "@/components/ui/Chip";
import { type AddressLabel } from "@/features/address/types";
import { ADDRESS_LABELS } from "../hooks/useAddressForm";
import { theme } from "@/themes";
import Ionicons from "@react-native-vector-icons/ionicons";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface AddressFormFieldsProps {
  label: AddressLabel;
  onLabelChange: (label: AddressLabel) => void;

  receiverName: string;
  onReceiverNameChange: (v: string) => void;
  receiverPhone: string;
  onReceiverPhoneChange: (v: string) => void;

  addressLine: string;
  onAddressLineChange: (v: string) => void;
  city: string;
  onCityChange: (v: string) => void;
  pinCode: string;
  onPinCodeChange: (v: string) => void;

  errors: Record<string, string>;
  isLoading: boolean;
  onLocationPress: () => void;
}

export default function AddressFormFields({
  label,
  onLabelChange,
  receiverName,
  onReceiverNameChange,
  receiverPhone,
  onReceiverPhoneChange,
  addressLine,
  onAddressLineChange,
  city,
  onCityChange,
  pinCode,
  onPinCodeChange,
  errors,
  isLoading,
  onLocationPress,
}: AddressFormFieldsProps) {
  return (
    <>
      <Text style={styles.sectionLabel}>Save address as</Text>
      <View style={styles.chips}>
        {ADDRESS_LABELS.map((l) => (
          <Chip key={l} label={l} selected={label === l} onPress={() => onLabelChange(l)} />
        ))}
      </View>

      <View style={styles.fieldHeaderRow}>
        <Text style={styles.fieldHeaderLabel}>Full Address</Text>
        {
          isLoading ? <ActivityIndicator size="small" color={theme.colors.primary[500]} /> : <TouchableOpacity
            style={styles.changeLink}
            onPress={onLocationPress}
            disabled={isLoading}
            activeOpacity={theme.opacity.pressed}
          >
            <Ionicons name="location" size={theme.icon.xs} color={theme.colors.primary[500]} />
            <Text style={styles.changeLinkText}>{addressLine ? "Change" : "Use current location"}</Text>
          </TouchableOpacity>
        }
      </View>

      <TextField
        placeholder="House / Flat / Building / Street"
        value={addressLine}
        multiline
        onChangeText={onAddressLineChange}
        error={errors.addressLine}
        leftIcon="home-outline"
      />

      <View style={styles.row}>
        <View style={styles.half}>
          <TextField
            label="City"
            placeholder="e.g. Ranchi"
            value={city}
            onChangeText={onCityChange}
            error={errors.city}
          />
        </View>
        <View style={styles.half}>
          <TextField
            label="Pin Code"
            placeholder="6-digit pincode"
            value={pinCode}
            onChangeText={onPinCodeChange}
            error={errors.pinCode}
            leftIcon="mail-outline"
            keyboardType="number-pad"
            maxLength={6}
          />
        </View>
      </View>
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
  receiverRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: theme.spacing[3],
    marginBottom: theme.spacing[5],
  },
  receiverFields: {
    flex: 1,
    gap: theme.spacing[3],
  },
  locationIconButton: {
    width: 52,
    height: 52,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[50],
    justifyContent: "center",
    alignItems: "center",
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
