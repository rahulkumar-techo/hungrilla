import Skeleton from "./Skeleton";
import { theme } from "@/themes";

const BannerSkeleton = () => {
    return (
        <Skeleton
            width="100%"
            height={theme.image.banner}
            borderRadius={theme.radius.xl}
        />
    );
};

export default BannerSkeleton;
