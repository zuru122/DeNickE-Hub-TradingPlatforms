
import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";
import type { AppSettings } from "../types";

interface UseSettingsReturn {
  settings: AppSettings | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  updateSettings: (data: Partial<AppSettings>) => Promise<{ error: string | null }>;
  getSetting: <K extends keyof AppSettings>(key: K) => AppSettings[K] | undefined;
}

export function useSettings(): UseSettingsReturn {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from("settings")
      .select("*")
      .maybeSingle();

    if (fetchError) {
      setError(fetchError.message);
      console.error("[useSettings] fetch error:", fetchError.message);
    } else {
      setSettings((data as AppSettings) ?? null);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const updateSettings = useCallback(async (
    data: Partial<AppSettings>
  ): Promise<{ error: string | null }> => {
    if (!settings?.id) {
      // No settings row yet — insert one
      const { error: insertError } = await supabase
        .from("settings")
        .insert(data);

      if (insertError) {
        console.error("[useSettings] insert error:", insertError.message);
        return { error: insertError.message };
      }
    } else {
      const { error: updateError } = await supabase
        .from("settings")
        .update(data)
        .eq("id", settings.id);

      if (updateError) {
        console.error("[useSettings] update error:", updateError.message);
        return { error: updateError.message };
      }
    }

    await fetchSettings();
    return { error: null };
  }, [settings, fetchSettings]);

  const getSetting = useCallback(
    <K extends keyof AppSettings>(key: K): AppSettings[K] | undefined => {
      return settings?.[key];
    },
    [settings]
  );

  return {
    settings,
    loading,
    error,
    refetch: fetchSettings,
    updateSettings,
    getSetting,
  };
}
  