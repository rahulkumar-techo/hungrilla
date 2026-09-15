import { useQuery } from "@tanstack/react-query";
import { menuApi } from "@/apis/menus.api";
import { MenuVariantsResponse } from "../types";

export function useMenuVariants(id: number | string, enabled = true) {
  return useQuery<MenuVariantsResponse, Error>({
    queryKey: ["menus", "variants", id],
    queryFn: () => menuApi.getMenuVariants(id),
    enabled: Boolean(id && enabled),
    staleTime: 5 * 60 * 1000,
  });
}
