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

  // Dynamic sizes / variants from API (NO hardcoded fallback)
  const availableSizes: MenuSizeVariant[] = useMemo(() => {
    if (variantsData?.sizes && variantsData.sizes.length > 0) {
      return variantsData.sizes;
    }
    if (variantsData?.variants && variantsData.variants.length > 0) {
      return variantsData.variants.map((v, index) => ({
        id: String(v.id ?? v.variantId ?? `var-${index}`),
        name: String(v.name ?? v.title ?? `Option ${index + 1}`),
        price: Number(v.price ?? v.basePrice ?? menu.price),
        isDefault: Boolean(v.isDefault ?? index === 0),
      }));
    }
    return [];
  }, [variantsData, menu.price]);

  // Dynamic crusts / bases from API (NO hardcoded fallback)
  const availableCrusts: MenuBaseVariant[] = useMemo(() => {
    if (variantsData?.crusts && variantsData.crusts.length > 0) {
      return variantsData.crusts;
    }
    return [];
  }, [variantsData]);

  // Dynamic add-ons from API (NO hardcoded fallback)
  const addonGroups = useMemo(() => {
    if (variantsData?.addonGroups && variantsData.addonGroups.length > 0) {
      return variantsData.addonGroups;
    }
    if (variantsData?.addons && variantsData.addons.length > 0) {
      return [
        {
          id: "grp-addons",
          title: "Custom Add-ons",
          minSelect: 0,
          maxSelect: variantsData.addons.length,
          isRequired: false,
          addons: variantsData.addons.map((a, index) => ({
            id: String(a.id ?? a.addonId ?? `addon-${index}`),
            name: String(a.name ?? a.title ?? `Addon ${index + 1}`),
            price: Number(a.price ?? 0),
            isAvailable: a.isAvailable ?? true,
          })),
        },
      ];
    }
    return [];
  }, [variantsData]);

  const hasVariants =
    availableSizes.length > 0 || availableCrusts.length > 0 || addonGroups.length > 0;

  // Selection states
  const [selectedSize, setSelectedSize] = useState<MenuSizeVariant | null>(null);
  const [selectedCrust, setSelectedCrust] = useState<MenuBaseVariant | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<MenuAddon[]>([]);

  // Update selection when availableSizes or availableCrusts change
  useEffect(() => {
    if (availableSizes.length > 0) {
      const defaultSize = availableSizes.find((s) => s.isDefault) || availableSizes[0];
      setSelectedSize(defaultSize);
    } else {
      setSelectedSize(null);
    }
  }, [availableSizes]);

  useEffect(() => {
    if (availableCrusts.length > 0) {
      const defaultCrust = availableCrusts.find((c) => c.isDefault) || availableCrusts[0];
      setSelectedCrust(defaultCrust);
    } else {
      setSelectedCrust(null);
    }
  }, [availableCrusts]);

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
    if (!hasVariants) {
      return menu.price;
    }
    const sizePrice = selectedSize?.price ?? menu.price;
    const crustPrice = selectedCrust?.price ?? 0;
    const addonsPrice = selectedAddons.reduce((sum, a) => sum + (a.price || 0), 0);
    return sizePrice + crustPrice + addonsPrice;
  }, [hasVariants, selectedSize, selectedCrust, selectedAddons, menu.price]);

  const handleAddToCart = () => {
    Vibration.vibrate(50);
    soundService.playClick();

    if (!hasVariants) {
      handleAdd({
        id: String(menu.id),
        name: menu.name,
        price: menu.price,
        image: menu.image,
        restaurantId: menu.restaurantId,
        restaurantName: menu.restaurantId || "Restaurant",
      });
      onClose();
      return;
    }

    const customizationTag = [
      selectedSize?.name,
      selectedCrust?.name,
      ...selectedAddons.map((a) => a.name),
    ]
      .filter(Boolean)
      .join(", ");

    const itemName = customizationTag ? `${menu.name} (${customizationTag})` : menu.name;

    handleAdd({
      id: `${menu.id}-${selectedSize?.id || "default"}`,
      name: itemName,
      price: calculatedTotal,
      image: menu.image,
      restaurantId: menu.restaurantId,
      restaurantName: menu.restaurantId || "Restaurant",
    });

    onClose();
  };

  if (!visible) return null;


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
          ) : !hasVariants ? (
            <View style={styles.emptyVariantsBox}>
              <Ionicons name="cube-outline" size={44} color={colors.text.tertiary ?? "#9CA3AF"} />
              <Text style={styles.emptyVariantsTitle}>No Variants Available</Text>
              <Text style={styles.emptyVariantsSubtitle}>
                This item has no customizable options. You can add it directly to your cart at the standard price.
              </Text>
              <View style={styles.baseItemPricePill}>
                <Text style={styles.baseItemPriceText}>Standard Price: ₹{menu.price}</Text>
              </View>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
              {/* 1. Size / Option Selection */}
              {availableSizes.length > 0 && (
                <View style={styles.section}>
                  <View style={styles.sectionHeadingRow}>
                    <Text style={styles.sectionTitle}>Select Size / Option</Text>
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
              )}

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
