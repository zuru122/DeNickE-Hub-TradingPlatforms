
import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";
import type { Notification } from "../types";

interface UseNotificationsOptions {
  userId?: string;
  adminView?: boolean;
}

interface UseNotificationsReturn {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  markAsRead: (notificationId: string) => Promise<{ error: string | null }>;
  markAllAsRead: () => Promise<{ error: string | null }>;
  sendNotification: (
    targetUserId: string,
    title: string,
    message: string,
    type: Notification["type"],
    referenceId?: string,
    referenceType?: string
  ) => Promise<{ error: string | null }>;
  deleteNotification: (notificationId: string) => Promise<{ error: string | null }>;
}

export function useNotifications(options: UseNotificationsOptions = {}): UseNotificationsReturn {
  const { userId, adminView = false } = options;
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      let query = supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false });

      if (!adminView && userId) {
        query = query.eq("user_id", userId);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) {
        console.error("[useNotifications] fetch error:", fetchError.message);
        setError(fetchError.message);
        setNotifications([]);
      } else {
        setNotifications((data as Notification[]) ?? []);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to fetch notifications";
      console.error("[useNotifications] unexpected error:", msg);
      setError(msg);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, [userId, adminView]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Real-time subscription for new notifications
  useEffect(() => {
    if (!userId || adminView) return;

    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const newNotification = payload.new as Notification;
          setNotifications((prev) => [newNotification, ...prev]);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const updated = payload.new as Notification;
          setNotifications((prev) =>
            prev.map((n) => (n.id === updated.id ? updated : n))
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, adminView]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const markAsRead = useCallback(
    async (notificationId: string): Promise<{ error: string | null }> => {
      try {
        const { error: updateError } = await supabase
          .from("notifications")
          .update({ is_read: true })
          .eq("id", notificationId);

        if (updateError) {
          console.error("[useNotifications] markAsRead error:", updateError.message);
          return { error: updateError.message };
        }

        setNotifications((prev) =>
          prev.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n))
        );

        return { error: null };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to mark notification as read";
        console.error("[useNotifications] markAsRead error:", msg);
        return { error: msg };
      }
    },
    []
  );

  const markAllAsRead = useCallback(async (): Promise<{ error: string | null }> => {
    try {
      if (!userId) return { error: "User not identified." };

      const { error: updateError } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", userId)
        .eq("is_read", false);

      if (updateError) {
        console.error("[useNotifications] markAllAsRead error:", updateError.message);
        return { error: updateError.message };
      }

      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      return { error: null };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to mark all notifications as read";
      console.error("[useNotifications] markAllAsRead error:", msg);
      return { error: msg };
    }
  }, [userId]);

  const sendNotification = useCallback(
    async (
      targetUserId: string,
      title: string,
      message: string,
      type: Notification["type"],
      referenceId?: string,
      referenceType?: string
    ): Promise<{ error: string | null }> => {
      try {
        const { error: insertError } = await supabase.from("notifications").insert({
          user_id: targetUserId,
          title,
          message,
          type,
          is_read: false,
          reference_id: referenceId ?? null,
          reference_type: referenceType ?? null,
        });

        if (insertError) {
          console.error("[useNotifications] sendNotification error:", insertError.message);
          return { error: insertError.message };
        }

        if (adminView) {
          await fetchNotifications();
        }

        return { error: null };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to send notification";
        console.error("[useNotifications] sendNotification error:", msg);
        return { error: msg };
      }
    },
    [adminView, fetchNotifications]
  );

  const deleteNotification = useCallback(
    async (notificationId: string): Promise<{ error: string | null }> => {
      try {
        const { error: deleteError } = await supabase
          .from("notifications")
          .delete()
          .eq("id", notificationId);

        if (deleteError) {
          console.error("[useNotifications] deleteNotification error:", deleteError.message);
          return { error: deleteError.message };
        }

        setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
        return { error: null };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to delete notification";
        console.error("[useNotifications] deleteNotification error:", msg);
        return { error: msg };
      }
    },
    []
  );

  return {
    notifications,
    unreadCount,
    loading,
    error,
    refetch: fetchNotifications,
    markAsRead,
    markAllAsRead,
    sendNotification,
    deleteNotification,
  };
}
  