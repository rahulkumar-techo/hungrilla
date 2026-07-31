import React, { useState, useCallback, useMemo } from "react";
import { Dimensions, FlatList, Pressable, StyleSheet, View, ViewToken } from "react-native";
import { Image } from "expo-image";
import { theme } from "@/themes";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// Calculate image dimensions to safely handle any potential parent container margins
const BANNER_WIDTH = SCREEN_WIDTH - (theme.spacing[4] * 2);

const BANNERS = [
  require("@/assets/images/offersBaner.png"),
  require("@/assets/images/offersBaner.png"),
  require("@/assets/images/offersBaner.png"),
];

interface OfferBannerSliderProps {
  handleOffers: () => void;
}

export default function OfferBannerSlider({ handleOffers }: OfferBannerSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const onViewableItemsChanged = useCallback(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0 && viewableItems[0].index !== null) {
      setActiveIndex(viewableItems[0].index);
    }
  }, []);

  // Triggers index changes only when a slide takes up at least 60% of the screen center
  const viewabilityConfig = useMemo(() => ({
    itemVisiblePercentThreshold: 60,
  }), []);

  // Pre-calculates exact dimensions to avoid list shifting or layout jumps
  const getItemLayout = useCallback((_: any, index: number) => ({
    length: BANNER_WIDTH,
    offset: BANNER_WIDTH * index,
    index,
  }), []);

  const renderItem = useCallback(({ item }: { item: any }) => (
    <View style={styles.slideContainer}>
      <Pressable onPress={handleOffers} style={styles.pressTarget}>
        <Image
          source={item}
          style={styles.bannerImage}
          contentFit="cover"
          transition={150}
          cachePolicy="memory-disk"
        />
      </Pressable>
    </View>
  ), [handleOffers]);

  const keyExtractor = useCallback((_: any, index: number) => index.toString(), []);

  return (
    <View style={styles.wrapper}>
      <FlatList
        data={BANNERS}
        horizontal
        bounces={false}
        showsHorizontalScrollIndicator={false}
        
        // Strict snapping properties to ensure smooth, controlled manual slides
        snapToInterval={BANNER_WIDTH}
        snapToAlignment="center"
        decelerationRate="fast"
        disableIntervalMomentum={true}
        removeClippedSubviews={true}
        
        // Scroll & View Tracker bindings
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        
        contentContainerStyle={styles.listContainer}
        getItemLayout={getItemLayout}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
      />

      {/* ---- Interactive Navigation Indicator Track ---- */}
      <View style={styles.indicatorContainer}>
        {BANNERS.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index === activeIndex && styles.activeDot,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingBottom: theme.spacing[4],
    width: "100%",
  },
  listContainer: {
    paddingHorizontal: 0,
    marginHorizontal: 0,
  },
  slideContainer: {
    width: BANNER_WIDTH,
    height: 170,
    justifyContent: "center",
    alignItems: "center",
  },
  pressTarget: {
    width: "100%",
    height: "100%",
  },
  bannerImage: {
    width: "100%",
    height: "100%",
    borderRadius: theme.radius.md ?? 12, // Swiggy-style modern curved layout edges
  },
  indicatorContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#D1D5DB",
    marginHorizontal: 4,
  },
  activeDot: {
    width: 16,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FF6B00",
  },
});
