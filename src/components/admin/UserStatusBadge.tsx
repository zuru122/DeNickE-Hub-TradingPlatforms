
import type { UserStatus } from "../../types";

interface UserStatusBadgeProps {
  status: UserStatus;
  className?: string;
}

const STATUS_CONFIG: Record<UserStatus, { label: string; classes: string }> = {
  active: {
    label: "Active",
    classes: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
  },
  suspended: {
    label: "Suspended",
    classes: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  },
};

export function UserStatusBadge({ status, className = "" }: UserStatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.active;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${config.classes} ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === "active" ? "bg-emerald-500" : "bg-red-500"
        }`}
      />
      {config.label}
    </span>
  );
}
  