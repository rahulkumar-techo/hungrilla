import { useState, useEffect } from "react";
import { Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { type AddressLabel } from "@/features/address/types";
import { useLocation } from "@/features/location/hooks/Usecustomerlocation";
import { useUserStore } from "@/store/user.store";
import { useAddUserAddress, useUpdateUserAddress } from "@/features/customer/hooks/useUserMutation";
import { usersApi } from "@/apis/users.api";

export const ADDRESS_LABELS: AddressLabel[] = ["Home", "Work", "Other"];
export { type AddressLabel } from "@/features/address/types";

export interface AddressStateForm {
  label: AddressLabel;
  addressLine: string;
  city: string;
  pinCode: string;
  lat: number;
  lng: number;
  receiverName: string;
  receiverPhone: string;
}

export function useAddressForm() {
    const router = useRouter();
    const params = useLocalSearchParams<{ edit?: string; id?: string }>();
    const { refreshLocation, isLoading: locationLoading } = useLocation();
    const profile = useUserStore((state) => state.user);

    const addMutation = useAddUserAddress();
    const updateMutation = useUpdateUserAddress();

    const isEditing = Boolean(params.edit && params.id);
    const editAddressId = params.id || null;

    const [label, setLabel] = useState<AddressLabel>("Home");
    const [addressLine, setAddressLine] = useState("");
    const [city, setCity] = useState("");
    const [pinCode, setPinCode] = useState("");
    const [lat, setLat] = useState(0);
    const [lng, setLng] = useState(0);

    const [receiverName, setReceiverName] = useState("");
    const [receiverPhone, setReceiverPhone] = useState("");

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const initProfile = () => {
            if (profile) {
                setReceiverName((prev) => prev || profile.name || "");
                setReceiverPhone((prev) => prev || profile.phone || "");
            }
        };
        initProfile();
    }, [profile]);

    useEffect(() => {
        if (isEditing && editAddressId) {
            const loadAddress = async () => {
                try {
                    const data = await usersApi.getUserAddresses(profile?.id || "");
                    const found = data.addresses.find((a) => a.id === editAddressId);
                    if (found) {
                        setLabel(found.label as AddressLabel || "Home");
                        setAddressLine(found.addressLine || "");
                        setCity(found.city || "");
                        setPinCode(found.pinCode || "");
                        setLat(found.lat || 0);
                        setLng(found.lng || 0);
                    }
                } catch (e) {
                    console.error("Failed to load address for edit", e);
                }
            };
            loadAddress();
        }
    }, [isEditing, editAddressId, profile?.id]);

    const handleAutofillLocation = async () => {
        const result = await refreshLocation();

        if (!result) {
            Alert.alert(
                "Location Error",
                "Could not fetch your current location. Please grant permission or enter manually."
            );
            return;
        }

        const { street: fetchedStreet, area: fetchedArea, district, city: fetchedCity, pincode: fetchedPincode } =
            result.components;

        setAddressLine((prev) => prev || [fetchedStreet, fetchedArea, district].filter(Boolean).join(", ") || fetchedStreet || "");
        setCity(fetchedCity);
        setPinCode(fetchedPincode);
        setLat(result.lat);
        setLng(result.lng);
    };

    const validate = () => {
        const next: Record<string, string> = {};

        if (!receiverName.trim()) next.receiverName = "Name is required";
        if (!/^\d{10}$/.test(receiverPhone.trim())) next.receiverPhone = "Enter a valid 10-digit phone";

        if (!label) next.label = "Label is required";
        if (!addressLine.trim()) next.addressLine = "Address is required";
        if (!city.trim()) next.city = "City is required";
        if (!/^\d{6}$/.test(pinCode.trim())) next.pinCode = "Enter a valid 6-digit pincode";

        setErrors(next);
        return !Object.keys(next).length;
    };

    const handleSave = async () => {
        if (!validate()) return;
        if (!profile?.id) {
            Alert.alert("Error", "User not found. Please login again.");
            return;
        }

        const payloadBody = {
            label,
            addressLine: addressLine.trim(),
            city: city.trim(),
            pinCode: pinCode.trim(),
            lat,
            lng,
            isDefault: false,
        };

        setIsSubmitting(true);

        try {
            if (isEditing && editAddressId) {
                await updateMutation.mutateAsync({
                    userId: profile.id,
                    addressId: editAddressId,
                    body: payloadBody,
                });
                Alert.alert("Success", "Address updated", [{ text: "OK", onPress: router.back }]);
            } else {
               await addMutation.mutateAsync({
                    id: profile.id,
                    body: payloadBody,
                });
                Alert.alert("Success", "Address saved", [{ text: "OK", onPress: router.back }]);
            }
        } catch (e: any) {
            Alert.alert("Error", e?.response?.data?.message || "Failed to save address");
        } finally {
            setIsSubmitting(false);
        }
    };

    return {
        label,
        onLabelChange: setLabel,

        receiverName,
        onReceiverNameChange: setReceiverName,
        receiverPhone,
        onReceiverPhoneChange: setReceiverPhone,

        addressLine,
        onAddressLineChange: setAddressLine,
        city,
        onCityChange: setCity,
        pinCode,
        onPinCodeChange: setPinCode,
        lat,
        lng,

        errors,
        isLoading: locationLoading || isSubmitting,
        isEditing,
        handleAutofillLocation,
        handleSave,
    };
}
