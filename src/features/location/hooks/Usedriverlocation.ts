import { useCallback, useSyncExternalStore } from "react";
import * as Location from "expo-location";
import * as Battery from "expo-battery";
import * as Network from "expo-network";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usersApi } from "@/apis/users.api";
import { useUserStore } from "@/store/user.store";

// NOTE: requires `npx expo install expo-battery expo-network` in addition to expo-location.

export interface CurrentLocation {
    lat: number;
    lng: number;
}

/** A single point in the driver's live tracking stream. */
export interface LiveLocationPoint extends CurrentLocation {
    /** Device-reported speed in meters/second (null if unavailable). */
    speed: number | null;
    /** Device heading in degrees, 0-360 (null if unavailable). */
    heading: number | null;
    timestamp: number;
}

export interface DriverTrackingOptions {
    /** Base min distance (m) between GPS ticks at full battery. Default 20m. */
    baseDistanceIntervalMeters?: number;
    /** Base min time (ms) between GPS ticks at full battery. Default 5000ms. */
    baseTimeIntervalMs?: number;
    /** Speed (m/s) above which the driver is considered "moving". Default 0.8 (~3km/h). */
    movingSpeedThreshold?: number;
    /** Base min distance (m) moved before we push a backend sync. Default 30m. */
    baseSyncDistanceThresholdMeters?: number;
    /** Base min time (ms) between backend syncs even if still moving. Default 10000ms. */
    baseSyncIntervalMs?: number;
    /** Battery fraction (0-1) below which throttling kicks in. Default 0.5. */
    lowBatteryThreshold?: number;
    /** Battery fraction (0-1) below which aggressive throttling kicks in. Default 0.2. */
    criticalBatteryThreshold?: number;
    /** Drain rate (fraction of battery per minute) above which we prompt to charge. Default 0.005 (0.5%/min). */
    chargerPromptDrainRatePerMin?: number;
}

interface DriverLocationState {
    liveLocation: LiveLocationPoint | null;
    isMoving: boolean;
    isTracking: boolean;
    hasPermission: boolean;
    errorMsg: string | null;
    batteryLevel: number | null; // 0-1
    isCharging: boolean;
    shouldPromptCharge: boolean;
    isOnline: boolean;
    isThrottled: boolean; // true when intervals are being stretched due to low battery
}

const DEFAULT_OPTIONS: Required<DriverTrackingOptions> = {
    baseDistanceIntervalMeters: 20,
    baseTimeIntervalMs: 5000,
    movingSpeedThreshold: 0.8,
    baseSyncDistanceThresholdMeters: 30,
    baseSyncIntervalMs: 10000,
    lowBatteryThreshold: 0.5,
    criticalBatteryThreshold: 0.2,
    chargerPromptDrainRatePerMin: 0.005,
};

const distanceInMeters = (a: CurrentLocation, b: CurrentLocation): number => {
    const R = 6371000;
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const lat1 = toRad(a.lat);
    const lat2 = toRad(b.lat);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
};

/**
 * Determines the GPS/backend sync intervals and accuracy based on current
 * battery level and charging state. Extracted as a standalone function for
 * unit testing — the class delegates to this.
 */
export const computeEffectiveIntervals = (
    batteryLevel: number | null,
    isCharging: boolean,
    options: Required<DriverTrackingOptions>
) => {
    if (isCharging || batteryLevel === null) {
        return {
            distanceInterval: options.baseDistanceIntervalMeters,
            timeInterval: options.baseTimeIntervalMs,
            syncDistanceThreshold: options.baseSyncDistanceThresholdMeters,
            syncIntervalMs: options.baseSyncIntervalMs,
            accuracy: Location.Accuracy.Highest,
            throttled: false,
        };
    }

    if (batteryLevel <= options.criticalBatteryThreshold) {
        return {
            distanceInterval: options.baseDistanceIntervalMeters * 2.5,
            timeInterval: options.baseTimeIntervalMs * 2.5,
            syncDistanceThreshold: options.baseSyncDistanceThresholdMeters * 2.5,
            syncIntervalMs: options.baseSyncIntervalMs * 2.5,
            accuracy: Location.Accuracy.Balanced,
            throttled: true,
        };
    }

    if (batteryLevel <= options.lowBatteryThreshold) {
        return {
            distanceInterval: options.baseDistanceIntervalMeters * 1.5,
            timeInterval: options.baseTimeIntervalMs * 1.5,
            syncDistanceThreshold: options.baseSyncDistanceThresholdMeters * 1.5,
            syncIntervalMs: options.baseSyncIntervalMs * 1.5,
            accuracy: Location.Accuracy.High,
            throttled: true,
        };
    }

    return {
        distanceInterval: options.baseDistanceIntervalMeters,
        timeInterval: options.baseTimeIntervalMs,
        syncDistanceThreshold: options.baseSyncDistanceThresholdMeters,
        syncIntervalMs: options.baseSyncIntervalMs,
        accuracy: Location.Accuracy.Highest,
        throttled: false,
    };
};

