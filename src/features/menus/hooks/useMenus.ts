import { useQuery } from "@tanstack/react-query";

import { menuApi } from "@/apis/menus.api";
import { menuKeys } from "../keys";

export function useMenus() {
  return useQuery({
    queryKey: menuKeys.lists(),
    queryFn: menuApi.getMenus,
    
    staleTime: 1000 * 60 * 5, // 5 minutes for menus
    gcTime: 1000 * 60 * 10,   // 10 minutes cache retention
  });
}