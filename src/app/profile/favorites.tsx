import { Text, View } from 'react-native'
import React from 'react'
import Screen from '@/components/layout/Screen'
import ScreenHeader from '@/features/profile/components/ScreenHeader'

const Favorites = () => {
  return (
    <Screen>
      <ScreenHeader title="Favorites" />
      <View>
        <Text>Favorites</Text>
      </View>
    </Screen>
  )
}

export default Favorites