/**
 * Evaluates whether the "Charger Reminder" prompt should fire based on a
 * sequence of battery samples. Extracted as a standalone pure function for
 * unit testing.
 *
 * Returns:
 * - `false` when fewer than 2 samples survive the 10-min window, or when
 *   charging (no point warning about drain while plugged in).
 * - `null` when there is insufficient time spread (< 1 minute) — a true
 *   no-op that leaves the previous flag value untouched.
 * - `boolean` when the drain rate can be computed.
 */
export const computeShouldPromptCharge = (
    batterySamples: { level: number; at: number }[],
    isCharging: boolean,
    options: Required<DriverTrackingOptions>,
    now: number
): boolean | null => {
    const cutoff = now - 10 * 60 * 1000;
    const recentSamples = batterySamples.filter((s) => s.at >= cutoff);

    if (recentSamples.length < 2 || isCharging) return false;

    const oldest = recentSamples[0];
    const minutesElapsed = (now - oldest.at) / 60000;
    if (minutesElapsed < 1) return null;

    const currentLevel = recentSamples[recentSamples.length - 1].level;
    const drainRate = (oldest.level - currentLevel) / minutesElapsed;
    return drainRate >= options.chargerPromptDrainRatePerMin;
};

/**
 * ---------------------------------------------------------------------------
 * Root-scoped manager: lives OUTSIDE the React tree as a module-level
 * singleton. The GPS watch, battery listeners, and network checks run here,
 * independent of any component's mount/unmount cycle. Multiple screens can
 * subscribe to this manager via the hook below without restarting tracking
 * every time a component remounts (e.g. navigating between driver screens).
 * ---------------------------------------------------------------------------
 */
class DriverLocationManager {
    private state: DriverLocationState = {
        liveLocation: null,
        isMoving: false,
        isTracking: false,
        hasPermission: false,
        errorMsg: null,
        batteryLevel: null,
        isCharging: false,
        shouldPromptCharge: false,
        isOnline: true,
        isThrottled: false,
    };

    private listeners = new Set<() => void>();

    private locationSubscription: Location.LocationSubscription | null = null;
    private batteryLevelSubscription: { remove: () => void } | null = null;
    private batteryStateSubscription: { remove: () => void } | null = null;

    private options: Required<DriverTrackingOptions> = DEFAULT_OPTIONS;
    private syncFn: ((loc: CurrentLocation) => Promise<void>) | null = null;

    private lastSyncedPoint: { loc: CurrentLocation; at: number } | null = null;
    private pendingOfflinePoint: LiveLocationPoint | null = null;
    private batterySamples: { level: number; at: number }[] = [];

    // ---- pub/sub plumbing for useSyncExternalStore ----

    /**
     * Registers a listener that gets called whenever manager state changes.
     * This is what `useSyncExternalStore` uses to know when to re-render a
     * subscribed component. Called automatically by the hook — you don't
     * need to call this yourself. Returns an unsubscribe function.
     */
    subscribe = (listener: () => void): (() => void) => {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    };

    /**
     * Returns the current state snapshot. Must return the SAME object
     * reference until state actually changes (React 18 requirement for
     * `useSyncExternalStore` to avoid infinite render loops) — that's why
     * `setState` always creates a new object rather than mutating in place.
     */
    getSnapshot = (): DriverLocationState => this.state;

