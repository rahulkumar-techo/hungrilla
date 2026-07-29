import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import Screen from "@/components/layout/Screen";
import SearchBar from "@/components/ui/SearchBar";

import ExploreMap from "@/features/explores/components/ExploreMap";
import FullScreenMap from "@/features/explores/components/FullScreenMap";
import RestaurantSection from "@/features/explores/components/RestaurantSection";

import FilterModal from "@/components/ui/FilterModal";


import { Button } from "@/components/buttons/Button";
import Chip from "@/components/ui/Chip";
import { FILTERS } from "../../../../dummy/filters";

import Container from "@/components/layout/Container";
import { useRestaurants } from "@/features/explores/hooks/useExploreQuery";
import { theme } from "@/themes";

export default function Explore() {
    const [mapVisible, setMapVisible] = useState(false);
    const [showFilters, setShowFilters] = useState(false);

    const [selectedFilters, setSelectedFilters] = useState<string[]>([]);

    const { data, isLoading, error } = useRestaurants()

    const toggleFilter = (value: string) => {
        setSelectedFilters((prev) =>
            prev.includes(value)
                ? prev.filter((item) => item !== value)
                : [...prev, value]
        );
    };



    return (
        <>
            <Screen
                scroll
                style={{ backgroundColor: "red" }}
            >
                <Container
                >
                    <SearchBar
                        onPress={() => router.push("/search")}
                        onFilterPress={() => setShowFilters(true)}
                        filterModal={
                            <FilterModal
                                visible={showFilters}
                                onClose={() => setShowFilters(false)}
                            >
                                {FILTERS.map((section) => (
                                    <View key={section.title} style={styles.section}>
                                        <Text style={styles.sectionTitle}>
                                            {section.title}
                                        </Text>

                                        <View style={styles.chips}>
                                            {section.items.map((item) => (
                                                <Chip
                                                    key={item}
                                                    label={item}
                                                    selected={selectedFilters.includes(item)}
                                                    onPress={() => toggleFilter(item)}
                                                />
                                            ))}
                                        </View>
                                    </View>
                                ))}

                                <View style={styles.footer}>
                                    <Button
                                        title="Reset"
                                        variant="outline"
                                        // style={{ flex: 1 }}
                                        onPress={() => setSelectedFilters([])}
                                    />

                                    <Button
                                        title="Apply"
                                        // style={{ flex: 1 }}
                                        onPress={() => {
                                            setShowFilters(false);
                                            console.log(selectedFilters);
                                        }}
                                    />
                                </View>
                            </FilterModal>
                        }
                    />

                    <ExploreMap onPress={() => setMapVisible(true)} />

                    <RestaurantSection
                        title="Nearby Restaurants"
                        data={data?.restaurants ?? []}
                    />


                </Container>
            </Screen>

            <FullScreenMap
                visible={mapVisible}
                onClose={() => setMapVisible(false)}
            />
        </>
    );
}

const styles = StyleSheet.create({
    section: {
        marginBottom: theme.spacing[5],
    },

    sectionTitle: {
        marginBottom: theme.spacing[3],
        fontFamily: theme.typography.family.semiBold,
        fontSize: theme.typography.size.lg,
        color: theme.colors.text.primary,
    },

    chips: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: theme.spacing[2],
    },

    footer: {
        flexDirection: "row",
        gap: theme.spacing[3],
        marginTop: theme.spacing[4],
    },
});