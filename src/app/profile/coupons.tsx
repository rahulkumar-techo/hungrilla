import { Text, View } from 'react-native'
import React from 'react'
import Screen from '@/components/layout/Screen'
import ScreenHeader from '@/features/profile/components/ScreenHeader'

const Coupons = () => {
  return (
    <Screen>
      <ScreenHeader title="Coupons" />
      <View>
        <Text>Coupons</Text>
      </View>
    </Screen>
  )
}

export default Coupons