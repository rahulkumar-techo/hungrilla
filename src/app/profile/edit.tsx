import { Text, View } from 'react-native'
import React from 'react'
import Screen from '@/components/layout/Screen'
import ScreenHeader from '@/features/profile/components/ScreenHeader'

const EditProfile = () => {
  return (
    <Screen>
      <ScreenHeader title="Edit Profile" />
      <View>
        <Text>Edit Profile</Text>
      </View>
    </Screen>
  )
}

export default EditProfile