import Screen from '@/components/layout/Screen';
import OrderConfirmedCard from '@/features/order/components/OrderConfirmedCard';
import { useLocalSearchParams } from 'expo-router';


const OrderConfirmedScreen = () => {
    const { order } = useLocalSearchParams<{
        order: string
    }>();

    const orderDetail = JSON.parse(order);

    // const { data, error, isLoading } = useUserOrders(userId);

    console.log(JSON.stringify(orderDetail,null,2))
    // console.log(JSON.stringify(data,null,2))
    return (
        <Screen>
            <OrderConfirmedCard order={orderDetail} />
        </Screen>
    )
}

export default OrderConfirmedScreen