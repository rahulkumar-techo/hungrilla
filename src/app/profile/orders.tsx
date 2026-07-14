import { Text, View } from 'react-native'
import React from 'react'
import Screen from '@/components/layout/Screen'
import ScreenHeader from '@/features/profile/components/ScreenHeader'

const Orders = () => {
  return (
    <Screen>
      <ScreenHeader title="Orders" />
      <View>
        <Text>Orders</Text>
      </View>
    </Screen>
  )
}

export default Orders