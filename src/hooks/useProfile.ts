
import { useState, useCallback } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "./useAuth";
import type { Profile } from "../types";

interface UpdateProfilePayload {
  full_name?: string;
  phone?: string;
  avatar_url?: string;
}

interface UseProfileReturn {
  profile: Profile | null;
  updating: boolean;
  error: string | null;
  updateProfile: (payload: UpdateProfilePayload) => Promise<{ error: string | null }>;
  uploadAvatar: (file: File) => Promise<{ url: string | null; error: string | null }>;
}

export function useProfile(): UseProfileReturn {
  const { user, profile, refreshProfile } = useAuth();
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateProfile = useCallback(
    async (payload: UpdateProfilePayload): Promise<{ error: string | null }> => {
      if (!user?.id) return { error: "Not authenticated" };

      setUpdating(true);
      setError(null);

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ ...payload, updated_at: new Date().toISOString() })
        .eq("user_id", user.id);

      setUpdating(false);

      if (updateError) {
        const msg = updateError.message;
        setError(msg);
        return { error: msg };
      }

      await refreshProfile();
      return { error: null };
    },
    [user, refreshProfile]
  );

  const uploadAvatar = useCallback(
    async (file: File): Promise<{ url: string | null; error: string | null }> => {
      if (!user?.id) return { url: null, error: "Not authenticated" };

      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
      if (!allowedTypes.includes(file.type)) {
        return { url: null, error: "Only JPEG, PNG, or WebP images are allowed." };
      }

      const maxSize = 5 * 1024 * 1024; // 5 MB
      if (file.size > maxSize) {
        return { url: null, error: "File size must be under 5 MB." };
      }

      const ext = file.name.split(".").pop();
      const filePath = `${user.id}/avatar.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("profile-images")
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        return { url: null, error: uploadError.message };
      }

      const { data: publicUrlData } = supabase.storage
        .from("profile-images")
        .getPublicUrl(filePath);

      const url = publicUrlData?.publicUrl ?? null;

      if (url) {
        await updateProfile({ avatar_url: url });
      }

      return { url, error: null };
    },
    [user, updateProfile]
  );

  return {
    profile,
    updating,
    error,
    updateProfile,
    uploadAvatar,
  };
}
  