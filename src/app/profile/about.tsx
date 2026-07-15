import { FlashList } from "@shopify/flash-list";

import Screen from "@/components/layout/Screen";
import ScreenHeader from "@/features/profile/components/ScreenHeader";
import AboutCard from "@/features/profile/components/AboutCard";
import AppInfoCard from "@/features/profile/components/AppInfoCard";
import { ABOUT_ITEMS } from "@/features/profile/constants/appInfo";

export default function AboutScreen() {
  return (
    <Screen>
      <ScreenHeader title="About" />
      <FlashList
        data={ABOUT_ITEMS}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={<AppInfoCard />}
        renderItem={({ item }) => (
          <AboutCard
            title={item.title}
            description={item.description}
            icon={item.icon}
            onPress={() => {}}
          />
        )}
      />
    </Screen>
  );
}