    /**
     * Central state setter for the whole manager. Merges `patch` into
     * current state, creates a new object reference, then notifies every
     * subscribed component so they re-render with fresh data. Every place
     * in this class that needs to update state goes through here — never
     * mutate `this.state` directly.
     */
    private setState(patch: Partial<DriverLocationState>) {
        this.state = { ...this.state, ...patch };
        this.listeners.forEach((l) => l());
    }

    // ---- adaptive battery throttling ----

    /**
     * (Re)starts the actual GPS watch (`Location.watchPositionAsync`) using
     * whatever intervals `computeEffectiveIntervals` currently recommends.
     *
     * Called:
     * - once when `start()` first begins tracking
     * - again every time battery level/charging state changes (via the
     *   battery listeners in `startBatteryMonitoring`), so a driver's phone
     *   dropping from 60% to 40% battery mid-shift actually takes effect
     *   without them needing to restart tracking manually.
     *
     * No-ops if `isTracking` is false — guards against stray battery events
     * firing after `stop()` has already been called.
     *
     * Removes any existing subscription before creating a new one so we
     * never end up with two overlapping GPS watches running at once.
     */
    private async applyEffectiveIntervals() {
        if (!this.state.isTracking) return;

        const effective = computeEffectiveIntervals(this.state.batteryLevel, this.state.isCharging, this.options);
        this.setState({ isThrottled: effective.throttled });

        this.locationSubscription?.remove();
        this.locationSubscription = await Location.watchPositionAsync(
            {
                accuracy: effective.accuracy,
                distanceInterval: effective.distanceInterval,
                timeInterval: effective.timeInterval,
            },
            (update) => this.handlePositionUpdate(update, effective.syncDistanceThreshold, effective.syncIntervalMs)
        );
    }

    /**
     * Fires on every GPS tick from `watchPositionAsync` (frequency depends on
     * the current battery-throttled interval — see computeEffectiveIntervals).
     *
     * Responsibilities, in order:
     * 1. Normalize the raw Expo coords into our `LiveLocationPoint` shape.
     * 2. Update local state (`liveLocation`, `isMoving`) immediately — this is
     *    cheap and drives UI (map marker, moving/stopped badge) with no network wait.
     * 3. Hand off to `trySync`, which decides whether this tick is *also*
     *    due for a backend push (based on distance/time thresholds passed in
     *    from the caller, and network availability).
     *
     * Kept intentionally dumb: no throttling/network logic lives here — that's
     * `trySync`'s job — so this stays a simple, testable "map raw update to
     * our shape and record it" step.
     */
    private handlePositionUpdate(
        update: Location.LocationObject,
        syncDistanceThreshold: number,
        syncIntervalMs: number
    ) {
        const { latitude, longitude, speed, heading } = update.coords;
        const point: LiveLocationPoint = {
            lat: latitude,
            lng: longitude,
            speed: speed ?? null,
            heading: heading ?? null,
            timestamp: update.timestamp,
        };

        this.setState({
            liveLocation: point,
            isMoving: (speed ?? 0) > this.options.movingSpeedThreshold,
        });

        this.trySync(point, syncDistanceThreshold, syncIntervalMs);
    }

