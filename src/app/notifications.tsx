import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import Screen from '@/components/layout/Screen'
import NotificationCard from '@/components/cards/NotificationsCard'

const notifications = () => {
    return (
        <Screen scroll>
            <NotificationCard
                title="Order Accepted"
                description="Pizza Palace has accepted your order and started preparing it."
                time="2 min ago"
                unread
                icon="restaurant-outline"
            />

            <NotificationCard
                title="Driver Arriving"
                description="Rahul is arriving in 3 minutes."
                time="5 min ago"
                icon="bicycle-outline"
            />

            <NotificationCard
                title="New Orders"
                description="You received a new order #HG2458."
                time="Just now"
                unread
                icon="receipt-outline"
            />

            

            <NotificationCard
                title="Payment Received"
                description="₹845 has been credited to your wallet."
                time="1 hour ago"
                icon="wallet-outline"
            />
        </Screen>
    )
}

export default notifications

const styles = StyleSheet.create({})