import { useState } from "react";
import { Alert } from "react-native";
import { useRouter } from "expo-router";
import { useAddress, type AddressType } from "@/store/address.store";
import { useLocation } from "@/features/location/hooks/useLocation.hook";
import { useUserStore } from "@/store/user.store";

export const ADDRESS_TYPES: AddressType[] = ["Home", "Work", "Other"];

interface UserDetail {
    fullName: string;
    phone: string;
    email: string;
}

export function useAddressForm() {
    const router = useRouter();
    const addAddress = useAddress((s) => s.addAddress);
    const { refreshLocation, isLoading } = useLocation();
    const profile = useUserStore((state) => state.user);

    const [userDetail, setUserDetail] = useState<UserDetail | null>(() =>
        profile
            ? {
                  fullName: profile.fullName ?? "",
                  phone: profile.phone ?? "",
                  email: profile.email ?? "",
              }
            : null
    );

    const [type, setType] = useState<AddressType>("Home");
    const [useMyProfile, setUseMyProfile] = useState(true);

    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");

    const [street, setStreet] = useState("");
    const [area, setArea] = useState("");
    const [city, setCity] = useState("");
    const [state, setState] = useState("");
    const [pincode, setPincode] = useState("");

    const [errors, setErrors] = useState<Record<string, string>>({});

    // `userDetail` is initialized lazily from the (already hydrated) profile.
    // It is intentionally not kept in sync via an effect to avoid cascading
    // re-renders; the form captures the profile snapshot at mount.

    const handleAutofillLocation = async () => {
        const result = await refreshLocation();

        if (!result) {
            Alert.alert(
                "Location Error",
                "Could not fetch your current location. Please grant permission or enter manually."
            );
            return;
        }

        const { street: fetchedStreet, area: fetchedArea, district, city: fetchedCity, state: fetchedState, pincode: fetchedPincode } =
            result.components;

        setStreet((prev) => prev || fetchedStreet);
        setArea(fetchedArea || district);
        setCity(fetchedCity);
        setState(fetchedState);
        setPincode(fetchedPincode);
    };

    const getReceiver = () => ({
        name: (useMyProfile && userDetail ? userDetail.fullName ?? "" : name).trim(),
        phone: (useMyProfile && userDetail ? userDetail.phone ?? "" : phone).trim(),
    });

    const validate = () => {
        const next: Record<string, string> = {};
        const { name: finalName, phone: finalPhone } = getReceiver();

        if (!finalName) next.name = "Name is required";
        if (!/^\d{10}$/.test(finalPhone)) next.phone = "Enter a valid 10-digit phone";

        if (!street.trim()) next.street = "Address is required";
        if (!area.trim()) next.area = "Area is required";
        if (!city.trim()) next.city = "City is required";
        if (!state.trim()) next.state = "State is required";

        if (!/^\d{6}$/.test(pincode.trim())) next.pincode = "Enter a valid 6-digit pincode";

        setErrors(next);
        return !Object.keys(next).length;
    };

    const handleSave = () => {
        if (!validate()) return;

        const { name: finalName, phone: finalPhone } = getReceiver();

        addAddress({
            type,
            name: finalName,
            phone: finalPhone,
            street: street.trim(),
            area: area.trim(),
            city: city.trim(),
            state: state.trim(),
            pincode: pincode.trim(),
        });

        Alert.alert("Address saved", "", [{ text: "OK", onPress: router.back }]);
    };

    return {
        // receiver
        userDetail,
        useMyProfile,
        setUseMyProfile,
        name,
        setName,
        phone,
        setPhone,

        // address
        type,
        setType,
        street,
        setStreet,
        area,
        setArea,
        city,
        setCity,
        state,
        setState,
        pincode,
        setPincode,

        // meta
        errors,
        isLoading,
        handleAutofillLocation,
        handleSave,
    };
}