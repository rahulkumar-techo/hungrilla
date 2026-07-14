import { Text, View } from 'react-native'
import React from 'react'
import Screen from '@/components/layout/Screen'
import ScreenHeader from '@/features/profile/components/ScreenHeader'

const Notifications = () => {
  return (
    <Screen>
      <ScreenHeader title="Notifications" />
      <View>
        <Text>Notifications</Text>
      </View>
    </Screen>
  )
}

export default Notifications