import { Text, View } from 'react-native'
import React from 'react'
import Screen from '@/components/layout/Screen'
import ScreenHeader from '@/features/profile/components/ScreenHeader'

const Addresses = () => {
  return (
    <Screen>
      <ScreenHeader title="Addresses" />
      <View>
        <Text>Addresses</Text>
      </View>
    </Screen>
  )
}

export default Addresses