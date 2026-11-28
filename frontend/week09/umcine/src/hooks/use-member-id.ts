import { useAuthStore } from "../stores/auth-store";
import { getMemberIdFromToken } from "../utils/get-member-id-from-token";

export function useMemberId() {
  return useAuthStore((state) =>
    state.accessToken ? getMemberIdFromToken(state.accessToken) : null,
  );
}
