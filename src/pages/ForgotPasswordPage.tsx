
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

type PageState = "idle" | "submitting" | "sent" | "error";

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState("");
  const [pageState, setPageState] = useState<PageState>("idle");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setPageState("submitting");
    const { error: resetError } = await resetPassword(email.trim());

    if (resetError) {
      setError(resetError);
      setPageState("error");
      return;
    }

    setPageState("sent");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F4C81] via-[#0d3d6b] to-[#00A86B] flex items-center justify-center px-4 py-12">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-[#00A86B]/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
              <span className="text-[#0F4C81] font-black text-lg">N</span>
            </div>
            <div className="text-left">
              <p className="text-white font-black text-xl leading-none">De Nick E-Hub</p>
              <p className="text-white/60 text-xs mt-0.5">Gift Card Trading Platform</p>
            </div>
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {pageState === "sent" ? (
            /* ── Success State ── */
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="text-2xl font-black text-gray-900 mb-3">Check your inbox</h2>
              <p className="text-gray-500 text-sm leading-relaxed mb-2">
                We sent a password reset link to
              </p>
              <p className="text-[#0F4C81] font-semibold text-sm mb-6 break-all">{email}</p>
              <p className="text-gray-400 text-xs leading-relaxed mb-8">
                Didn&apos;t receive the email? Check your spam folder or wait a few minutes before trying again.
              </p>

              <button
                onClick={() => {
                  setPageState("idle");
                  setEmail("");
                  setError(null);
                }}
                className="w-full py-3 px-4 border-2 border-[#0F4C81] text-[#0F4C81] font-bold rounded-xl hover:bg-[#0F4C81]/5 transition-all duration-200 text-sm mb-3"
              >
                Try a different email
              </button>

              <Link
                to="/login"
                className="w-full py-3 px-4 bg-[#0F4C81] hover:bg-[#0d3d6b] text-white font-bold rounded-xl transition-all duration-200 text-sm flex items-center justify-center"
              >
                Back to Sign In
              </Link>
            </div>
          ) : (
            /* ── Form State ── */
            <>
              <div className="mb-6">
                <div className="w-12 h-12 rounded-xl bg-[#0F4C81]/10 flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-[#0F4C81]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                </div>
                <h1 className="text-2xl font-black text-gray-900">Reset your password</h1>
                <p className="text-gray-500 text-sm mt-1 leading-relaxed">
                  Enter the email address linked to your account and we&apos;ll send you a reset link.
                </p>
              </div>

              {(pageState === "error" || error) && (
                <div className="mb-5 flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
                  <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError(null);
                        if (pageState === "error") setPageState("idle");
                      }}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81] transition-colors"
                      disabled={pageState === "submitting"}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={pageState === "submitting"}
                  className="w-full py-3.5 px-4 bg-[#0F4C81] hover:bg-[#0d3d6b] text-white font-bold rounded-xl transition-all duration-200 shadow-lg shadow-[#0F4C81]/30 hover:shadow-[#0F4C81]/40 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                >
                  {pageState === "submitting" ? (
                    <>
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Sending reset link...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      Send Reset Link
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#0F4C81] transition-colors font-medium"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Back to Sign In
                </Link>
              </div>
            </>
          )}
        </div>

        <p className="text-center text-white/50 text-xs mt-6">
          &copy; {new Date().getFullYear()} De Nick E-Hub. All rights reserved.
        </p>
      </div>
    </div>
  );
}
  