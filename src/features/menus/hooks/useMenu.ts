import { useQuery } from "@tanstack/react-query";

import { menuApi } from "@/apis/menus.api";
import { menuKeys } from "../keys";

export function useMenu(id: number) {
  return useQuery({
    queryKey: menuKeys.detail(id),
    queryFn: () => menuApi.getMenu(id),
    enabled: !!id,
  });
}