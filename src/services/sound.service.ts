import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from "expo-audio";

// Swap these paths for your actual asset locations.
const SOUND_ASSETS = {
    click: require("@/assets/sounds/click.mp3"),
    success: require("@/assets/sounds/success.mp3"),
    error: require("@/assets/sounds/error.mp3"),
    notification: require("@/assets/sounds/notification.mp3"),
} as const;

type SoundKey = keyof typeof SOUND_ASSETS;

/**
 * Avoid loading a sound every click.
 *
 * `createAudioPlayer()` is called once per sound, up front, in `load()`.
 * Every subsequent playClick()/playSuccess()/etc. reuses that same
 * AudioPlayer instance instead of creating a new one — creating a fresh
 * player per tap is what causes the audio-lag-on-first-play jank this
 * class is meant to avoid.
 *
 * expo-audio doesn't auto-reset playback position when a sound finishes,
 * so each play() call explicitly seeks to 0 first. That also means rapid
 * repeat taps correctly restart the sound instead of silently no-op'ing.
 */
class SoundService {
    private players = new Map<SoundKey, AudioPlayer>();
    private loadPromise: Promise<void> | null = null;
    private muted = false;

    /**
     * At root _layout to load once 
     * Preloads every sound once. Safe to call multiple times — concurrent or
     * repeated calls all await the same in-flight load rather than reloading.
     * Call this once, early (e.g. app root on mount), before any playX() call.
     */
    async load(): Promise<void> {
        if (this.loadPromise) return this.loadPromise;

        this.loadPromise = (async () => {
            await setAudioModeAsync({
                playsInSilentMode: true,
                shouldPlayInBackground: false,
            });

            for (const key of Object.keys(SOUND_ASSETS) as SoundKey[]) {
                try {
                    const player = createAudioPlayer(SOUND_ASSETS[key]);
                    this.players.set(key, player);
                } catch (e) {
                    console.warn(`SoundService: failed to load "${key}"`, e);
                }
            }
        })();

        return this.loadPromise;
    }

    /** Mute/unmute without tearing down loaded players. */
    setMuted(muted: boolean) {
        this.muted = muted;
    }

    isMuted() {
        return this.muted;
    }

    private play(key: SoundKey) {
        if (this.muted) return;

        const player = this.players.get(key);
        if (!player) {
            // Most likely load() hasn't resolved yet (e.g. a click fired during
            // app bootstrap). Fail silently rather than throwing in a UI handler.
            if (__DEV__) {
                console.warn(`SoundService: "${key}" not loaded yet — call load() first`);
            }
            return;
        }

        try {
            player.seekTo(0); // expo-audio doesn't auto-reset position on finish
            player.play();
        } catch (e) {
            console.warn(`SoundService: failed to play "${key}"`, e);
        }
    }

    playClick() {
        this.play("click");
    }

    playSuccess() {
        this.play("success");
    }

    playError() {
        this.play("error");
    }

    playNotification() {
        this.play("notification");
    }

    /** Call on app teardown to avoid leaking native player instances. */
    release() {
        this.players.forEach((player) => {
            try {
                player.release();
            } catch {
                // already released — ignore
            }
        });
        this.players.clear();
        this.loadPromise = null;
    }
}

export default new SoundService();


/*
    USAGE 
// somewhere near app bootstrap, e.g. RootLayout's useEffect

useEffect(() => {
  SoundService.load();
}, []);

// anywhere in the UI
SoundService.playClick();
*/ 