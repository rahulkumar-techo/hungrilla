import { Text, View } from 'react-native'
import React from 'react'
import Screen from '@/components/layout/Screen'
import ScreenHeader from '@/features/profile/components/ScreenHeader'

const PaymentMethods = () => {
  return (
    <Screen>
      <ScreenHeader title="Payment Methods" />
      <View>
        <Text>Payment Methods</Text>
      </View>
    </Screen>
  )
}

export default PaymentMethods