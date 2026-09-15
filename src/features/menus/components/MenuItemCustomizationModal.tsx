import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useMenuVariants } from "../hooks/useMenuVariants";
import type {
  Menu,
  MenuAddon,
  MenuBaseVariant,
  MenuSizeVariant,
} from "../types";
import { useAddToCart } from "@/features/cart/hooks/useAddToCart";
import soundService from "@/services/sound.service";
import { colors } from "@/themes";
import { styles } from "./MenuItemCustomizationModal.styles";

interface MenuItemCustomizationModalProps {
  visible: boolean;
  onClose: () => void;
  menu: Menu;
}

export default function MenuItemCustomizationModal({
  visible,
  onClose,
  menu,
}: MenuItemCustomizationModalProps) {
  const insets = useSafeAreaInsets();
  const { data: variantsData, isLoading } = useMenuVariants(menu?.id, visible);
  const { handleAdd } = useAddToCart();

  // Fallback default sizes & crusts if API hasn't populated custom variants
  const availableSizes: MenuSizeVariant[] = useMemo(() => {
    if (variantsData?.sizes && variantsData.sizes.length > 0) {
      return variantsData.sizes;
    }
    return [
      { id: "sz-reg", name: "Regular", price: menu.price, isDefault: true },
      { id: "sz-med", name: "Medium", price: Math.round(menu.price * 1.4) },
      { id: "sz-lrg", name: "Large", price: Math.round(menu.price * 1.8) },
    ];
  }, [variantsData?.sizes, menu.price]);

  const availableCrusts: MenuBaseVariant[] = useMemo(() => {
    if (variantsData?.crusts && variantsData.crusts.length > 0) {
      return variantsData.crusts;
    }
    return [
      { id: "cr-pan", name: "Classic Pan", price: 0, isDefault: true },
      { id: "cr-thin", name: "Thin Crust", price: 30 },
      { id: "cr-cheese", name: "Cheese Burst", price: 75 },
    ];
  }, [variantsData?.crusts]);

  const addonGroups = variantsData?.addonGroups ?? [
    {
      id: "grp-addons",
      title: "Popular Add-ons",
      minSelect: 0,
      maxSelect: 4,
      isRequired: false,
      addons: [
        { id: "add-cheese", name: "Extra Cheese", price: 49 },
        { id: "add-jalapenos", name: "Spicy Jalapenos", price: 29 },
        { id: "add-olives", name: "Black Olives", price: 35 },
        { id: "add-dip", name: "Cheesy Dip", price: 25 },
      ],
    },
  ];

  // Selection states
  const [selectedSize, setSelectedSize] = useState<MenuSizeVariant>(availableSizes[0]);
  const [selectedCrust, setSelectedCrust] = useState<MenuBaseVariant>(availableCrusts[0]);
  const [selectedAddons, setSelectedAddons] = useState<MenuAddon[]>([]);

  useEffect(() => {
    if (visible) {
      setSelectedSize(availableSizes.find((s) => s.isDefault) || availableSizes[0]);
      setSelectedCrust(availableCrusts.find((c) => c.isDefault) || availableCrusts[0]);
      setSelectedAddons([]);
    }
  }, [visible, availableSizes, availableCrusts]);

  const toggleAddon = (addon: MenuAddon, maxSelect: number) => {
    Vibration.vibrate(25);
    setSelectedAddons((prev) => {
      const exists = prev.some((a) => a.id === addon.id);
      if (exists) {
        return prev.filter((a) => a.id !== addon.id);
      }
      if (prev.length >= maxSelect) {
        return prev;
      }
      return [...prev, addon];
    });
  };

  // Dynamic price calculation
  const calculatedTotal = useMemo(() => {
    const sizePrice = selectedSize?.price ?? menu.price;
    const crustPrice = selectedCrust?.price ?? 0;
    const addonsPrice = selectedAddons.reduce((sum, a) => sum + (a.price || 0), 0);
    return sizePrice + crustPrice + addonsPrice;
  }, [selectedSize, selectedCrust, selectedAddons, menu.price]);

  const handleAddToCart = () => {
    Vibration.vibrate(50);
    soundService.playClick();

    const customizationTag = [
      selectedSize?.name,
      selectedCrust?.name !== "Classic Pan" ? selectedCrust?.name : null,
      ...selectedAddons.map((a) => a.name),
    ]
      .filter(Boolean)
      .join(", ");

    handleAdd({
      id: `${menu.id}-${selectedSize?.id || "default"}`,
      name: `${menu.name} (${customizationTag})`,
      price: calculatedTotal,
      image: menu.image,
      restaurantId: menu.restaurantId,
      restaurantName: menu.restaurantId || "Restaurant",
    });

    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={styles.dimDismiss} onPress={onClose} />
        <View style={[styles.sheetContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          {/* Header */}
          <View style={styles.sheetHeader}>
            <View style={styles.sheetTitleWrap}>
              <Text style={styles.sheetTitle}>{menu.name}</Text>
              <Text style={styles.sheetSubtitle}>Customise as per your taste</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color="#374151" />
            </TouchableOpacity>
          </View>

          {isLoading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="small" color={colors.primary[500]} />
              <Text style={styles.loadingText}>Fetching customization options...</Text>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
              {/* 1. Size Selection */}
              <View style={styles.section}>
                <View style={styles.sectionHeadingRow}>
                  <Text style={styles.sectionTitle}>Select Size</Text>
                  <Text style={styles.requiredBadge}>REQUIRED</Text>
                </View>
                {availableSizes.map((size) => {
                  const isSelected = selectedSize?.id === size.id;
                  return (
                    <TouchableOpacity
                      key={size.id}
                      style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                      onPress={() => setSelectedSize(size)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.optionLeft}>
                        <Ionicons
                          name={isSelected ? "radio-button-on" : "radio-button-off"}
                          size={20}
                          color={isSelected ? colors.primary[500] : "#9CA3AF"}
                        />
                        <Text style={[styles.optionLabel, isSelected && styles.optionLabelBold]}>
                          {size.name}
                        </Text>
                      </View>
                      <Text style={styles.optionPrice}>₹{size.price}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* 2. Crust / Base Selection */}
              {availableCrusts.length > 0 && (
                <View style={styles.section}>
                  <View style={styles.sectionHeadingRow}>
                    <Text style={styles.sectionTitle}>Choose Crust / Base</Text>
                    <Text style={styles.optionalBadge}>OPTIONAL</Text>
                  </View>
                  {availableCrusts.map((crust) => {
                    const isSelected = selectedCrust?.id === crust.id;
                    return (
                      <TouchableOpacity
                        key={crust.id}
                        style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                        onPress={() => setSelectedCrust(crust)}
                        activeOpacity={0.7}
                      >
                        <View style={styles.optionLeft}>
                          <Ionicons
                            name={isSelected ? "radio-button-on" : "radio-button-off"}
                            size={20}
                            color={isSelected ? colors.primary[500] : "#9CA3AF"}
                          />
                          <Text style={[styles.optionLabel, isSelected && styles.optionLabelBold]}>
                            {crust.name}
                          </Text>
                        </View>
                        <Text style={styles.optionPrice}>
                          {crust.price > 0 ? `+₹${crust.price}` : "Free"}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              {/* 3. Add-ons Selection */}
              {addonGroups.map((group) => (
                <View key={group.id} style={styles.section}>
                  <View style={styles.sectionHeadingRow}>
                    <Text style={styles.sectionTitle}>{group.title}</Text>
                    <Text style={styles.optionalBadge}>Max {group.maxSelect}</Text>
                  </View>
                  {group.addons.map((addon) => {
                    const isChecked = selectedAddons.some((a) => a.id === addon.id);
                    return (
                      <TouchableOpacity
                        key={addon.id}
                        style={[styles.optionRow, isChecked && styles.optionRowSelected]}
                        onPress={() => toggleAddon(addon, group.maxSelect)}
                        activeOpacity={0.7}
                      >
                        <View style={styles.optionLeft}>
                          <Ionicons
                            name={isChecked ? "checkbox" : "square-outline"}
                            size={20}
                            color={isChecked ? colors.primary[500] : "#9CA3AF"}
                          />
                          <Text style={[styles.optionLabel, isChecked && styles.optionLabelBold]}>
                            {addon.name}
                          </Text>
                        </View>
                        <Text style={styles.optionPrice}>+₹{addon.price}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </ScrollView>
          )}

          {/* Footer bar */}
          <View style={styles.footerBar}>
            <View style={styles.footerPriceWrap}>
              <Text style={styles.footerPriceLabel}>Item Total</Text>
              <Text style={styles.footerPriceValue}>₹{calculatedTotal}</Text>
            </View>
            <TouchableOpacity style={styles.addCartBtn} onPress={handleAddToCart} activeOpacity={0.85}>
              <Text style={styles.addCartBtnText}>Add to Cart</Text>
              <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
