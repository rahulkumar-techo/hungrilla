import { useEffect } from "react";
import { BackHandler, Text } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import Screen from '@/components/layout/Screen';
import OrderConfirmedCard from '@/features/order/components/OrderConfirmedCard';


const OrderConfirmedScreen = () => {
    const router = useRouter();
    const { order } = useLocalSearchParams<{
        order: string
    }>();

    useEffect(() => {
        const backHandler = BackHandler.addEventListener(
            "hardwareBackPress",
            () => {
                // Prevent going back to the payment/order summary flow
                // which would show a blank screen because the cart was cleared.
                router.replace("/home");
                return true;
            }
        );

        return () => backHandler.remove();
    }, [router]);

    if (!order) {
        return (
            <Screen>
                <Text>No order data found.</Text>
            </Screen>
        );
    }

    const orderDetail = JSON.parse(order);



    return (
        <Screen safeArea={["bottom","top"]}>
            <OrderConfirmedCard order={orderDetail}  />
        </Screen>
    )
}

export default OrderConfirmedScreen
