import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addFavorite } from "../api/favorites/add-favorite";
import type { FavoriteStatus } from "../api/favorites/get-favorite-status";
import { removeFavorite } from "../api/favorites/remove-favorite";

export function useAddFavoriteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addFavorite,
    onSuccess: (_response, { movieId }) => {
      // 즐겨찾기 여부는 결과를 알고 있으므로 캐시를 직접 바꿔요.
      queryClient.setQueryData<FavoriteStatus>(["favorites", movieId], {
        isFavorite: true,
      });
      // 목록은 서버의 정렬 순서를 따르도록 다시 조회해요.
      queryClient.invalidateQueries({ queryKey: ["favorites"], exact: true });
    },
    onError: () => {
      alert("즐겨찾기 등록에 실패했어요. 다시 시도해 주세요.");
    },
  });
}

export function useRemoveFavoriteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removeFavorite,
    onSuccess: (_response, movieId) => {
      queryClient.setQueryData<FavoriteStatus>(["favorites", movieId], {
        isFavorite: false,
      });
      queryClient.invalidateQueries({ queryKey: ["favorites"], exact: true });
    },
    onError: () => {
      alert("즐겨찾기 해제에 실패했어요. 다시 시도해 주세요.");
    },
  });
}
