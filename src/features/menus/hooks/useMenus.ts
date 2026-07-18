import { useQuery } from "@tanstack/react-query";

import { menuApi } from "@/apis/menus.api";
import { menuKeys } from "../keys";

export function useMenus() {
  return useQuery({
    queryKey: menuKeys.lists(),
    queryFn: menuApi.getMenus,
  });
}