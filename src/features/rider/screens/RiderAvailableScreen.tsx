import { StyleSheet, Text, View } from "react-native"
import Screen from "@/components/layout/Screen"

type BroadcastOrder = {
  id: string
  deliveryAddress: string
  pinCode: string
  totalAmount: number
  paymentMethod: string
  offerDistanceKm?: number
}

type RiderAvailableScreenProps = {
  order?: BroadcastOrder | null
}

// Display Current Broadcast Order
const RiderAvailableScreen = ({ order }: RiderAvailableScreenProps) => {
  if (!order) {
    return (
      <Screen>
        <View style={styles.center}>
          <Text style={styles.title}>Waiting for orders</Text>
          <Text style={styles.subtitle}>
            You&apos;ll be notified when a new order comes in
          </Text>

        </View>
      </Screen>
    )
  }

  return (
    <Screen>
      <View style={styles.card}>
        <Text style={styles.orderId}>{order.id}</Text>
        <Text style={styles.address}>
          {order.deliveryAddress} · {order.pinCode}
        </Text>
        <Text style={styles.amount}>
          ₹{order.totalAmount} · {order.paymentMethod.toUpperCase()}
        </Text>
        {order.offerDistanceKm != null && (
          <Text style={styles.distance}>{order.offerDistanceKm} km away</Text>
        )}
      </View>
    </Screen>
  )
}

export default RiderAvailableScreen

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
  },
  subtitle: {
    fontSize: 13,
    color: "#9CA3AF",
    marginTop: 4,
    textAlign: "center",
  },
  card: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#fff",
  },
  orderId: {
    fontSize: 14,
    fontWeight: "700",
  },
  address: {
    fontSize: 13,
    color: "#555",
    marginTop: 6,
  },
  amount: {
    fontSize: 13,
    color: "#111",
    marginTop: 6,
  },
  distance: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 6,
  },
})