    /**
     * Decides whether the current GPS point should actually be pushed to the
     * backend, and does so if network allows. This is the "Network-Aware
     * Sync" piece — kept separate from `handlePositionUpdate` so local UI
     * state (map marker, moving badge) updates on every GPS tick, while
     * backend writes are throttled independently and much less frequently.
     *
     * Flow:
     * 1. Skip entirely if we're not yet due for a sync (distance/time
     *    thresholds not met) — this is what keeps network usage low.
     * 2. Check live connectivity via `expo-network` right before sending —
     *    polled per-attempt rather than via a continuous listener, since we
     *    only care about connectivity at the moment we're about to send.
     * 3. If offline: don't error or retry-loop — just remember this point
     *    as `pendingOfflinePoint` and try again on the next due GPS tick.
     * 4. If online: send the buffered offline point if one exists (so we
     *    don't silently drop the last known location from a dead-zone),
     *    otherwise send the current point. Update `lastSyncedPoint` so the
     *    next distance/time check has a fresh baseline.
     */
    private async trySync(point: LiveLocationPoint, syncDistanceThreshold: number, syncIntervalMs: number) {
        const now = Date.now();
        const last = this.lastSyncedPoint;
        const distanceSinceLastSync = last ? distanceInMeters(last.loc, point) : Infinity;
        const timeSinceLastSync = last ? now - last.at : Infinity;

        const dueForSync = distanceSinceLastSync >= syncDistanceThreshold || timeSinceLastSync >= syncIntervalMs;
        if (!dueForSync) return;

        const network = await Network.getNetworkStateAsync();
        const online = !!(network.isConnected && network.isInternetReachable !== false);
        this.setState({ isOnline: online });

        if (!online) {
            // Buffer the latest point; we'll flush it as soon as connectivity returns
            // instead of spamming retries on a dead connection.
            this.pendingOfflinePoint = point;
            return;
        }

        // Flush a buffered offline point first if present, then this point.
        const toSend = this.pendingOfflinePoint ?? point;
        this.pendingOfflinePoint = null;
        this.lastSyncedPoint = { loc: toSend, at: now };

        try {
            await this.syncFn?.(toSend);
        } catch {
            // Sync errors are handled/logged by the injected syncFn's own mutation.
        }
    }

    // ---- battery monitoring + charger reminder ----

    /**
     * Records a battery-level reading and evaluates whether to trigger the
     * "Charger Reminder Alert". This is the drain-rate detector: it doesn't
     * look at absolute battery level, it looks at how FAST the level is
     * dropping over a rolling 10-minute window.
     *
     * Called every time we get a fresh reading — once immediately in
     * `startBatteryMonitoring`, then again on every `addBatteryLevelListener`
     * event.
     *
     * Logic:
     * - Keep only samples from the last 10 minutes (older ones are dropped
     *   so the drain-rate calc reflects *recent* behavior, not the whole shift).
     * - Need at least 2 samples and at least 1 minute of spread to get a
     *   meaningful rate — otherwise bail out without changing the flag.
     * - If currently charging, always clear the prompt (no point warning
     *   about drain while plugged in).
     * - drainRate = (oldest level - newest level) / minutes elapsed.
     *   If that rate crosses `chargerPromptDrainRatePerMin` (default 0.5%/min),
     *   flip `shouldPromptCharge` on so the UI can show a "please charge" banner.
     */
    private recordBatterySample(level: number) {
        const now = Date.now();
        this.batterySamples.push({ level, at: now });
        // Keep a rolling 10-minute window.
        const cutoff = now - 10 * 60 * 1000;
        this.batterySamples = this.batterySamples.filter((s) => s.at >= cutoff);

        const shouldPrompt = computeShouldPromptCharge(
            this.batterySamples, this.state.isCharging, this.options, now
        );
        if (shouldPrompt !== null) {
            this.setState({ shouldPromptCharge: shouldPrompt });
        }
    }

    /**
     * Sets up everything battery-related when tracking starts:
     * 1. Reads the current level + charging state once immediately (so
     *    `batteryLevel`/`isCharging` aren't null while waiting for the
     *    first listener event).
     * 2. Subscribes to `addBatteryLevelListener` — on every level change,
     *    updates state, records a drain-rate sample (for the charger
     *    reminder), and re-runs `applyEffectiveIntervals` in case this
     *    reading just crossed a throttle threshold.
     * 3. Subscribes to `addBatteryStateListener` — on charging state changes
     *    (e.g. driver plugs in mid-shift), immediately clears any pending
     *    charge prompt and re-applies intervals (plugging in should restore
     *    full GPS precision right away, not wait for the next level tick).
     *
     * Called once from `start()`. Paired with `stopBatteryMonitoring()`.
     */
    private async startBatteryMonitoring() {
        const level = await Battery.getBatteryLevelAsync();
        const batteryState = await Battery.getBatteryStateAsync();
        const isCharging = batteryState === Battery.BatteryState.CHARGING || batteryState === Battery.BatteryState.FULL;

        this.setState({ batteryLevel: level, isCharging });
        this.recordBatterySample(level);

        this.batteryLevelSubscription = Battery.addBatteryLevelListener(({ batteryLevel }) => {
            this.setState({ batteryLevel });
            this.recordBatterySample(batteryLevel);
            this.applyEffectiveIntervals(); // re-throttle if we crossed a threshold
        });

        this.batteryStateSubscription = Battery.addBatteryStateListener(({ batteryState: newState }) => {
            const charging = newState === Battery.BatteryState.CHARGING || newState === Battery.BatteryState.FULL;
            this.setState({ isCharging: charging, shouldPromptCharge: charging ? false : this.state.shouldPromptCharge });
            this.applyEffectiveIntervals();
        });
    }

