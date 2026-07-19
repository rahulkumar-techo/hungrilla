import React, { memo, useCallback, useRef, useState } from "react";
import {
  FlatList,
  Image,
  ListRenderItem,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import Screen from "@/components/layout/Screen";
import { ONBOARDING_DATA, OnboardingItem } from "@/features/onboarding/constants";
import { useUserStore } from "@/store/user.store";
import { theme } from "@/themes";

const { colors, spacing, typography, radius, shadow } = theme;

const Slide = memo(
  function Slide({ item, width }: { item: OnboardingItem; width: number }) {
    const imageSize = Math.min(width * 0.72, 340);

    return (
      <View style={[styles.slide, { width }]}>
        <Image
          source={item.image}
          resizeMode="contain"
          style={{ width: imageSize, height: imageSize }}
        />

        <Text style={styles.title}>{item.title}</Text>

        <Text style={styles.description}>
          {item.description}
        </Text>
      </View>
    );
  }
);

export default function OnboardingScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const listRef = useRef<FlatList<OnboardingItem>>(null);
  const [index, setIndex] = useState(0);

  const last = index === ONBOARDING_DATA.length - 1;

  const finish = useCallback(() => {
    useUserStore.getState().completeOnboarding();
    router.replace("/(tabs)/home");
  }, [router]);

  const next = useCallback(() => {
    if (last) return finish();

    listRef.current?.scrollToIndex({
      index: index + 1,
      animated: true,
    });
  }, [finish, index, last]);

  const renderItem: ListRenderItem<OnboardingItem> = useCallback(
    ({ item }) => <Slide item={item} width={width} />,
    [width]
  );

  return (
    <Screen>
      <View style={styles.container}>
        <Pressable style={styles.skip} onPress={finish}>
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>

        <FlatList
          ref={listRef}
          data={ONBOARDING_DATA}
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          onMomentumScrollEnd={(e) =>
            setIndex(Math.round(e.nativeEvent.contentOffset.x / width))
          }
          getItemLayout={(_, i) => ({
            length: width,
            offset: width * i,
            index: i,
          })}
          removeClippedSubviews
          initialNumToRender={1}
          windowSize={3}
        />

        <View style={styles.footer}>
          <View style={styles.pagination}>
            {ONBOARDING_DATA.map((item, i) => (
              <View
                key={item.id}
                style={[
                  styles.dot,
                  i === index && styles.dotActive,
                ]}
              />
            ))}
          </View>

          <Pressable style={styles.button} onPress={next}>
            <Text style={styles.buttonText}>
              {last ? "Get Started" : "Next"}
            </Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  skip: {
    position: "absolute",
    top: spacing[5],
    right: spacing[5],
    zIndex: 10,
  },

  skipText: {
    fontFamily: typography.family.medium,
    color: colors.text.tertiary,
    fontSize: typography.size.sm,
  },

  slide: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[7],
  },

  title: {
    marginTop: spacing[8],
    marginBottom: spacing[3],
    textAlign: "center",
    color: colors.text.primary,
    fontFamily: typography.family.bold,
    fontSize: typography.size["3xl"],
    lineHeight: typography.lineHeight["3xl"],
  },

  description: {
    textAlign: "center",
    color: colors.text.secondary,
    fontFamily: typography.family.regular,
    fontSize: typography.size.base,
    lineHeight: 26,
    maxWidth: 420,
  },

  footer: {
    paddingHorizontal: spacing[6],
    paddingBottom: spacing[6],
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing[2],
    marginBottom: spacing[6],
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.primary[200],
  },

  dotActive: {
    width: 24,
    backgroundColor: colors.primary[500],
  },

  button: {
    height: theme.button.height.lg,
    borderRadius: theme.button.radius,
    backgroundColor: colors.primary[500],
    justifyContent: "center",
    alignItems: "center",
    ...shadow.sm,
  },

  buttonText: {
    color: colors.text.inverse,
    fontFamily: typography.family.semiBold,
    fontSize: typography.size.base,
  },
});