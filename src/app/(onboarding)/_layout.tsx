import { Stack } from "expo-router";

import { screenTransition } from "@/lib/screenTransitions";

const Layout = () => {
  return (
    // Same shared transition as the rest of the app for a consistent feel.
    <Stack
      screenOptions={{
        ...screenTransition,
        headerShadowVisible: false,
      }}
    />
  );
};

export default Layout;
