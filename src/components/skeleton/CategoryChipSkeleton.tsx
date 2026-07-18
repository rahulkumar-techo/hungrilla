import Skeleton from "./Skeleton";
import { theme } from "@/themes";

const CategoryChipSkeleton = () => {
    return (
        <Skeleton
            width={100}
            height={42}
            borderRadius={theme.radius.full}
        />
    );
};

export default CategoryChipSkeleton;
