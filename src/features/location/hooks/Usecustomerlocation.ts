import { useCallback, useState } from "react";
import * as Location from "expo-location";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usersApi } from "@/apis/users.api";
import { useUserStore } from "@/store/user.store";

export interface CurrentLocation {
    lat: number;
    lng: number;
}

export interface GeocodeComponents {
    street: string;
    area: string;
    district: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
}

export type LocationWithAddress = CurrentLocation & { components: GeocodeComponents };

export interface UseLocationResult {
    location: LocationWithAddress | null;
    errorMsg: string | null;
    isLoading: boolean;
    hasPermission: boolean;
    checkPermission: () => Promise<boolean>;
    /** Gets current device location, resolves its address, and syncs it to the backend. */
    refreshLocation: () => Promise<LocationWithAddress | null>;
    /** Reverse-geocodes an arbitrary {lat, lng} without touching device GPS or the backend. */
    getAddressByCurrentLocation: (loc: CurrentLocation) => Promise<GeocodeComponents | null>;
    /** Sends a {lat, lng} pair to the backend without re-fetching or re-geocoding. */
    updateLocation: (loc: CurrentLocation) => Promise<void>;
    /**
     * Fetches current device location + address, but only syncs to the backend
     * if it differs from `storedLocation` by more than `thresholdMeters`
     * (default 300m). Always returns the current location for display,
     * regardless of whether a sync happened.
     */
    syncIfLocationChanged: (
        storedLocation: CurrentLocation | null | undefined,
        thresholdMeters?: number
    ) => Promise<LocationWithAddress | null>;
}

// ---- helpers (module-scoped, no React needed) -----------------------------

const PLUS_CODE_REGEX = /^[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3},\s*/i;

const EMPTY_COMPONENTS: GeocodeComponents = {
    street: "",
    area: "",
    district: "",
    city: "",
    state: "",
    pincode: "",
    country: "",
};

const parseGeocodeComponents = (p: Location.LocationGeocodedAddress): GeocodeComponents => {
    const formattedAddress = (p.formattedAddress ?? "").replace(PLUS_CODE_REGEX, "").trim();

    return {
        street: p.formattedAddress?.split(",")[1]?.trim() || p.city || "",
        area: formattedAddress,
        district: p.district ?? "",
        city: p.city ?? p.subregion ?? "",
        state: p.region ?? "",
        pincode: p.postalCode ?? "",
        country: p.country ?? "",
    };
};

/** Reverse-geocodes any {lat, lng} into address components. */
const getAddressByCoords = async (loc: CurrentLocation): Promise<GeocodeComponents> => {
    const { lat, lng } = loc;
    const geocode = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });

    if (!geocode || geocode.length === 0) {
        return EMPTY_COMPONENTS;
    }

    return parseGeocodeComponents(geocode[0]);
};

const ensureForegroundPermission = async (): Promise<boolean> => {
    const { status } = await Location.getForegroundPermissionsAsync();
    if (status === "granted") return true;

    const requested = await Location.requestForegroundPermissionsAsync();
    return requested.status === "granted";
};

const checkForegroundPermission = async (): Promise<boolean> => {
    try {
        const { status } = await Location.getForegroundPermissionsAsync();
        return status === "granted";
    } catch {
        return false;
    }
};

const getCurrentCoords = async (): Promise<CurrentLocation> => {
    const granted = await ensureForegroundPermission();
    if (!granted) {
        throw new Error("Permission denied");
    }

    const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
    });

    return { lat: current.coords.latitude, lng: current.coords.longitude };
};

/**
 * Distance in meters between two coordinates (haversine formula).
 */
export const distanceInMeters = (a: CurrentLocation, b: CurrentLocation): number => {
    const R = 6371000; // Earth radius in meters
    const toRad = (deg: number) => (deg * Math.PI) / 180;

    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);

    const lat1 = toRad(a.lat);
    const lat2 = toRad(b.lat);

    const h =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

    return 2 * R * Math.asin(Math.sqrt(h));
};

/**
 * Returns true if `current` differs from `stored` by more than `thresholdMeters`.
 * Use this instead of exact lat/lng equality — GPS drifts even when stationary.
 */
