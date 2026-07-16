import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';

import { theme } from '@/themes';

export type CurrentOrderStatus =
  | 'Preparing'
  | 'Ready'
  | 'Picked Up'
  | 'On the Way';

export interface CurrentOrderCardProps {
  restaurantName: string;
  orderNumber: string;
  eta: string;
  status: CurrentOrderStatus;
  onTrackOrder?: () => void;
}

const STEPS: CurrentOrderStatus[] = [
  'Preparing',
  'Ready',
  'Picked Up',
  'On the Way',
];

const CurrentOrderCard = ({
  restaurantName,
  orderNumber,
  eta,
  status,
  onTrackOrder,
}: CurrentOrderCardProps) => {
  const currentStep = STEPS.indexOf(status);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons
            name="restaurant"
            size={22}
            color={theme.colors.primary[500]}
          />
        </View>

        <View style={styles.info}>
          <Text style={styles.restaurant}>{restaurantName}</Text>
          <Text style={styles.orderNumber}>{orderNumber}</Text>
        </View>

        <View style={styles.eta}>
          <Ionicons
            name="time-outline"
            size={16}
            color={theme.colors.primary[500]}
          />
          <Text style={styles.etaText}>{eta}</Text>
        </View>
      </View>

      <View style={styles.statusBadge}>
        <Text style={styles.statusText}>{status}</Text>
      </View>

      <View style={styles.timeline}>
        {STEPS.map((step, index) => {
          const completed = index <= currentStep;
          const isLast = index === STEPS.length - 1;

          return (
            <React.Fragment key={step}>
              <View style={styles.step}>
                <View
                  style={[
                    styles.dot,
                    completed && styles.activeDot,
                  ]}
                />

                <Text
                  style={[
                    styles.stepLabel,
                    completed && styles.activeStepLabel,
                  ]}
                >
                  {step}
                </Text>
              </View>

              {!isLast && (
                <View
                  style={[
                    styles.line,
                    completed && styles.activeLine,
                  ]}
                />
              )}
            </React.Fragment>
          );
        })}
      </View>

      <Pressable
        style={styles.button}
        onPress={onTrackOrder}
      >
        <Ionicons
          name="navigate"
          size={18}
          color={theme.colors.text.inverse}
        />

        <Text style={styles.buttonText}>
          Track Order
        </Text>
      </Pressable>
    </View>
  );
};

export default CurrentOrderCard;

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.radius.lg,
    padding: theme.spacing[4],
    marginBottom: theme.spacing[4],
    borderWidth: 1,
    borderColor: theme.colors.border.medium,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.primary[50],
  },

  info: {
    flex: 1,
    marginLeft: theme.spacing[3],
  },

  restaurant: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },

  orderNumber: {
    marginTop: 2,
    fontSize: 13,
    color: theme.colors.text.secondary,
  },

  eta: {
    alignItems: 'center',
  },

  etaText: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.primary[500],
  },

  statusBadge: {
    alignSelf: 'flex-start',
    marginTop: theme.spacing[3],
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: theme.colors.primary[50],
  },

  statusText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.primary[500],
  },

  timeline: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: theme.spacing[6],
  },

  step: {
    alignItems: 'center',
  },

  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.colors.border.medium,
  },

  activeDot: {
    backgroundColor: theme.colors.primary[500],
  },

  line: {
    flex: 1,
    height: 2,
    marginHorizontal: 4,
    backgroundColor: theme.colors.border.medium,
  },

  activeLine: {
    backgroundColor: theme.colors.primary[500],
  },

  stepLabel: {
    marginTop: 8,
    width: 65,
    textAlign: 'center',
    fontSize: 11,
    color: theme.colors.text.secondary,
  },

  activeStepLabel: {
    fontWeight: '600',
    color: theme.colors.text.primary,
  },

  button: {
    height: 48,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: theme.spacing[2],
  },

  buttonText: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
});