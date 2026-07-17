
import { useState, useRef } from "react";
import DashboardLayout from "../components/layout/DashboardLayout";
import { useAuth } from "../hooks/useAuth";
import { useProfile } from "../hooks/useProfile";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Spinner from "../components/ui/Spinner";

interface ProfileForm {
  full_name: string;
  phone: string;
}

interface PasswordForm {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

export default function ProfilePage() {
  const { profile, updatePassword } = useAuth();
  const { updating, error: profileError, updateProfile, uploadAvatar } = useProfile();

  const [profileForm, setProfileForm] = useState<ProfileForm>({
    full_name: profile?.full_name ?? "",
    phone: profile?.phone ?? "",
  });

  const [passwordForm, setPasswordForm] = useState<PasswordForm>({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileFormError, setProfileFormError] = useState<string | null>(null);

  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordUpdating, setPasswordUpdating] = useState(false);

  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess(false);
    setProfileFormError(null);

    if (!profileForm.full_name.trim()) {
      setProfileFormError("Full name is required.");
      return;
    }

    const { error } = await updateProfile({
      full_name: profileForm.full_name.trim(),
      phone: profileForm.phone.trim() || undefined,
    });

    if (error) {
      setProfileFormError(error);
    } else {
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordSuccess(false);
    setPasswordError(null);

    if (!passwordForm.new_password) {
      setPasswordError("New password is required.");
      return;
    }
    if (passwordForm.new_password.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setPasswordError("Passwords do not match.");
      return;
    }

    setPasswordUpdating(true);
    const { error } = await updatePassword(passwordForm.new_password);
    setPasswordUpdating(false);

    if (error) {
      setPasswordError(error);
    } else {
      setPasswordSuccess(true);
      setPasswordForm({ current_password: "", new_password: "", confirm_password: "" });
      setTimeout(() => setPasswordSuccess(false), 3000);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAvatarError(null);
    setAvatarUploading(true);
    const { error } = await uploadAvatar(file);
    setAvatarUploading(false);

    if (error) {
      setAvatarError(error);
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const initials = profile?.full_name
    ? profile.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : profile?.email?.[0]?.toUpperCase() ?? "U";

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profile Settings</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage your personal information and account security.
          </p>
        </div>

        {/* Avatar Section */}
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
          <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">
            Profile Picture
          </h2>
          <div className="flex items-center gap-5">
            <div className="relative">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt="Avatar"
                  className="h-20 w-20 rounded-full object-cover ring-4 ring-gray-100 dark:ring-gray-700"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#0F4C81] to-[#00A86B] text-2xl font-bold text-white ring-4 ring-gray-100 dark:ring-gray-700">
                  {initials}
                </div>
              )}
              {avatarUploading && (
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40">
                  <Spinner size="sm" className="text-white" />
                </div>
              )}
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleAvatarChange}
                id="avatar-upload"
              />
              <label htmlFor="avatar-upload">
                <Button
                  variant="outline"
                  size="sm"
                  as="span"
                  className="cursor-pointer"
                  disabled={avatarUploading}
                >
                  {avatarUploading ? "Uploading…" : "Change Photo"}
                </Button>
              </label>
              <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                JPEG, PNG, or WebP · Max 5 MB
              </p>
              {avatarError && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{avatarError}</p>
              )}
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
          <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">
            Personal Information
          </h2>
          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                type="text"
                value={profileForm.full_name}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, full_name: e.target.value }))
                }
                placeholder="Your full name"
                required
              />
              <Input
                label="Phone Number"
                type="tel"
                value={profileForm.phone}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, phone: e.target.value }))
                }
                placeholder="+1 (555) 000-0000"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Email Address
              </label>
              <input
                type="email"
                value={profile?.email ?? ""}
                disabled
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-400"
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Email cannot be changed here. Contact support if needed.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Account Role
              </label>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold capitalize text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                  {profile?.role ?? "customer"}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Role is assigned by administrators.
                </span>
              </div>
            </div>

            {profileFormError && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
                {profileFormError}
              </div>
            )}
            {profileError && !profileFormError && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
                {profileError}
              </div>
            )}
            {profileSuccess && (
              <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-900/20 dark:text-green-400">
                ✅ Profile updated successfully!
              </div>
            )}

            <div className="flex justify-end">
              <Button type="submit" variant="primary" disabled={updating}>
                {updating ? (
                  <span className="flex items-center gap-2">
                    <Spinner size="xs" /> Saving…
                  </span>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </form>
        </div>

        {/* Change Password */}
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
          <h2 className="mb-1 text-base font-semibold text-gray-900 dark:text-white">
            Change Password
          </h2>
          <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
            Leave blank if you don&apos;t want to change your password.
          </p>
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <Input
              label="New Password"
              type="password"
              value={passwordForm.new_password}
              onChange={(e) =>
                setPasswordForm((prev) => ({ ...prev, new_password: e.target.value }))
              }
              placeholder="At least 8 characters"
              autoComplete="new-password"
            />
            <Input
              label="Confirm New Password"
              type="password"
              value={passwordForm.confirm_password}
              onChange={(e) =>
                setPasswordForm((prev) => ({ ...prev, confirm_password: e.target.value }))
              }
              placeholder="Repeat new password"
              autoComplete="new-password"
            />

            {passwordError && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
                {passwordError}
              </div>
            )}
            {passwordSuccess && (
              <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-900/20 dark:text-green-400">
                ✅ Password updated successfully!
              </div>
            )}

            <div className="flex justify-end">
              <Button type="submit" variant="primary" disabled={passwordUpdating}>
                {passwordUpdating ? (
                  <span className="flex items-center gap-2">
                    <Spinner size="xs" /> Updating…
                  </span>
                ) : (
                  "Update Password"
                )}
              </Button>
            </div>
          </form>
        </div>

        {/* Account Info */}
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
          <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">
            Account Information
          </h2>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
              <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">Member Since</dt>
              <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                {profile?.created_at
                  ? new Date(profile.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })
                  : "—"}
              </dd>
            </div>
            <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
              <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">Account Status</dt>
              <dd className="mt-1">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    profile?.status === "active"
                      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                  }`}
                >
                  {profile?.status === "active" ? "✓ Active" : "⊘ Suspended"}
                </span>
              </dd>
            </div>
            <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
              <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">Last Updated</dt>
              <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                {profile?.updated_at
                  ? new Date(profile.updated_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })
                  : "—"}
              </dd>
            </div>
            <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
              <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">User ID</dt>
              <dd className="mt-1 truncate font-mono text-xs text-gray-600 dark:text-gray-400">
                {profile?.id ?? "—"}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </DashboardLayout>
  );
}
  