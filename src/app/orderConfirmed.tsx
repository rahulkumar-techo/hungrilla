import { Text } from "react-native";
import Screen from '@/components/layout/Screen';
import OrderConfirmedCard from '@/features/order/components/OrderConfirmedCard';
import { useLocalSearchParams } from 'expo-router';


const OrderConfirmedScreen = () => {
    const { order } = useLocalSearchParams<{
        order: string
    }>();

    if (!order) {
        return (
            <Screen>
                <Text>No order data found.</Text>
            </Screen>
        );
    }

    const orderDetail = JSON.parse(order);

    console.log(JSON.stringify(orderDetail,null,2))
    // console.log(JSON.stringify(data,null,2))
    return (
        <Screen>
            <OrderConfirmedCard order={orderDetail}  />
        </Screen>
    )
}

export default OrderConfirmedScreen