
import { useQuery } from "@tanstack/react-query";

import { menuApi } from "@/apis/menus.api";
import { menuKeys } from "../keys";

export function useMenusCategories() {
    return useQuery({
        queryKey: menuKeys.categories(),
        queryFn: menuApi.getMenuCategories,
    });
}