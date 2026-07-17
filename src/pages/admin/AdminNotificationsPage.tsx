
import { useState, useEffect, useCallback } from "react";
import { Bell, Send, Users, User, CheckCheck, Trash2, RefreshCw, Filter } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Badge from "../../components/ui/Badge";
import Spinner from "../../components/ui/Spinner";
import { supabase } from "../../lib/supabase";
import type { Notification, NotificationCategory, NotificationFormData } from "../../types";
import { NOTIFICATION_CATEGORIES } from "../../lib/constants";

const CATEGORY_COLORS: Record<NotificationCategory, string> = {
  trade_submitted: "bg-blue-100 text-blue-800",
  trade_approved: "bg-green-100 text-green-800",
  trade_rejected: "bg-red-100 text-red-800",
  wallet_credited: "bg-emerald-100 text-emerald-800",
  withdrawal_submitted: "bg-yellow-100 text-yellow-800",
  withdrawal_approved: "bg-teal-100 text-teal-800",
  withdrawal_paid: "bg-purple-100 text-purple-800",
  general: "bg-gray-100 text-gray-800",
};

interface UserOption {
  id: string;
  full_name: string | null;
  email: string;
}

const DEFAULT_FORM: NotificationFormData = {
  title: "",
  message: "",
  category: "general",
  send_to_all: true,
  user_id: undefined,
};

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [form, setForm] = useState<NotificationFormData>(DEFAULT_FORM);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterRead, setFilterRead] = useState<string>("all");
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: fetchErr } = await supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (fetchErr) {
      setError(fetchErr.message);
    } else {
      setNotifications((data as Notification[]) ?? []);
    }
    setLoading(false);
  }, []);

  const fetchUsers = useCallback(async () => {
    const { data } = await supabase
      .from("profiles")
      .select("user_id, full_name, email")
      .eq("role", "customer")
      .eq("is_suspended", false)
      .order("full_name", { ascending: true });

    if (data) {
      setUsers(
        data.map((u: { user_id: string; full_name: string | null; email: string }) => ({
          id: u.user_id,
          full_name: u.full_name,
          email: u.email,
        }))
      );
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    fetchUsers();
  }, [fetchNotifications, fetchUsers]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) {
      setError("Title and message are required.");
      return;
    }
    if (!form.send_to_all && !form.user_id) {
      setError("Please select a user or choose to send to all.");
      return;
    }

    setSending(true);
    setError(null);
    setSuccessMsg(null);

    try {
      if (form.send_to_all) {
        // Insert for every customer
        const rows = users.map((u) => ({
          user_id: u.id,
          title: form.title.trim(),
          message: form.message.trim(),
          category: form.category,
          is_read: false,
        }));

        if (rows.length === 0) {
          setError("No customers found to notify.");
          setSending(false);
          return;
        }

        const { error: insertErr } = await supabase.from("notifications").insert(rows);
        if (insertErr) throw new Error(insertErr.message);
        setSuccessMsg(`Notification sent to ${rows.length} customer(s).`);
      } else {
        const { error: insertErr } = await supabase.from("notifications").insert({
          user_id: form.user_id,
          title: form.title.trim(),
          message: form.message.trim(),
          category: form.category,
          is_read: false,
        });
        if (insertErr) throw new Error(insertErr.message);
        setSuccessMsg("Notification sent successfully.");
      }

      setForm(DEFAULT_FORM);
      await fetchNotifications();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to send notification.");
    } finally {
      setSending(false);
    }
  };

  const handleMarkAllRead = async () => {
    const { error: updateErr } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("is_read", false);

    if (!updateErr) await fetchNotifications();
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    const { error: delErr } = await supabase.from("notifications").delete().eq("id", id);
    if (!delErr) {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }
    setDeleting(null);
  };

  const filtered = notifications.filter((n) => {
    const catMatch = filterCategory === "all" || n.category === filterCategory;
    const readMatch =
      filterRead === "all" ||
      (filterRead === "read" && n.is_read) ||
      (filterRead === "unread" && !n.is_read);
    return catMatch && readMatch;
  });

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const categoryOptions = [
    { value: "all", label: "All Categories" },
    ...NOTIFICATION_CATEGORIES.map((c) => ({ value: c.value, label: c.label })),
  ];

  const readOptions = [
    { value: "all", label: "All Status" },
    { value: "unread", label: "Unread" },
    { value: "read", label: "Read" },
  ];

  const userOptions = [
    { value: "", label: "Select a customer..." },
    ...users.map((u) => ({
      value: u.id,
      label: `${u.full_name ?? "Unknown"} (${u.email})`,
    })),
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Bell className="w-7 h-7 text-[#0F4C81]" />
              Notifications
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Send and manage platform notifications
            </p>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleMarkAllRead}
                className="flex items-center gap-2"
              >
                <CheckCheck className="w-4 h-4" />
                Mark All Read
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={fetchNotifications}
              className="flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Send Notification Form */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Send className="w-5 h-5 text-[#0F4C81]" />
                Send Notification
              </h2>

              {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
                  {error}
                </div>
              )}
              {successMsg && (
                <div className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 text-sm">
                  {successMsg}
                </div>
              )}

              <form onSubmit={handleSend} className="space-y-4">
                {/* Recipient */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Recipients
                  </label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, send_to_all: true, user_id: undefined }))}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg border text-sm font-medium transition-colors ${
                        form.send_to_all
                          ? "bg-[#0F4C81] border-[#0F4C81] text-white"
                          : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                      }`}
                    >
                      <Users className="w-4 h-4" />
                      All Users
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, send_to_all: false }))}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg border text-sm font-medium transition-colors ${
                        !form.send_to_all
                          ? "bg-[#0F4C81] border-[#0F4C81] text-white"
                          : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                      }`}
                    >
                      <User className="w-4 h-4" />
                      Specific
                    </button>
                  </div>
                </div>

                {!form.send_to_all && (
                  <Select
                    label="Select Customer"
                    value={form.user_id ?? ""}
                    onChange={(e) => setForm((f) => ({ ...f, user_id: e.target.value || undefined }))}
                    options={userOptions}
                  />
                )}

                <Select
                  label="Category"
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, category: e.target.value as NotificationCategory }))
                  }
                  options={NOTIFICATION_CATEGORIES.map((c) => ({ value: c.value, label: c.label }))}
                />

                <Input
                  label="Title"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Notification title..."
                  required
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder="Write your message here..."
                    rows={4}
                    required
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C81] focus:border-transparent resize-none"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  loading={sending}
                  className="w-full flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  {sending ? "Sending..." : "Send Notification"}
                </Button>
              </form>
            </div>

            {/* Stats */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 text-center">
                <p className="text-2xl font-bold text-[#0F4C81]">{notifications.length}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Total Sent</p>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 text-center">
                <p className="text-2xl font-bold text-orange-500">{unreadCount}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Unread</p>
              </div>
            </div>
          </div>

          {/* Notification List */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              {/* Filters */}
              <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row gap-3">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Filter className="w-4 h-4" />
                  <span>Filter:</span>
                </div>
                <div className="flex flex-1 gap-3">
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="flex-1 text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1.5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                  >
                    {categoryOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={filterRead}
                    onChange={(e) => setFilterRead(e.target.value)}
                    className="flex-1 text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1.5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                  >
                    {readOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* List */}
              <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-[600px] overflow-y-auto">
                {loading ? (
                  <div className="flex items-center justify-center py-16">
                    <Spinner size="lg" />
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="text-center py-16 text-gray-500 dark:text-gray-400">
                    <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">No notifications found</p>
                    <p className="text-sm mt-1">Try adjusting your filters or send a new one.</p>
                  </div>
                ) : (
                  filtered.map((n) => (
                    <div
                      key={n.id}
                      className={`p-4 flex items-start gap-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
                        !n.is_read ? "bg-blue-50/40 dark:bg-blue-900/10" : ""
                      }`}
                    >
                      <div
                        className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                          n.is_read ? "bg-gray-300 dark:bg-gray-600" : "bg-[#0F4C81]"
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                              {n.title}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5 line-clamp-2">
                              {n.message}
                            </p>
                          </div>
                          <button
                            onClick={() => handleDelete(n.id)}
                            disabled={deleting === n.id}
                            className="flex-shrink-0 p-1 text-gray-400 hover:text-red-500 transition-colors"
                            title="Delete notification"
                          >
                            {deleting === n.id ? (
                              <Spinner size="sm" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                              CATEGORY_COLORS[n.category] ?? "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {NOTIFICATION_CATEGORIES.find((c) => c.value === n.category)?.label ?? n.category}
                          </span>
                          <span className="text-xs text-gray-400 dark:text-gray-500">
                            {new Date(n.created_at).toLocaleString()}
                          </span>
                          {n.is_read && (
                            <span className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                              <CheckCheck className="w-3 h-3" />
                              Read
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
  