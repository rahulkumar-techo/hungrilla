import { useMutation, useQueryClient } from "@tanstack/react-query";

import { menuApi } from "@/apis/menus.api";
import { menuKeys } from "../keys";

export function useCreateMenu() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: menuApi.createMenu,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: menuKeys.all,
      });
    },
  });
}