
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("Verifying your session…");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function handleCallback() {
      // Supabase automatically parses the hash/query params and sets the session
      const { data, error: sessionError } = await supabase.auth.getSession();

      if (cancelled) return;

      if (sessionError) {
        setError(sessionError.message);
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const type = params.get("type");

      if (type === "recovery") {
        // Password reset flow – send to the reset-password page
        setMessage("Redirecting to reset password…");
        navigate("/reset-password", { replace: true });
        return;
      }

      if (data.session) {
        // Confirmed sign-up or magic-link – go to dashboard
        setMessage("Email confirmed! Redirecting to your dashboard…");
        navigate("/dashboard", { replace: true });
        return;
      }

      // No session yet – try exchanging the code (PKCE flow)
      const code = params.get("code");
      if (code) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (cancelled) return;
        if (exchangeError) {
          setError(exchangeError.message);
          return;
        }
        navigate("/dashboard", { replace: true });
        return;
      }

      // Fallback
      navigate("/login", { replace: true });
    }

    handleCallback();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md w-full text-center">
        {/* Logo mark */}
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#0F4C81]">
          <svg
            className="h-8 w-8 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>

        {error ? (
          <>
            <h1 className="text-xl font-bold text-red-600 mb-2">Verification Failed</h1>
            <p className="text-gray-500 text-sm mb-6">{error}</p>
            <a
              href="/login"
              className="inline-block rounded-lg bg-[#0F4C81] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0a3a6b] transition-colors"
            >
              Back to Login
            </a>
          </>
        ) : (
          <>
            <h1 className="text-xl font-bold text-gray-800 mb-2">Please Wait</h1>
            <p className="text-gray-500 text-sm mb-6">{message}</p>
            {/* Spinner */}
            <div className="flex justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#0F4C81] border-t-transparent" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
  