    /**
     * Tears down both battery listeners and clears the drain-rate sample
     * history. Called from `stop()` — without this, battery listeners would
     * keep firing (and leaking) after tracking has ended, which is exactly
     * the kind of leak "Garbage Collection Unsubscribes" is meant to prevent.
     */
    private stopBatteryMonitoring() {
        this.batteryLevelSubscription?.remove();
        this.batteryStateSubscription?.remove();
        this.batteryLevelSubscription = null;
        this.batteryStateSubscription = null;
        this.batterySamples = [];
    }

    // ---- public API used by the hook ----

    /**
     * Begins driver tracking. This is the single entry point that wires
     * everything else in this class together — call it once when a trip or
     * shift starts (e.g. from `startTracking()` in the hook).
     *
     * @param syncFn - function that actually persists a location to the
     *   backend. Injected rather than hardcoded because this manager is
     *   plain JS (lives outside React) and can't call `useMutation` itself —
     *   the hook builds `syncFn` from a real mutation and passes it in.
     * @param options - optional overrides for any `DriverTrackingOptions`
     *   (intervals, thresholds); merged over `DEFAULT_OPTIONS`.
     *
     * Steps:
     * 1. Store options + syncFn for this session.
     * 2. Check foreground location permission; request it if not already
     *    granted. Bail out early (return false) if denied — no point
     *    starting battery monitoring or GPS watch without permission.
     * 3. Mark `isTracking: true` and kick off battery monitoring, then start
     *    the GPS watch via `applyEffectiveIntervals` (which reads the
     *    battery state we just fetched to pick the right starting interval).
     *
     * Safe to call again while already tracking — it will simply replace
     * the current syncFn/options and restart the watch with fresh settings.
     */
    async start(syncFn: (loc: CurrentLocation) => Promise<void>, options?: DriverTrackingOptions): Promise<boolean> {
        this.options = { ...DEFAULT_OPTIONS, ...options };
        this.syncFn = syncFn;

        const { status } = await Location.getForegroundPermissionsAsync();
        let granted = status === "granted";
        if (!granted) {
            const requested = await Location.requestForegroundPermissionsAsync();
            granted = requested.status === "granted";
        }

        this.setState({ hasPermission: granted });
        if (!granted) {
            this.setState({ errorMsg: "Permission denied" });
            return false;
        }

        this.setState({ errorMsg: null, isTracking: true });
        await this.startBatteryMonitoring();
        await this.applyEffectiveIntervals();
        return true;
    }

    /**
     * Ends driver tracking — call this explicitly when a trip/shift ends
     * (e.g. "Complete Delivery" button), never from a component's unmount
     * cleanup. Tracking is root-scoped on purpose: navigating between driver
     * screens mid-trip should NOT stop it, only an explicit end-of-trip
     * action should.
     *
     * Removes the GPS subscription, tears down battery listeners (via
     * `stopBatteryMonitoring`), clears sync/offline-buffer state so a future
     * `start()` begins clean, and resets tracking-related flags in state.
     */
    stop() {
        this.locationSubscription?.remove();
        this.locationSubscription = null;
        this.stopBatteryMonitoring();
        this.lastSyncedPoint = null;
        this.pendingOfflinePoint = null;
        this.setState({
            isTracking: false,
            isMoving: false,
            isThrottled: false,
        });
    }

