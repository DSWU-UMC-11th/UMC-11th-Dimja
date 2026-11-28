"use client"; // 입력 상태, 클릭 이벤트, confirm 같은 브라우저 API를 사용해요.

import { useState, type ReactNode, type SubmitEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getMemberRatings } from "../../api/ratings/get-member-ratings";
import { useMemberId } from "../../hooks/use-member-id";
import { useAuthStore } from "../../stores/auth-store";
import {
  useCreateRatingMutation,
  useDeleteRatingMutation,
  useUpdateRatingMutation,
} from "../../hooks/use-rating-mutations";

const SCORES = [1, 2, 3, 4, 5];
const MAX_COMMENT_LENGTH = 500;

interface RatingSectionProps {
  movieId: number;
}

export function RatingSection({ movieId }: RatingSectionProps) {
  const memberId = useMemberId();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const [isEditing, setIsEditing] = useState(false);

  const ratingsQuery = useQuery({
    queryKey: ["members", memberId, "ratings"],
    queryFn: () => getMemberRatings(memberId!),
    enabled: memberId !== null,
  });
  const createRatingMutation = useCreateRatingMutation(memberId);
  const updateRatingMutation = useUpdateRatingMutation(memberId);
  const deleteRatingMutation = useDeleteRatingMutation(memberId);

  // 내 평점 목록에서 현재 영화의 평점을 찾아요.
  const myRating = ratingsQuery.data?.find(
    (rating) => rating.movieId === movieId,
  );

  // 브라우저에서 토큰을 읽기 전에는 로그인 안내가 잠깐 보이지 않도록 해요.
  if (!hasHydrated) {
    return (
      <RatingBox>
        <p className="text-sm text-gray-500">내 평점을 불러오는 중이에요.</p>
      </RatingBox>
    );
  }

  if (memberId === null) {
    return (
      <RatingBox>
        <p className="text-sm text-gray-500">
          <Link href="/login" className="font-semibold text-blue-600">
            로그인
          </Link>
          하면 평점을 남길 수 있어요.
        </p>
      </RatingBox>
    );
  }

  if (ratingsQuery.isLoading) {
    return (
      <RatingBox>
        <p className="text-sm text-gray-500">내 평점을 불러오는 중이에요.</p>
      </RatingBox>
    );
  }

  if (ratingsQuery.isError) {
    return (
      <RatingBox>
        <p className="text-sm text-gray-500">평점을 불러오지 못했어요.</p>
      </RatingBox>
    );
  }

  if (!myRating) {
    return (
      <RatingBox>
        <RatingForm
          submitLabel="등록"
          isPending={createRatingMutation.isPending}
          onSubmit={({ score, comment }) =>
            createRatingMutation.mutate({ movieId, score, comment })
          }
        />
      </RatingBox>
    );
  }

  if (isEditing) {
    return (
      <RatingBox>
        <RatingForm
          submitLabel="수정"
          initialScore={myRating.score}
          initialComment={myRating.comment ?? ""}
          isPending={updateRatingMutation.isPending}
          onCancel={() => setIsEditing(false)}
          onSubmit={({ score, comment }) =>
            updateRatingMutation.mutate(
              { ratingId: myRating.ratingId, score, comment },
              { onSuccess: () => setIsEditing(false) },
            )
          }
        />
      </RatingBox>
    );
  }

  const handleDelete = () => {
    if (deleteRatingMutation.isPending) return;
    if (!confirm("평점을 삭제할까요?")) return;
    deleteRatingMutation.mutate(myRating.ratingId);
  };

  return (
    <RatingBox>
      <div className="flex items-center justify-between">
        <StarScore score={myRating.score} />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700"
          >
            수정
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleteRatingMutation.isPending}
            className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-500 disabled:opacity-60"
          >
            {deleteRatingMutation.isPending ? "삭제 중" : "삭제"}
          </button>
        </div>
      </div>
      {myRating.comment && (
        <p className="mt-3 text-sm leading-6 text-gray-600">{myRating.comment}</p>
      )}
    </RatingBox>
  );
}

function RatingBox({ children }: { children: ReactNode }) {
  return (
    <section className="mt-8 rounded-lg border border-gray-200 p-5">
      <h3 className="mb-3 text-sm font-bold text-gray-900">내 평점</h3>
      {children}
    </section>
  );
}

function StarScore({ score }: { score: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${score}점`}>
      {SCORES.map((value) => (
        <Image
          key={value}
          className="size-5"
          src={value <= score ? "/icons/star.svg" : "/icons/star-outline.svg"}
          alt=""
          width={20}
          height={20}
        />
      ))}
    </div>
  );
}

interface RatingFormValue {
  score: number;
  comment: string;
}

interface RatingFormProps {
  submitLabel: string;
  isPending: boolean;
  initialScore?: number;
  initialComment?: string;
  onSubmit: (value: RatingFormValue) => void;
  onCancel?: () => void;
}

function RatingForm({
  submitLabel,
  isPending,
  initialScore = 0,
  initialComment = "",
  onSubmit,
  onCancel,
}: RatingFormProps) {
  const [score, setScore] = useState(initialScore);
  const [comment, setComment] = useState(initialComment);
  const canSubmit = score >= 1 && comment.length <= MAX_COMMENT_LENGTH;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || isPending) return;

    onSubmit({ score, comment: comment.trim() });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex gap-0.5">
        {SCORES.map((value) => (
          <button
            key={value}
            type="button"
            aria-label={`${value}점`}
            onClick={() => setScore(value)}
          >
            <Image
              className="size-6"
              src={value <= score ? "/icons/star.svg" : "/icons/star-outline.svg"}
              alt=""
              width={24}
              height={24}
            />
          </button>
        ))}
      </div>
      <textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        maxLength={MAX_COMMENT_LENGTH}
        placeholder="한 줄 후기를 남겨 주세요 (선택)"
        className="h-20 resize-none rounded-md border border-gray-300 p-3 text-sm outline-none focus:border-blue-600"
      />
      <div className="flex justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-700"
          >
            취소
          </button>
        )}
        <button
          type="submit"
          disabled={!canSubmit || isPending}
          className="rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {isPending ? `${submitLabel} 중` : submitLabel}
        </button>
      </div>
    </form>
  );
}
