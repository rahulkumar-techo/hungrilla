import TextField from "@/components/form/TextField";
import { theme } from "@/themes";
import Ionicons from "@react-native-vector-icons/ionicons";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface UserDetail {
  fullName: string;
  phone: string;
  email: string;
}

interface ReceiverDetailsCardProps {
  userDetail: UserDetail | null;
  useMyProfile: boolean;
  onToggleProfile: () => void;
  name: string;
  onNameChange: (v: string) => void;
  phone: string;
  onPhoneChange: (v: string) => void;
  errors: Record<string, string>;
  isLoading: boolean;
  onLocationPress: () => void;
}

export default function ReceiverDetailsCard({
  userDetail,
  useMyProfile,
  onToggleProfile,
  name,
  onNameChange,
  phone,
  onPhoneChange,
  errors,
  isLoading,
  onLocationPress,
}: ReceiverDetailsCardProps) {
  return (
    <>
      <Text style={styles.sectionLabel}>Receiver Details</Text>
      <View style={styles.card}>
        <View style={styles.receiverRow}>
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={onToggleProfile}
            disabled={!userDetail}
            activeOpacity={theme.opacity.pressed}
          >
            <Ionicons
              name={useMyProfile ? "checkbox" : "square-outline"}
              size={theme.icon.md}
              color={
                !userDetail
                  ? theme.colors.text.disabled
                  : useMyProfile
                  ? theme.colors.primary[500]
                  : theme.colors.text.tertiary
              }
            />
            <View style={styles.checkboxTextWrap}>
              <Text style={styles.checkboxLabel}>Use my profile</Text>
              {useMyProfile && userDetail && (
                <Text style={styles.checkboxSubtext}>
                  {userDetail.fullName} • {userDetail.phone.replace(/(\d{5})\d{5}/, "$1xxxxx")}
                </Text>
              )}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.locationIconButton}
            onPress={onLocationPress}
            disabled={isLoading}
            activeOpacity={theme.opacity.pressed}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={theme.colors.primary[500]} />
            ) : (
              <Ionicons name="location" size={theme.icon.sm} color={theme.colors.primary[500]} />
            )}
          </TouchableOpacity>
        </View>

        {!useMyProfile && (
          <View style={styles.receiverFields}>
            <TextField
              label="Full Name"
              placeholder="e.g. Rahul Sharma"
              value={name}
              onChangeText={onNameChange}
              error={errors.name}
              leftIcon="person-outline"
              autoCapitalize="words"
            />
            <TextField
              label="Phone Number"
              placeholder="10-digit mobile number"
              value={phone}
              onChangeText={onPhoneChange}
              error={errors.phone}
              leftIcon="call-outline"
              keyboardType="phone-pad"
              maxLength={10}
            />
          </View>
        )}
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
  card: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.card.radius,
    padding: theme.card.padding,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    marginBottom: theme.spacing[4],
    ...theme.shadow.xs,
  },
  receiverRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: theme.spacing[2],
  },
  checkboxTextWrap: {
    flex: 1,
  },
  checkboxLabel: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },
  checkboxSubtext: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  locationIconButton: {
    width: theme.icon.xl,
    height: theme.icon.xl,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[50],
    alignItems: "center",
    justifyContent: "center",
    marginLeft: theme.spacing[3],
  },
  receiverFields: {
    marginTop: theme.spacing[4],
    gap: theme.spacing[3],
  },
});