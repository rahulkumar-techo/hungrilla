import { Redirect } from "expo-router";

import { useUserStore } from "@/store/user.store";

/**
 * App entry route.
 *
 * By the time this renders, the root layout has already restored the auth
 * session (see `app/_layout.tsx`) and kept the native splash visible until it
 * finished. That means `isAuthenticated` is known immediately here, so we can
 * redirect straight to the correct destination with no skeleton flash, no
 * blank frame, and no duplicate data fetching (menus are loaded on the Home
 * screen itself, not here).
 */
export default function Index() {
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);

  // Not signed in -> auth flow. Signed in -> home tabs.
  return <Redirect href={isAuthenticated ? "/home" : "/(auth)/login"} />;
}
