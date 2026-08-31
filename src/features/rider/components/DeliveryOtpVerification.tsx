import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { DeliveredOrder } from "../api/rider-api.type";
import {
  useOrderOtpConfirm,
  useOrderOtpRequest,
  useOrderOtpVerification,
  useUpdateOrderPaymentStatus,
} from "../hooks/useOtpVerification";

interface DeliveryOtpVerificationProps {
  order: DeliveredOrder;
  onDeliverySuccess: () => void;
}

export default function DeliveryOtpVerification({
  order,
  onDeliverySuccess,
}: DeliveryOtpVerificationProps) {
  const [otp, setOtp] = useState("");
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [isPaymentCollected, setIsPaymentCollected] = useState(
    order.paymentStatus?.toLowerCase() === "paid"
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [otpSentMessage, setOtpSentMessage] = useState<string | null>(null);

  const requestOtpMutation = useOrderOtpRequest();
  const verifyOtpMutation = useOrderOtpVerification();
  const confirmOtpMutation = useOrderOtpConfirm();
  const updatePaymentMutation = useUpdateOrderPaymentStatus();

  const isCOD = order.paymentMethod?.toLowerCase() === "cod";

  // Handle Mark Payment as Paid
  const handleMarkPaymentPaid = useCallback(async () => {
    try {
      await updatePaymentMutation.mutateAsync({
        orderId: order.id,
        status: "paid",
      });
      setIsPaymentCollected(true);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to update payment status";
      setErrorMessage(msg);
    }
  }, [order.id, updatePaymentMutation]);

  // 1. Step 1: Request / Resend OTP to customer
  const handleRequestOtp = useCallback(async () => {
    setErrorMessage(null);
    setOtpSentMessage(null);
    try {
      await requestOtpMutation.mutateAsync({ orderId: order.id });
      setOtpSentMessage("OTP has been sent to the customer's phone / app!");
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to send OTP to customer";
      setErrorMessage(msg);
    }
  }, [order.id, requestOtpMutation]);

  // 2. Step 2: Verify OTP code (Verify-Only validation)
  const handleVerifyOtp = useCallback(async () => {
    Keyboard.dismiss();
    const trimmedOtp = otp.trim();
    if (!trimmedOtp) {
      setErrorMessage("Please enter the 4-6 digit OTP");
      return;
    }

    setErrorMessage(null);
    try {
      const res = await verifyOtpMutation.mutateAsync({
        orderId: order.id,
        otp: trimmedOtp,
      });

      if (res?.deliveryOtpVerified !== false) {
        setIsOtpVerified(true);
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Invalid OTP code. Please check with customer.";
      setErrorMessage(msg);
      setIsOtpVerified(false);
    }
  }, [otp, order.id, verifyOtpMutation]);

  // 3. Step 3: Confirm OTP & Finalize Delivery (marks delivered, processes COD)
  const handleConfirmDelivery = useCallback(async () => {
    Keyboard.dismiss();
    const trimmedOtp = otp.trim();
    if (!trimmedOtp) {
      setErrorMessage("Please enter the OTP provided by the customer");
      return;
    }

    setErrorMessage(null);
    try {
      await confirmOtpMutation.mutateAsync({
        orderId: order.id,
        otp: trimmedOtp,
      });
      onDeliverySuccess();
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to confirm delivery. Please verify OTP.";
      setErrorMessage(msg);
    }
  }, [otp, order.id, confirmOtpMutation, onDeliverySuccess]);

  const isPending =
    requestOtpMutation.isPending ||
    verifyOtpMutation.isPending ||
    confirmOtpMutation.isPending ||
    updatePaymentMutation.isPending;

  return (
    <View style={styles.card}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View style={[styles.iconCircle, isOtpVerified && styles.iconCircleVerified]}>
          <Ionicons
            name={isOtpVerified ? "checkmark-done" : "shield-checkmark"}
            size={20}
            color={isOtpVerified ? "#059669" : "#10B981"}
          />
        </View>
        <View style={styles.headerInfo}>
          <View style={styles.headerTitleRow}>
            <Text style={styles.title}>Delivery Handover Verification</Text>
            {isOtpVerified && (
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={12} color="#059669" />
                <Text style={styles.verifiedBadgeText}>VERIFIED</Text>
              </View>
            )}
          </View>
          <Text style={styles.subtitle}>
            {isOtpVerified
              ? "OTP verified! Hand over the package and confirm delivery."
              : "Ask the customer for the verification OTP code"}
          </Text>
        </View>
      </View>

      {/* COD Payment Reminder Notice with Collect Action */}
      {isCOD && (
        <View style={[styles.codNotice, isPaymentCollected && styles.codNoticePaid]}>
          <Ionicons
            name={isPaymentCollected ? "checkmark-circle" : "cash-outline"}
            size={20}
            color={isPaymentCollected ? "#059669" : "#D97706"}
          />
          <View style={styles.codNoticeContent}>
            <Text
              style={[
                styles.codNoticeTitle,
                isPaymentCollected && styles.codNoticeTitlePaid,
              ]}
            >
              {isPaymentCollected ? "Cash Collected (Paid)" : "Cash On Delivery (COD)"}
            </Text>
            <Text
              style={[
                styles.codNoticeAmount,
                isPaymentCollected && styles.codNoticeAmountPaid,
              ]}
            >
              {isPaymentCollected
                ? `₹${order.totalAmount} collected successfully`
                : `Collect ₹${order.totalAmount} cash before handing over package`}
            </Text>
          </View>

          {!isPaymentCollected && (
            <TouchableOpacity
              style={styles.collectPaidBtn}
              onPress={handleMarkPaymentPaid}
              disabled={updatePaymentMutation.isPending}
              activeOpacity={0.8}
            >
              {updatePaymentMutation.isPending ? (
                <ActivityIndicator size="small" color="#92400E" />
              ) : (
                <Text style={styles.collectPaidBtnText}>Mark Paid</Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* OTP Input Field */}
      <View style={styles.inputSection}>
        <View style={styles.inputHeaderRow}>
          <Text style={styles.inputLabel}>Customer Verification OTP</Text>
          <TouchableOpacity
            onPress={handleRequestOtp}
            disabled={requestOtpMutation.isPending}
            activeOpacity={0.7}
          >
            <Text style={styles.requestOtpLink}>
              {requestOtpMutation.isPending ? "Sending OTP..." : "Send OTP to Customer"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.inputContainer, isOtpVerified && styles.inputContainerVerified]}>
          <Ionicons
            name={isOtpVerified ? "shield-checkmark" : "key-outline"}
            size={20}
            color={isOtpVerified ? "#059669" : theme.colors.text.tertiary}
            style={styles.inputIcon}
          />
          <TextInput
            style={styles.textInput}
            placeholder="e.g. 4829"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
            returnKeyType="done"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChangeText={(text) => {
              setOtp(text);
              setIsOtpVerified(false);
              if (errorMessage) setErrorMessage(null);
            }}
            onSubmitEditing={handleConfirmDelivery}
            editable={!isPending}
            autoFocus={false}
          />
          {otp.length > 0 && !isPending && (
            <TouchableOpacity
              onPress={() => {
                setOtp("");
                setIsOtpVerified(false);
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close-circle" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Error Message Display */}
      {errorMessage && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle" size={16} color="#DC2626" />
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      )}

      {/* OTP Sent Feedback Notice */}
      {otpSentMessage && !errorMessage && (
        <View style={styles.successBox}>
          <Ionicons name="checkmark-circle" size={16} color="#059669" />
          <Text style={styles.successText}>{otpSentMessage}</Text>
        </View>
      )}

      {/* Action Buttons: Verify Only vs Confirm & Deliver */}
      <View style={styles.buttonRow}>
        {!isOtpVerified && (
          <TouchableOpacity
            style={[
              styles.verifyBtn,
              (otp.trim().length < 4 || isPending) && styles.btnDisabled,
            ]}
            onPress={handleVerifyOtp}
            disabled={otp.trim().length < 4 || isPending}
            activeOpacity={0.8}
          >
            {verifyOtpMutation.isPending ? (
              <ActivityIndicator size="small" color="#111827" />
            ) : (
              <>
                <Ionicons name="scan-outline" size={16} color="#111827" />
                <Text style={styles.verifyBtnText}>Verify OTP</Text>
              </>
            )}
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[
            styles.confirmBtn,
            (!isOtpVerified && otp.trim().length < 4) || isPending ? styles.btnDisabled : null,
          ]}
          onPress={handleConfirmDelivery}
          disabled={(!isOtpVerified && otp.trim().length < 4) || isPending}
          activeOpacity={0.85}
        >
          {confirmOtpMutation.isPending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
              <Text style={styles.confirmBtnText}>
                {isOtpVerified ? "Complete Delivery" : "Verify & Complete Delivery"}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#ECFDF5",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 2,
  },
  iconCircleVerified: {
    backgroundColor: "#D1FAE5",
  },
  headerInfo: {
    flex: 1,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 4,
  },
  verifiedBadgeText: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    color: "#059669",
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    marginTop: 2,
    lineHeight: 16,
  },
  codNotice: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FDE68A",
    gap: 10,
  },
  codNoticePaid: {
    backgroundColor: "#ECFDF5",
    borderColor: "#A7F3D0",
  },
  codNoticeContent: {
    flex: 1,
  },
  codNoticeTitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: "#92400E",
  },
  codNoticeTitlePaid: {
    color: "#065F46",
  },
  codNoticeAmount: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: "#B45309",
    marginTop: 1,
  },
  codNoticeAmountPaid: {
    color: "#047857",
  },
  collectPaidBtn: {
    backgroundColor: "#FDE68A",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FCD34D",
  },
  collectPaidBtnText: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#92400E",
  },
  inputSection: {
    gap: 6,
  },
  inputHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  inputLabel: {
    fontSize: 12,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  requestOtpLink: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.primary[500],
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  inputContainerVerified: {
    borderColor: "#10B981",
    backgroundColor: "#F0FDF4",
  },
  inputIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    letterSpacing: 4,
    height: "100%",
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: "#B91C1C",
  },
  successBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
  },
  successText: {
    flex: 1,
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: "#047857",
  },
  buttonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  verifyBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    height: 46,
    borderRadius: 12,
    gap: 6,
  },
  verifyBtnText: {
    fontSize: 13,
    fontFamily: theme.typography.family.semiBold,
    color: "#1F2937",
  },
  confirmBtn: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primary[500],
    height: 46,
    borderRadius: 12,
    gap: 6,
    ...theme.shadow.sm,
  },
  confirmBtnText: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  btnDisabled: {
    opacity: 0.5,
  },
});
