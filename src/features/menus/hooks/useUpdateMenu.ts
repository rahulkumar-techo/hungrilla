import { useMutation, useQueryClient } from "@tanstack/react-query";

import { menuApi } from "@/apis/menus.api";
import { menuKeys } from "../keys";
import { UpdateMenuDto } from "../types";

interface UpdateMenuPayload {
  id: number;
  data: UpdateMenuDto;
}

export function useUpdateMenu() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: UpdateMenuPayload) =>
      menuApi.updateMenu(id, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: menuKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: menuKeys.detail(variables.id),
      });
    },
  });
}