import { memo } from "react";
import { StyleSheet, Text, TextStyle, View } from "react-native";
import { FlashList, ListRenderItem } from "@shopify/flash-list";

import ProductCard, { ProductCardProps } from "@/components/cards/ProductCard";
import { theme } from "@/themes";

interface Props {
    title: string;
    data: ProductCardProps[];
}

const Separator = memo(function Separator() {
    return <View style={{ width: theme.layout.cardGap }} />;
});
Separator.displayName = "RestaurantSectionSeparator";

const renderItem: ListRenderItem<ProductCardProps> = ({ item }) => (
    <View style={styles.item}>
        <ProductCard
            id={item.id}
            image={item.image}
            name={item.name}
            restaurant={item.restaurant}
            price={item.price}
            rating={item.rating}
        />
    </View>
);

function RestaurantSection({ title, data }: Props) {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>{title}</Text>

            <FlashList
                horizontal
                data={data}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                ItemSeparatorComponent={Separator}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.list}
            />
        </View>
    );
}

export default memo(RestaurantSection);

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
        width: 180,
    },
});
