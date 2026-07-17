
import { useState, useEffect, useCallback } from "react";
import { supabase } from "../../lib/supabase";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { UserStatusBadge } from "../../components/admin/UserStatusBadge";
import { Spinner } from "../../components/ui/Spinner";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { Modal } from "../../components/ui/Modal";
import type { Profile, UserStatus } from "../../types";

interface UserRow extends Profile {
  trade_count?: number;
  wallet_balance?: number;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | UserStatus>("all");
  const [selectedUser, setSelectedUser] = useState<UserRow | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    action: "suspend" | "activate" | null;
    user: UserRow | null;
  }>({ open: false, action: null, user: null });
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    const profiles = (data as Profile[]) ?? [];

    // Enrich with wallet balances
    const enriched: UserRow[] = await Promise.all(
      profiles.map(async (p) => {
        const { data: walletData } = await supabase
          .from("wallets")
          .select("balance")
          .eq("user_id", p.id)
          .maybeSingle();

        const { count: tradeCount } = await supabase
          .from("trades")
          .select("id", { count: "exact", head: true })
          .eq("user_id", p.id);

        return {
          ...p,
          wallet_balance: (walletData as { balance: number } | null)?.balance ?? 0,
          trade_count: tradeCount ?? 0,
        };
      })
    );

    setUsers(enriched);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      !search ||
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.phone?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === "all" || u.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async () => {
    if (!confirmModal.user || !confirmModal.action) return;
    setActionLoading(true);

    const newStatus: UserStatus = confirmModal.action === "suspend" ? "suspended" : "active";

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", confirmModal.user.id);

    setActionLoading(false);

    if (updateError) {
      showToast(updateError.message, "error");
    } else {
      showToast(
        `User ${newStatus === "suspended" ? "suspended" : "reactivated"} successfully.`,
        "success"
      );
      setConfirmModal({ open: false, action: null, user: null });
      if (selectedUser?.id === confirmModal.user.id) {
        setSelectedUser((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
      await fetchUsers();
    }
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(n);

  return (
    <AdminLayout>
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 rounded-xl px-5 py-3 text-sm font-medium text-white shadow-lg transition-all ${
            toast.type === "success" ? "bg-emerald-600" : "bg-red-600"
          }`}
        >
          {toast.message}
        </div>
      )}

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Users</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Manage customer accounts and access
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
              {users.length} total
            </span>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
              {users.filter((u) => u.status === "active").length} active
            </span>
            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700 dark:bg-red-900/30 dark:text-red-400">
              {users.filter((u) => u.status === "suspended").length} suspended
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <svg
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500"
            />
          </div>
          <div className="flex gap-2">
            {(["all", "active", "suspended"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  statusFilter === s
                    ? "bg-[#0F4C81] text-white"
                    : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                }`}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Spinner size="lg" />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-800 dark:bg-red-900/20">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            <Button variant="outline" size="sm" onClick={fetchUsers} className="mt-3">
              Retry
            </Button>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
            <svg className="h-12 w-12 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <p className="mt-3 text-sm font-medium text-gray-500 dark:text-gray-400">No users found</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50 dark:border-gray-700 dark:bg-gray-900/50">
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      User
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      Status
                    </th>
                    <th className="hidden px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 md:table-cell">
                      Trades
                    </th>
                    <th className="hidden px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 lg:table-cell">
                      Wallet Balance
                    </th>
                    <th className="hidden px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 xl:table-cell">
                      Joined
                    </th>
                    <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="group transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/30"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0F4C81] to-[#00A86B] text-sm font-bold text-white">
                            {user.full_name
                              ? user.full_name.charAt(0).toUpperCase()
                              : user.email.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {user.full_name ?? "—"}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                            {user.phone && (
                              <p className="text-xs text-gray-400 dark:text-gray-500">{user.phone}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <UserStatusBadge status={user.status} />
                        {user.role === "admin" && (
                          <Badge variant="info" className="ml-1.5">
                            Admin
                          </Badge>
                        )}
                      </td>
                      <td className="hidden px-5 py-4 md:table-cell">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {user.trade_count ?? 0}
                        </span>
                      </td>
                      <td className="hidden px-5 py-4 lg:table-cell">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {formatCurrency(user.wallet_balance ?? 0)}
                        </span>
                      </td>
                      <td className="hidden px-5 py-4 xl:table-cell text-gray-500 dark:text-gray-400">
                        {formatDate(user.created_at)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedUser(user)}
                            className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#0F4C81] hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20"
                          >
                            View
                          </button>
                          {user.role !== "admin" && (
                            <button
                              onClick={() =>
                                setConfirmModal({
                                  open: true,
                                  action: user.status === "active" ? "suspend" : "activate",
                                  user,
                                })
                              }
                              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                                user.status === "active"
                                  ? "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                                  : "text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-900/20"
                              }`}
                            >
                              {user.status === "active" ? "Suspend" : "Activate"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* User Detail Modal */}
      {selectedUser && (
        <Modal
          isOpen={!!selectedUser}
          onClose={() => setSelectedUser(null)}
          title="User Details"
          size="md"
        >
          <div className="space-y-5">
            {/* Avatar + Name */}
            <div className="flex items-center gap-4">
              {selectedUser.avatar_url ? (
                <img
                  src={selectedUser.avatar_url}
                  alt={selectedUser.full_name ?? ""}
                  className="h-16 w-16 rounded-full object-cover ring-2 ring-gray-100 dark:ring-gray-700"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#0F4C81] to-[#00A86B] text-xl font-bold text-white">
                  {selectedUser.full_name
                    ? selectedUser.full_name.charAt(0).toUpperCase()
                    : selectedUser.email.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  {selectedUser.full_name ?? "No name set"}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{selectedUser.email}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <UserStatusBadge status={selectedUser.status} />
                  {selectedUser.role === "admin" && (
                    <Badge variant="info">Admin</Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-4 rounded-xl bg-gray-50 p-4 dark:bg-gray-700/30">
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Phone</p>
                <p className="mt-0.5 text-sm font-semibold text-gray-900 dark:text-white">
                  {selectedUser.phone ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Role</p>
                <p className="mt-0.5 text-sm font-semibold text-gray-900 dark:text-white capitalize">
                  {selectedUser.role}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Total Trades</p>
                <p className="mt-0.5 text-sm font-semibold text-gray-900 dark:text-white">
                  {selectedUser.trade_count ?? 0}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Wallet Balance</p>
                <p className="mt-0.5 text-sm font-semibold text-gray-900 dark:text-white">
                  {formatCurrency(selectedUser.wallet_balance ?? 0)}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Member Since</p>
                <p className="mt-0.5 text-sm font-semibold text-gray-900 dark:text-white">
                  {formatDate(selectedUser.created_at)}
                </p>
              </div>
            </div>

            {/* Actions */}
            {selectedUser.role !== "admin" && (
              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4 dark:border-gray-700">
                <Button variant="outline" onClick={() => setSelectedUser(null)}>
                  Close
                </Button>
                <Button
                  variant={selectedUser.status === "active" ? "danger" : "primary"}
                  onClick={() => {
                    setConfirmModal({
                      open: true,
                      action: selectedUser.status === "active" ? "suspend" : "activate",
                      user: selectedUser,
                    });
                    setSelectedUser(null);
                  }}
                >
                  {selectedUser.status === "active" ? "Suspend User" : "Activate User"}
                </Button>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Confirm Action Modal */}
      <Modal
        isOpen={confirmModal.open}
        onClose={() => setConfirmModal({ open: false, action: null, user: null })}
        title={confirmModal.action === "suspend" ? "Suspend User" : "Activate User"}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {confirmModal.action === "suspend"
              ? `Are you sure you want to suspend ${confirmModal.user?.full_name ?? confirmModal.user?.email}? They will not be able to log in or submit trades.`
              : `Are you sure you want to reactivate ${confirmModal.user?.full_name ?? confirmModal.user?.email}? They will regain full access to the platform.`}
          </p>
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setConfirmModal({ open: false, action: null, user: null })}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button
              variant={confirmModal.action === "suspend" ? "danger" : "primary"}
              onClick={handleStatusChange}
              disabled={actionLoading}
            >
              {actionLoading ? (
                <span className="flex items-center gap-2">
                  <Spinner size="sm" />
                  {confirmModal.action === "suspend" ? "Suspending..." : "Activating..."}
                </span>
              ) : confirmModal.action === "suspend" ? (
                "Suspend"
              ) : (
                "Activate"
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
}
  