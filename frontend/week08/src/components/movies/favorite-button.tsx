import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { getFavoriteStatus } from "../../api/favorites/get-favorite-status";
import {
  useAddFavoriteMutation,
  useRemoveFavoriteMutation,
} from "../../hooks/use-favorite-mutations";
import { useAuthStore } from "../../stores/auth-store";
import { cn } from "../../utils/cn";

interface FavoriteButtonProps {
  movieId: number;
}

export function FavoriteButton({ movieId }: FavoriteButtonProps) {
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const favoriteStatusQuery = useQuery({
    queryKey: ["favorites", movieId],
    queryFn: () => getFavoriteStatus(movieId),
    enabled: Boolean(accessToken),
  });
  const addFavoriteMutation = useAddFavoriteMutation();
  const removeFavoriteMutation = useRemoveFavoriteMutation();

  const isFavorite = favoriteStatusQuery.data?.isFavorite ?? false;
  const isPending =
    favoriteStatusQuery.isLoading ||
    addFavoriteMutation.isPending ||
    removeFavoriteMutation.isPending;

  const handleClick = () => {
    if (!accessToken) {
      alert("로그인 후 즐겨찾기를 사용할 수 있어요.");
      navigate({ to: "/login" });
      return;
    }
    if (isPending) return;

    if (isFavorite) {
      removeFavoriteMutation.mutate(movieId);
    } else {
      addFavoriteMutation.mutate({ movieId });
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-pressed={isFavorite}
      className={cn(
        "mt-4 flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-60",
        isFavorite
          ? "border-blue-600 bg-blue-600 text-white"
          : "border-white/60 bg-white/10 text-white",
      )}
    >
      <img
        className="size-4 invert"
        src={isFavorite ? "/icons/bookmark.svg" : "/icons/bookmark-outline.svg"}
        alt=""
      />
      {isFavorite ? "즐겨찾기 해제" : "즐겨찾기"}
    </button>
  );
}
