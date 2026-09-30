import { useQuery, useQueryClient } from "@tanstack/react-query";

import { menuApi } from "@/apis/menus.api";
import { menuKeys } from "../keys";
import type { Menu } from "../types";

export function useMenu(id: number | string) {
  const queryClient = useQueryClient();
  const isIdValid = Boolean(id && id !== "0" && id !== 0);

  return useQuery<Menu>({
    queryKey: menuKeys.detail(id as any),
    queryFn: () => menuApi.getMenu(id),
    enabled: isIdValid,
    placeholderData: () => {
      if (!isIdValid) return undefined;
      // 1. Look up directly in the cached menus list
      const cachedList = queryClient.getQueryData<Menu[]>(menuKeys.lists());
      const fromList = cachedList?.find((m) => String(m.id) === String(id));
      if (fromList) return fromList;

      // 2. Look up in any cached restaurant menus
      const queries = queryClient.getQueriesData<any>({ queryKey: ["menus"] });
      for (const [, data] of queries) {
        if (Array.isArray(data)) {
          const match = data.find((m: Menu) => String(m?.id) === String(id));
          if (match) return match;
        } else if (data?.items && Array.isArray(data.items)) {
          const match = data.items.find((m: Menu) => String(m?.id) === String(id));
          if (match) return match;
        }
      }
      return undefined;
    },
    staleTime: 1000 * 60 * 5,
  });
}