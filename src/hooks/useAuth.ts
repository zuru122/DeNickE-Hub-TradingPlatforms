
import { useAuthContext } from "../contexts/AuthContext";
import type { AuthContextValue } from "../types";

export function useAuth(): AuthContextValue & { isAuthenticated: boolean; isAdmin: boolean; profile: { email: string; full_name?: string | null; avatar_url?: string | null } | null } {
  const ctx = useAuthContext();

  const isAuthenticated = !!ctx.user;
  const isAdmin = ctx.user?.role === "admin";

  const profile = ctx.user
    ? {
        email: ctx.user.email,
        full_name: null as string | null,
        avatar_url: null as string | null,
      }
    : null;

  return {
    ...ctx,
    isAuthenticated,
    isAdmin,
    profile,
  };
}
  