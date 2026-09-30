import React, { memo, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  Vibration,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { theme } from "@/themes";

export const OfflineBanner = memo(function OfflineBanner() {
  const insets = useSafeAreaInsets();
  const { isOffline, isReconnected, checkConnection } = useNetworkStatus();
  const [retrying, setRetrying] = useState(false);

  const translateY = useSharedValue(-120);

  const showBanner = isOffline || isReconnected;

  useEffect(() => {
    if (showBanner) {
      if (isOffline) {
        Vibration.vibrate(40);
      }
      translateY.value = withSpring(0, {
        damping: 18,
        stiffness: 140,
      });
    } else {
      translateY.value = withTiming(-120, { duration: 250 });
    }
  }, [showBanner, isOffline, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const handleRetry = async () => {
    Vibration.vibrate(30);
    setRetrying(true);
    try {
      await checkConnection();
    } finally {
      setTimeout(() => setRetrying(false), 500);
    }
  };

  if (!showBanner && translateY.value === -120) {
    return null;
  }

  const isSuccess = isReconnected && !isOffline;

  return (
    <Animated.View
      style={[
        styles.container,
        { top: Math.max(insets.top, 8) + 4 },
        animatedStyle,
      ]}
      pointerEvents="box-none"
    >
      <View
        style={[
          styles.banner,
          isSuccess ? styles.bannerSuccess : styles.bannerOffline,
        ]}
      >
        <View style={styles.iconWrap}>
          <Ionicons
            name={isSuccess ? "checkmark-circle" : "cloud-offline-outline"}
            size={18}
            color="#FFFFFF"
          />
        </View>

        <View style={styles.textWrap}>
          <Text style={styles.titleText}>
            {isSuccess ? "Back Online" : "No Internet Connection"}
          </Text>
          <Text style={styles.subtitleText} numberOfLines={1}>
            {isSuccess
              ? "Your connection has been restored"
              : "Please check your network settings"}
          </Text>
        </View>

        {!isSuccess && (
          <Pressable
            style={({ pressed }) => [
              styles.retryButton,
              pressed && styles.retryButtonPressed,
            ]}
            onPress={handleRetry}
            disabled={retrying}
            hitSlop={6}
          >
            {retrying ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="refresh" size={13} color="#FFFFFF" />
                <Text style={styles.retryText}>Retry</Text>
              </>
            )}
          </Pressable>
        )}
      </View>
    </Animated.View>
  );
});

interface OfflineErrorViewProps {
  onRetry?: () => void;
  message?: string;
}

export const OfflineErrorView = memo(function OfflineErrorView({
  onRetry,
  message,
}: OfflineErrorViewProps) {
  const [retrying, setRetrying] = useState(false);

  const handleRetry = async () => {
    Vibration.vibrate(30);
    if (!onRetry) return;
    setRetrying(true);
    try {
      await onRetry();
    } finally {
      setTimeout(() => setRetrying(false), 400);
    }
  };

  return (
    <View style={styles.errorViewContainer}>
      <View style={styles.errorIconCircle}>
        <Ionicons
          name="cloud-offline-outline"
          size={42}
          color={theme.colors.danger[500]}
        />
      </View>

      <Text style={styles.errorTitle}>Connection Lost</Text>
      <Text style={styles.errorSubtitle}>
        {message ||
          "Looks like you're offline. Check your internet connection and try again."}
      </Text>

      {onRetry && (
        <Pressable
          style={({ pressed }) => [
            styles.errorRetryBtn,
            pressed && styles.retryButtonPressed,
          ]}
          onPress={handleRetry}
          disabled={retrying}
        >
          {retrying ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="reload" size={16} color="#FFFFFF" />
              <Text style={styles.errorRetryBtnText}>Try Again</Text>
            </>
          )}
        </Pressable>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 16,
    right: 16,
    zIndex: 9999,
    alignItems: "center",
  },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 28,
    width: "100%",
    maxWidth: 420,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
    gap: 10,
  },
  bannerOffline: {
    backgroundColor: "#1F2937",
    borderWidth: 1,
    borderColor: "#374151",
  },
  bannerSuccess: {
    backgroundColor: "#15803D",
    borderWidth: 1,
    borderColor: "#16A34A",
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  textWrap: {
    flex: 1,
  },
  titleText: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  subtitleText: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#D1D5DB",
    marginTop: 1,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
  },
  retryButtonPressed: {
    opacity: 0.7,
  },
  retryText: {
    fontSize: 11,
    fontFamily: theme.typography.family.semiBold,
    color: "#FFFFFF",
  },
  errorViewContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingVertical: 48,
  },
  errorIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.danger[50] || "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  errorSubtitle: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 20,
  },
  errorRetryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: theme.colors.primary[500],
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  errorRetryBtnText: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
});
