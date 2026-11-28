import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createRating } from "../api/ratings/create-rating";
import { deleteRating } from "../api/ratings/delete-rating";
import type { RatingItem } from "../api/ratings/get-member-ratings";
import { updateRating } from "../api/ratings/update-rating";

const getRatingsKey = (memberId: number | null) => [
  "members",
  memberId,
  "ratings",
];

export function useCreateRatingMutation(memberId: number | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRating,
    onSuccess: () => {
      // 새 평점의 목록 위치는 서버가 정하므로 다시 조회해요.
      queryClient.invalidateQueries({ queryKey: getRatingsKey(memberId) });
      alert("평점을 등록했어요.");
    },
    onError: () => {
      alert("평점 등록에 실패했어요. 다시 시도해 주세요.");
    },
  });
}

export function useUpdateRatingMutation(memberId: number | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateRating,
    onSuccess: (response) => {
      // 응답에 수정된 평점이 담겨 있으므로 캐시에서 해당 항목만 바꿔요.
      queryClient.setQueryData<RatingItem[]>(getRatingsKey(memberId), (prev) =>
        prev?.map((rating) =>
          rating.ratingId === response.result.ratingId
            ? response.result
            : rating,
        ),
      );
      alert("평점을 수정했어요.");
    },
    onError: () => {
      alert("평점 수정에 실패했어요. 다시 시도해 주세요.");
    },
  });
}

export function useDeleteRatingMutation(memberId: number | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteRating,
    onSuccess: (_response, ratingId) => {
      // 삭제한 평점 ID를 알고 있으므로 캐시에서 바로 빼요.
      queryClient.setQueryData<RatingItem[]>(getRatingsKey(memberId), (prev) =>
        prev?.filter((rating) => rating.ratingId !== ratingId),
      );
      alert("평점을 삭제했어요.");
    },
    onError: () => {
      alert("평점 삭제에 실패했어요. 다시 시도해 주세요.");
    },
  });
}
