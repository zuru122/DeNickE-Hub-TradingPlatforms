
import { createContext, useContext, useEffect, useState, createElement, type ReactNode } from "react";
import { supabase } from "../lib/supabase";
import type { AuthContextValue, AuthUser } from "../types";

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuthContext must be used within AuthContext_Provider");
  return ctx;
}

interface ProviderProps {
  children: ReactNode;
}

export function AuthContext_Provider({ children }: ProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        resolveUser(session.user.id, session.user.email ?? "");
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        resolveUser(session.user.id, session.user.email ?? "");
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function resolveUser(id: string, email: string) {
    setLoading(true);
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, status")
      .eq("id", id)
      .maybeSingle();

    setUser({
      id,
      email,
      role: (profile?.role as "customer" | "admin") ?? "customer",
      email_confirmed_at: undefined,
    });
    setLoading(false);
  }

  const signIn = async (email: string, password: string): Promise<{ error: string | null }> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    return { error: null };
  };

  const signUp = async (
    email: string,
    password: string,
    fullName: string
  ): Promise<{ error: string | null }> => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) return { error: error.message };
    return { error: null };
  };

  const signOut = async (): Promise<void> => {
    await supabase.auth.signOut();
  };

  const resetPassword = async (email: string): Promise<{ error: string | null }> => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) return { error: error.message };
    return { error: null };
  };

  const value: AuthContextValue = {
    user,
    loading,
    signIn,
    signUp,
    signOut,
    resetPassword,
    profile: user ? { id: user.id, email: user.email, role: user.role } : null,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
  };

  return createElement(AuthContext.Provider, { value }, children);
}

export default AuthContext;
  