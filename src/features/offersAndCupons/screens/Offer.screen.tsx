import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";

import {
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import Screen from "@/components/layout/Screen";
import OfferCard from "../components/OfferCard";
// import { useOffers } from "../hooks";

export default function OfferScreen() {
  const router = useRouter();
//   const { data: offers = [], isLoading } = useOffers();

   const dummyOffers = [
  {
    id: "offer_1",
    code: "WELCOME50",
    description: "Get 50% OFF on your first order above ₹299.",
    discountPercent: 50,
    maxDiscount: 150,
    minOrderAmount: 299,
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38",
    backgroundColor: "#FF6B00",
  },
  {
    id: "offer_2",
    code: "FREEDEL",
    description: "Enjoy FREE delivery on orders above ₹499.",
    discountPercent: 100,
    maxDiscount: 80,
    minOrderAmount: 499,
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591",
    backgroundColor: "#0EA5E9",
  },
];

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          hitSlop={10}
        >
          <Ionicons name="chevron-back" size={24} color="#222" />
        </Pressable>

        <Text style={styles.headerTitle}>Offers</Text>

        {/* Keeps the title centered */}
        <View style={styles.backButton} />
      </View>

      <FlatList
        data={dummyOffers}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <OfferCard
            title={`${item.discountPercent}% OFF`}
            description={item.description}
            code={item.code}
            backgroundColor={item.backgroundColor}
            image={item.image}
          />
        )}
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
    backgroundColor: "#FFF",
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
});