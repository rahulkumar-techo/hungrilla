import React from "react";
import { Linking, Pressable, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { colors } from "@/themes";
import type { UserOrderQueryOrder } from "../order.types";
import { styles } from "./OrderDetailBottomSheet.styles";

interface OrderDetailDeliveryInfoProps {
  order: UserOrderQueryOrder;
  onCallPartner: (phone?: string | null) => void;
  onUpdateInstructions?: () => void;
}

export const OrderDetailDeliveryInfo = React.memo(
  function OrderDetailDeliveryInfo({
    order,
    onCallPartner,
    onUpdateInstructions,
  }: OrderDetailDeliveryInfoProps) {
    return (
      <>
        {/* Delivery Partner Card */}
        {order.deliveryPartnerName && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeading}>Delivery Partner</Text>
            <View style={styles.partnerRow}>
              <View style={styles.partnerAvatar}>
                <Ionicons
                  name="bicycle"
                  size={22}
                  color={colors.primary[500]}
                />
              </View>
              <View style={styles.partnerInfo}>
                <Text style={styles.partnerName}>
                  {order.deliveryPartnerName}
                </Text>
                <Text style={styles.partnerRole}>
                  {order.deliveryPartnerId
                    ? `ID: ${order.deliveryPartnerId}`
                    : "Assigned Rider"}
                </Text>
              </View>
              {order.deliveryPartnerPhone && (
                <Pressable
                  style={styles.callBtn}
                  onPress={() => onCallPartner(order.deliveryPartnerPhone)}
                  hitSlop={8}
                >
                  <Ionicons name="call" size={18} color="#FFFFFF" />
                </Pressable>
              )}
            </View>
          </View>
        )}

        {/* Delivery Information & Address */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>Delivery Information</Text>

          <View style={styles.infoRow}>
            <Ionicons
              name="location-outline"
              size={18}
              color={colors.primary[500]}
            />
            <Text style={styles.infoText}>
              {order.deliveryAddress}
              {order.pinCode ? ` - ${order.pinCode}` : ""}
            </Text>
          </View>

          {order.customerName && (
            <View style={styles.infoRow}>
              <Ionicons
                name="person-outline"
                size={18}
                color={colors.text.secondary}
              />
              <Text style={styles.infoText}>
                {order.customerName}
                {order.customerPhone ? ` · ${order.customerPhone}` : ""}
              </Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <Ionicons
              name={
                order.paymentMethod === "cod"
                  ? "cash-outline"
                  : "card-outline"
              }
              size={18}
              color={colors.text.secondary}
            />
            <Text style={styles.infoText}>
              {order.paymentMethod === "cod"
                ? "Cash on Delivery"
                : "Online Payment"}
              {order.paymentStatus === "paid" ? " · Paid" : ""}
            </Text>
          </View>
        </View>

        {/* Special Delivery Instructions */}
        {order.deliveryInstructions ? (
          <View style={styles.instructionsCard}>
            <View style={styles.instructionsHeader}>
              <Text style={styles.instructionsTitle}>Delivery Instructions</Text>
              {onUpdateInstructions && (
                <Pressable onPress={onUpdateInstructions} hitSlop={8}>
                  <Ionicons name="create-outline" size={16} color="#166534" />
                </Pressable>
              )}
            </View>
            <Text style={styles.instructionsText}>
              {order.deliveryInstructions}
            </Text>
          </View>
        ) : null}
      </>
    );
  }
);
