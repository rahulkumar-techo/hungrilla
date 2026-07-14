import { Text, View } from 'react-native'
import React from 'react'
import Screen from '@/components/layout/Screen'
import ScreenHeader from '@/features/profile/components/ScreenHeader'

const Settings = () => {
  return (
    <Screen>
      <ScreenHeader title="Settings" />
      <View>
        <Text>Settings</Text>
      </View>
    </Screen>
  )
}

export default Settings