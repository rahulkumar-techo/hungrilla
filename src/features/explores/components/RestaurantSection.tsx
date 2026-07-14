import { FlatList, StyleSheet, TextStyle, Text, View } from "react-native";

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

            <FlatList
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
        gap: theme.layout.cardGap,
        paddingRight: theme.layout.screenPadding,
    },
});