import { StyleSheet, TextStyle, Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";

import ProductCard, { ProductCardProps } from "@/components/cards/ProductCard";
import { theme } from "@/themes";

interface Props {
    title: string;
    data: ProductCardProps[];
}

export default function RestaurantSection({ title, data }: Props) {


    return (
        <View style={styles.container}>
            <Text style={styles.title}>{title}</Text>

            <FlashList
                horizontal
                data={data}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <ProductCard
                        id={item.id}
                        image={item.image}
                        name={item.name}
                        restaurant={item.restaurant}
                        price={item.price}
                        rating={item.rating}
                    />
                )}
                ItemSeparatorComponent={() => (
                    <View style={{ width: theme.layout.cardGap }} />
                )}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.list}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: theme.spacing[7],
    },

    title: {
        fontSize: theme.typography.size.xl,
        fontWeight: theme.typography.weight.semiBold as TextStyle["fontWeight"],
        marginBottom: theme.spacing[3],
    },

    list: {
        paddingRight: theme.layout.screenPadding,
    },

    item: {
        // Empty unless you need additional styling
    },
});