export const hasLocationChanged = (
    stored: CurrentLocation | null | undefined,
    current: CurrentLocation,
    thresholdMeters: number = 300
): boolean => {
    if (!stored) return true; // no stored location yet -> treat as changed
    return distanceInMeters(stored, current) > thresholdMeters;
};

// ---- hook (customer perspective: one-shot lookups, not continuous) -------

export const useLocation = (): UseLocationResult => {
    const [location, setLocation] = useState<LocationWithAddress | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [hasPermission, setHasPermission] = useState<boolean>(false);

    const queryClient = useQueryClient();
    const user = useUserStore((state) => state.user);

    const { mutateAsync: sendLocationToBackend } = useMutation({
        mutationFn: usersApi.updateLocation,
        onSuccess: () => {
            if (user?.id) {
                queryClient.invalidateQueries({ queryKey: ["user", user.id] });
            }
        },
        onError: (err) => console.error("❌ Location Sync Failed:", err),
    });

    // Read-only OS permission probe. Does NOT prompt — used by callers (e.g. a
    // gateway component) to decide whether to surface location-dependent UI.
    const checkPermission = useCallback(async (): Promise<boolean> => {
        const granted = await checkForegroundPermission();
        setHasPermission(granted);
        return granted;
    }, []);

    // Reusable: sync any coords to the backend without re-fetching GPS or
    // re-running reverse geocoding. Useful when you already have coords
    // from elsewhere (e.g. a map pin drop).
    const updateLocation = useCallback(
        async (loc: CurrentLocation): Promise<void> => {
            if (!user?.id) return;
            await sendLocationToBackend({
                id: user.id,
                body: { lat: loc.lat, lng: loc.lng, updatedAt: new Date().toISOString() },
            });
        },
        [user, sendLocationToBackend]
    );

    // Reusable: reverse-geocode any coords into address components without
    // touching device GPS, permissions, or the backend.
    const getAddressByCurrentLocation = useCallback(
        async (loc: CurrentLocation): Promise<GeocodeComponents | null> => {
            try {
                return await getAddressByCoords(loc);
            } catch (e: any) {
                setErrorMsg(e?.message || "Address lookup failed");
                return null;
            }
        },
        []
    );

    const refreshLocation = useCallback(async (): Promise<LocationWithAddress | null> => {
        setIsLoading(true);
        setErrorMsg(null);

        try {
            const coords = await getCurrentCoords();
            setHasPermission(true);

            const components = await getAddressByCoords(coords);
            const result: LocationWithAddress = { ...coords, components };

            setLocation(result);
            await updateLocation(result);
            return result;
        } catch (e: any) {
            const message = e?.message || "Location fetch failed";
            setErrorMsg(message);
            if (message === "Permission denied") setHasPermission(false);
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [updateLocation]);

    // Fetches current location + address, and only syncs to the backend if it
    // has meaningfully moved from `storedLocation` (e.g. user.currentLocation).
    // Display the returned location regardless — that part isn't gated.
    const syncIfLocationChanged = useCallback(
        async (
            storedLocation: CurrentLocation | null | undefined,
            thresholdMeters: number = 300
        ): Promise<LocationWithAddress | null> => {
            setIsLoading(true);
            setErrorMsg(null);

            try {
                const coords = await getCurrentCoords();
                setHasPermission(true);

                const components = await getAddressByCoords(coords);
                const result: LocationWithAddress = { ...coords, components };
                setLocation(result);

                if (hasLocationChanged(storedLocation, coords, thresholdMeters)) {
                    await updateLocation(coords);
                }

                return result;
            } catch (e: any) {
                const message = e?.message || "Location fetch failed";
                setErrorMsg(message);
                if (message === "Permission denied") setHasPermission(false);
                return null;
            } finally {
                setIsLoading(false);
            }
        },
        [updateLocation]
    );

    return {
        location,
        errorMsg,
        isLoading,
        hasPermission,
        checkPermission,
        refreshLocation,
        getAddressByCurrentLocation,
        updateLocation,
        syncIfLocationChanged,
    };
};