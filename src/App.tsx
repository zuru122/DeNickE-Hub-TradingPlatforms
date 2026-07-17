
import { lazy, Suspense } from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import { AuthContext_Provider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";

// ── Lazy-loaded pages ────────────────────────────────────────────────────────

// Public / Auth
const HomePage = lazy(() => import("./pages/HomePage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("./pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const AuthCallbackPage = lazy(() => import("./pages/AuthCallbackPage"));

// Customer
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage"));
const SubmitTradePage = lazy(() => import("./pages/SubmitTradePage"));
const TradeDetailPage = lazy(() => import("./pages/TradeDetailPage"));
const TradeHistoryPage = lazy(() => import("./pages/TradeHistoryPage"));
const WalletPage = lazy(() => import("./pages/WalletPage"));
const WithdrawalsPage = lazy(() => import("./pages/WithdrawalsPage"));

// Admin
const AdminDashboardPage = lazy(() => import("./pages/admin/AdminDashboardPage"));
const AdminTradesPage = lazy(() => import("./pages/admin/AdminTradesPage"));
const AdminGiftCardsPage = lazy(() => import("./pages/admin/AdminGiftCardsPage"));
const AdminExchangeRatesPage = lazy(() => import("./pages/admin/AdminExchangeRatesPage"));
const AdminUsersPage = lazy(() => import("./pages/admin/AdminUsersPage"));
const AdminWithdrawalsPage = lazy(() => import("./pages/admin/AdminWithdrawalsPage"));
const AdminNotificationsPage = lazy(() => import("./pages/admin/AdminNotificationsPage"));
const AdminSettingsPage = lazy(() => import("./pages/admin/AdminSettingsPage"));

// ── Fallback spinner ─────────────────────────────────────────────────────────

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-[#0F4C81] border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-gray-500 font-medium">Loading page…</p>
      </div>
    </div>
  );
}

// ── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <AuthContext_Provider>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* ── Public ── */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />

          {/* ── Customer (authenticated) ── */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/trades/submit"
            element={
              <ProtectedRoute>
                <SubmitTradePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/trades/:id"
            element={
              <ProtectedRoute>
                <TradeDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/trades"
            element={
              <ProtectedRoute>
                <TradeHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/wallet"
            element={
              <ProtectedRoute>
                <WalletPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/withdrawals"
            element={
              <ProtectedRoute>
                <WithdrawalsPage />
              </ProtectedRoute>
            }
          />

          {/* ── Admin (authenticated + admin role) ── */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin>
                <Navigate to="/admin/dashboard" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requireAdmin>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/trades"
            element={
              <ProtectedRoute requireAdmin>
                <AdminTradesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/gift-cards"
            element={
              <ProtectedRoute requireAdmin>
                <AdminGiftCardsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/exchange-rates"
            element={
              <ProtectedRoute requireAdmin>
                <AdminExchangeRatesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute requireAdmin>
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/withdrawals"
            element={
              <ProtectedRoute requireAdmin>
                <AdminWithdrawalsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/notifications"
            element={
              <ProtectedRoute requireAdmin>
                <AdminNotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <ProtectedRoute requireAdmin>
                <AdminSettingsPage />
              </ProtectedRoute>
            }
          />

          {/* ── Catch-all ── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AuthContext_Provider>
  );
}
  