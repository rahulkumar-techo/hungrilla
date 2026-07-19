import { useState, useCallback } from "react";
import * as Location from "expo-location";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usersApi } from "@/apis/users.api";
import { useUserStore, LocationCoordinates } from "@/store/user.store";

export interface GeocodeComponents {
    street: string;
    area: string;
    district: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
}

export interface UseLocationResult {
    location: (LocationCoordinates & { components: GeocodeComponents }) | null;
    errorMsg: string | null;
    isLoading: boolean;
    hasPermission: boolean;
    checkPermission: () => Promise<boolean>;
    refreshLocation: () => Promise<(LocationCoordinates & { components: GeocodeComponents }) | null>;
}

export const useLocation = (): UseLocationResult => {
    const [location, setLocation] = useState<(LocationCoordinates & { components: GeocodeComponents }) | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [hasPermission, setHasPermission] = useState<boolean>(false);

    const queryClient = useQueryClient();
    const user = useUserStore((state) => state.user);
    const updateCurrentLocation = useUserStore((state) => state.updateCurrentLocation);

    const { mutateAsync: sendLocationToBackend } = useMutation({
        mutationFn: usersApi.updateLocation,
        onSuccess: () => {
            if (user?.id) {
                queryClient.invalidateQueries({ queryKey: ["user", user.id] });
            }
        },
        onError: (err) => console.error("❌ Location Sync Failed:", err),
    });

    // Read-only OS permission probe. Does NOT prompt — used by the gateway to
    // decide whether to surface the LocationCard.
    const checkPermission = useCallback(async (): Promise<boolean> => {
        try {
            const { status } = await Location.getForegroundPermissionsAsync();
            const granted = status === "granted";
            setHasPermission(granted);
            return granted;
        } catch {
            setHasPermission(false);
            return false;
        }
    }, []);

    const refreshLocation = async (): Promise<(LocationCoordinates & { components: GeocodeComponents }) | null> => {
        setIsLoading(true);
        setErrorMsg(null);

        try {
            let { status } = await Location.getForegroundPermissionsAsync();
            if (status !== "granted") {
                const requested = await Location.requestForegroundPermissionsAsync();
                status = requested.status;
            }

            if (status !== "granted") {
                setErrorMsg("Permission denied");
                setHasPermission(false);
                return null;
            }

            setHasPermission(true);

            const current = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });
            const { latitude, longitude } = current.coords;

            const geocode = await Location.reverseGeocodeAsync({ latitude, longitude });
            let address: string | null = null;
            let components: GeocodeComponents = {
                street: "",
                area: "",
                district: "",
                city: "",
                state: "",
                pincode: "",
                country: "",
            };

            if (geocode && geocode.length > 0) {
                const p = geocode[0];
                // console.log(JSON.stringify(p, null, 2))
                const formattedAddress = (p.formattedAddress ?? "")
                    .replace(/^[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3},\s*/i, "")
                    .trim();
                components = {
                    street: p.formattedAddress?.split(",")[1]?.trim() || p.city || "",
                    area: formattedAddress ?? "",
                    district: p.district ?? "",
                    city: p.city ?? p.subregion ?? "",
                    state: p.region ?? "",
                    pincode: p.postalCode ?? "",
                    country: p.country ?? "",
                };
                address = [components.street, components.area, components.district, components.city, components.state, components.pincode, components.country]
                    .filter(Boolean)
                    .join(", ");
            }

            const payload: LocationCoordinates & { components: GeocodeComponents } = {
                address: address ?? "",
                lat: latitude,
                lng: longitude,
                components,
            };
            setLocation(payload);

            // 1. Instantly write directly to the local single-source-of-truth state 
            updateCurrentLocation(payload);

            // 2. Synchronize mirrored backend database fields asynchronously
            if (user?.id) {
                await sendLocationToBackend({
                    id: user.id,
                    body: { lat: latitude, lng: longitude, updatedAt: new Date().toISOString() },
                });
            }

            return payload;
        } catch (e: any) {
            setErrorMsg(e?.message || "Location fetch failed");
            return null;
        } finally {
            setIsLoading(false);
        }
    };

    return { location, errorMsg, isLoading, hasPermission, checkPermission, refreshLocation };
};
