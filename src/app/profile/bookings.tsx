import { Text, View } from 'react-native'
import React from 'react'
import Screen from '@/components/layout/Screen'
import ScreenHeader from '@/features/profile/components/ScreenHeader'

const Bookings = () => {
  return (
    <Screen>
      <ScreenHeader title="Bookings" />
      <View>
        <Text>Bookings</Text>
      </View>
    </Screen>
  )
}

export default Bookings