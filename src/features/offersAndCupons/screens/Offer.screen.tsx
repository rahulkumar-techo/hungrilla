import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";

import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import Screen from "@/components/layout/Screen";
import OfferCard from "../components/OfferCard";
import { useCoupons } from "../hooks";
import { api } from "@/apis";
import { useEffect } from "react";
// import { useOffers } from "../hooks";

type Offer = {
  id: string;
  code: string;
  description: string;
  discountPercent: number;
  minOrderAmount: number;
  currentAmount: number;
  daysLeft: number;
  accentColor: string;
  idExpired?: boolean;
};

const dummyOffers: Offer[] = [
  {
    id: "offer_6",
    code: "WELCOME50",
    description: "Flat 50% OFF on your first meal order",
    discountPercent: 50,
    minOrderAmount: 20,
    currentAmount: 0,
    daysLeft: 30,
    accentColor: "#E11D48",
  },
  {
    id: "offer_7",
    code: "MIDNIGHT",
    description: "Get 40% OFF on late-night cravings (11 PM - 4 AM)",
    discountPercent: 40,
    minOrderAmount: 35,
    currentAmount: 32,
    daysLeft: 3,
    accentColor: "#1E1B4B",
  },
  {
    id: "offer_8",
    code: "HEALTHY10",
    description: "Enjoy 10% OFF on salads and clean eating bowl options",
    discountPercent: 10,
    minOrderAmount: 25,
    currentAmount: 25,
    daysLeft: 14,
    accentColor: "#059669",
  },
  {
    id: "offer_9",
    code: "SUNDAYBRUNCH",
    description: "Flat 20% OFF on family-sized morning platters",
    discountPercent: 20,
    minOrderAmount: 60,
    currentAmount: 48,
    daysLeft: 5,
    accentColor: "#D97706",
  },
  {
    id: "offer_10",
    code: "SWEETTREAT",
    description: "Take 15% OFF on desserts, shakes, and ice creams",
    discountPercent: 15,
    minOrderAmount: 15,
    currentAmount: 12,
    daysLeft: 2,
    accentColor: "#DB2777",
  },
  {
    id: "offer_11",
    code: "COFFEEFIX",
    description: "Flat 35% OFF on premium brewed coffee and lattes",
    discountPercent: 35,
    minOrderAmount: 30,
    currentAmount: 10,
    daysLeft: 0,
    accentColor: "#78350F",
    idExpired: true
  },
  {
    id: "offer_12",
    code: "RAINYDAY",
    description: "Get 30% OFF on hot beverages and soup combos",
    discountPercent: 30,
    minOrderAmount: 40,
    currentAmount: 38,
    daysLeft: 1,
    accentColor: "#2563EB",
  },
  {
    id: "offer_13",
    code: "OFFICEPARTY",
    description: "Enjoy 20% OFF on bulk catering and corporate orders",
    discountPercent: 20,
    minOrderAmount: 150,
    currentAmount: 110,
    daysLeft: 10,
    accentColor: "#4F46E5",
  },
  {
    id: "offer_14",
    code: "VEGANLOVE",
    description: "Get 25% OFF on 100% plant-based food items",
    discountPercent: 25,
    minOrderAmount: 30,
    currentAmount: 15,
    daysLeft: 8,
    accentColor: "#15803D",
  },
  {
    id: "offer_15",
    code: "BOGOFAIL",
    description: "Flat 45% OFF on burgers and sides bundle packages",
    discountPercent: 45,
    minOrderAmount: 50,
    currentAmount: 45,
    daysLeft: 0,
    accentColor: "#DC2626",
    idExpired: true
  }
];


export default function OfferScreen() {
  const router = useRouter();
  // const { data: offers = dummyOffers, isLoading } = useOffers();
  const offers = dummyOffers;

  const { data } = useCoupons({});

  useEffect(() => {

    async function main() {
      const res = await api.get(`/api/coupons/available?restaurantId=rest-hungrilla-demo&subtotal=350`);
      console.log(res.data)

    }
    main()

  }, [])

  console.log(data);

  return (
    <Screen safeArea={["bottom", "top"]}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color="#222" />
        </Pressable>

        <Text style={styles.headerTitle}>Offers & Coupons</Text>

        {/* Keeps the title centered */}
        <View style={styles.backButton} />
      </View>

      <FlatList
        data={offers}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => (
          <OfferCard
            code={item.code}
            description={item.description}
            discountPercent={item.discountPercent}
            unlockAmount={Math.max(0, item.minOrderAmount - item.currentAmount)}
            daysLeft={item.daysLeft}
            accentColor={item.accentColor}
            isExpired={item?.idExpired ?? false}
          />
        )}

        // Hide scroll indicators
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}

        // --- Performance & Smoothness Props ---
        decelerationRate="normal"          // Makes it snap or glide naturally
        disableIntervalMomentum={true}   // Prevents clunky snapping glitches
        overScrollMode="never"           // Disables the ugly Android stretch effect
        bounces={true}
        // Keeps the native fluid elasticity on iOS
        // --- Render Tuning ---
        initialNumToRender={7}           // Adjusted closer to average viewport capacity
        maxToRenderPerBatch={5}          // Smaller batches prevent main-thread processing spikes
        windowSize={5}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E5E5E5",
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#222",
  },

  listContent: {
    padding: 16,
  },
});