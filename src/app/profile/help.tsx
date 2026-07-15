import { FlashList } from "@shopify/flash-list";

import HelpSupportCard from "@/features/profile/components/HelpSupportCard";
import Screen from '@/components/layout/Screen'
import ScreenHeader from '@/features/profile/components/ScreenHeader'
import { HELP_SUPPORT } from "@/features/profile/constants/helpSupport";

const Help = () => {
    return (
        <Screen>
            <ScreenHeader title="Help & Support" />
            <FlashList
                data={HELP_SUPPORT}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingVertical: 16 }}
                renderItem={({ item }) => (
                    <HelpSupportCard
                        title={item.title}
                        description={item.description}
                        icon={item.icon}
                        onPress={() => { }}
                    />
                )}
            />
        </Screen>
    )
}

export default Help