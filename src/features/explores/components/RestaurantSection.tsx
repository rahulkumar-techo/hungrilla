import { FlashList, ListRenderItem } from "@shopify/flash-list";
import { memo } from "react";
import { StyleSheet, Text, TextStyle, View } from "react-native";

import MenuCard from "@/components/cards/MenuCard";
import { Menu } from "@/features/menus";
import { Restaurant } from "../../../../dummy/restaurants";
import { theme } from "@/themes";

interface Props {
    title: string;
    data: Restaurant[];
}

const Separator = memo(function Separator() {
    return <View style={{ width: theme.layout.cardGap }} />;
});
Separator.displayName = "RestaurantSectionSeparator";

/**
 * Adapts the flat dummy `Restaurant` shape into the `Menu` object that
 * `MenuCard` expects, filling sensible defaults for the missing fields.
 */
function toMenu(item: Restaurant): Menu {
    return {
        id: Number(item.id),
        name: item.name,
        description: item.restaurant,
        price: item.price,
        category: "Combos",
        rating: item.rating,
        image: item.image,
        vegOrNonVeg: "Veg",
        stock: 10,
        isAvailable: true,
        restaurantId: "rest-1",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };
}

const renderItem: ListRenderItem<Restaurant> = ({ item }) => (
    <View style={styles.item}>
        <MenuCard
            menu={toMenu(item)}
            restaurantName={item.restaurant}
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
