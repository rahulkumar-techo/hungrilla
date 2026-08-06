import { useQuery } from "@tanstack/react-query";

import { menuApi } from "@/apis/menus.api";
import { menuKeys } from "../keys";

export function useMenus() {
  return useQuery({
    queryKey: menuKeys.lists(),
    queryFn: menuApi.getMenus,
    
    // Disable caching mechanisms completely
    staleTime: 0, // Marks the fetched data as stale instantly
    gcTime: 0,    // (Previously cacheTime) Instantly wipes data from cache when component unmounts
  });
}