    /**
     * Resets all state to initial values. Used primarily in tests to ensure
     * a clean slate between test cases.
     */
    reset() {
        this.locationSubscription?.remove();
        this.locationSubscription = null;
        this.stopBatteryMonitoring();
        this.lastSyncedPoint = null;
        this.pendingOfflinePoint = null;
        this.batterySamples = [];
        this.setState({
            liveLocation: null,
            isMoving: false,
            isTracking: false,
            hasPermission: false,
            errorMsg: null,
            batteryLevel: null,
            isCharging: false,
            shouldPromptCharge: false,
            isOnline: true,
            isThrottled: false,
        });
    }
}

// Single instance for the whole app — this is what makes tracking "root scoped"
// rather than tied to whichever component happens to call the hook.
export const driverLocationManager = new DriverLocationManager();

// ---- High-contrast, large-touch-target tokens for driver UI ---------------
// Delivery apps are used one-handed, often in sunlight, on a phone mount.
// Use these tokens for driver-facing buttons/sliders instead of default app styles.
export const DRIVER_UI_TOKENS = {
    minTouchTarget: 56, // dp — larger than standard 44dp for mounted/gloved use
    spacing: 16,
    colors: {
        background: "#0B0B0C",
        surface: "#1A1A1C",
        primary: "#00D97E", // high-contrast against dark background
        danger: "#FF4D4F",
        warning: "#FFC53D",
        text: "#FFFFFF",
        textMuted: "#B0B0B5",
        border: "#3A3A3D",
    },
    fontSize: {
        body: 16,
        label: 14,
        action: 18, // buttons/CTAs sized up for glanceability
    },
} as const;

// ---- hook -------------------------------------------------------------

export interface UseDriverLocationResult {
    liveLocation: LiveLocationPoint | null;
    isMoving: boolean;
    isTracking: boolean;
    hasPermission: boolean;
    errorMsg: string | null;
    batteryLevel: number | null;
    isCharging: boolean;
    /** True when battery is draining fast while unplugged — show a "please charge" prompt. */
    shouldPromptCharge: boolean;
    isOnline: boolean;
    /** True when ping/sync intervals are currently stretched to save battery. */
    isThrottled: boolean;
    startTracking: (options?: DriverTrackingOptions) => Promise<boolean>;
    stopTracking: () => void;
}

/**
 * Driver-perspective location hook: continuous GPS tracking optimized for
 * delivery use — adaptive battery throttling, network-aware sync, and a
 * charger-drain reminder. Tracking logic lives in a module-level manager
 * (see DriverLocationManager above), so it survives component remounts and
 * screen navigation; call stopTracking() explicitly when a trip/shift ends.
 */
export const useDriverLocation = (): UseDriverLocationResult => {
    const state = useSyncExternalStore(driverLocationManager.subscribe, driverLocationManager.getSnapshot);

    const queryClient = useQueryClient();
    const user = useUserStore((s) => s.user);

    const { mutateAsync: sendLocationToBackend } = useMutation({
        mutationFn: usersApi.updateLocation,
        onSuccess: () => {
            if (user?.id) queryClient.invalidateQueries({ queryKey: ["user", user.id] });
        },
        onError: (err) => console.error("❌ Driver Location Sync Failed:", err),
    });

    // Builds the function the manager will call to persist a location.
    // Wrapped in useCallback so identity only changes when user.id or the
    // mutation function actually changes — prevents startTracking from
    // being recreated (and re-registered with the manager) on every render.
    const syncFn = useCallback(
        async (loc: CurrentLocation) => {
            if (!user?.id) return;
            await sendLocationToBackend({
                id: user.id,
                body: { lat: loc.lat, lng: loc.lng, updatedAt: new Date().toISOString() },
            });
        },
        [user, sendLocationToBackend]
    );

    // Every call passes the freshest syncFn (fresh user.id, fresh mutateAsync)
    // into the manager, so the manager always calls the latest closure without
    // needing to restart the GPS watch or resubscribe.
    const startTracking = useCallback(
        async (options?: DriverTrackingOptions): Promise<boolean> => {
            return driverLocationManager.start(syncFn, options);
        },
        [syncFn]
    );

    // Stops the module-level tracking manager. Memoized with an empty dep
    // array since it never needs to change identity — it doesn't close over
    // any component-local values, it just delegates straight to the manager.
    const stopTracking = useCallback(() => {
        driverLocationManager.stop();
    }, []);

    return {
        ...state,
        startTracking,
        stopTracking,
    };
};