import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
} from "lucide-react";
import { useToast } from "./Toast";
import { API_BASE_URL } from "../config";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const token = searchParams.get("token")?.trim() || "";

  const [verifying, setVerifying] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenEmail, setTokenEmail] = useState("");
  const [tokenError, setTokenError] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    const checkToken = async () => {
      if (!token) {
        if (active) {
          setTokenError("Reset link is missing a verification token.");
          setTokenValid(false);
          setVerifying(false);
        }
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/verify-reset-token?token=${encodeURIComponent(token)}`
        );
        const data = await response.json();

        if (!active) return;

        if (!response.ok || !data.valid) {
          setTokenError(
            data.detail || "This password reset link is invalid or has expired."
          );
          setTokenValid(false);
        } else {
          setTokenEmail(data.email || "");
          setTokenValid(true);
        }
      } catch {
        if (active) {
          setTokenError("Unable to verify reset link right now.");
          setTokenValid(false);
        }
      } finally {
        if (active) {
          setVerifying(false);
        }
      }
    };

    checkToken();
    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    if (newPassword.length < 6) {
      toast.warning("Password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.warning("Passwords do not match");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          new_password: newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.detail || "Unable to reset password");
        return;
      }

      toast.success("Password reset successful! You can now log in.");
      navigate("/login", {
        replace: true,
        state: tokenEmail ? { resetEmail: tokenEmail } : undefined,
      });
    } catch {
      toast.error("Unable to connect to server");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#FFF8F0] px-4 py-12">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&display=swap');
        .font-display {
          font-family: 'Fraunces', serif;
          font-optical-sizing: auto;
        }
      `}</style>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-orange-100 p-7 sm:p-9">
        <button
          type="button"
          onClick={() => navigate("/login")}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7A6A5E] hover:text-orange-600 mb-6 transition"
        >
          <ArrowLeft size={16} />
          Back to Login
        </button>

        {verifying ? (
          <div className="py-10 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full border-4 border-orange-200 border-t-orange-600 animate-spin" />
            <p className="text-sm font-medium text-[#5C4A3D]">
              Verifying your reset link...
            </p>
          </div>
        ) : !tokenValid ? (
          <div className="text-center py-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mb-4">
              <AlertTriangle size={28} />
            </div>
            <h1 className="font-display text-2xl text-[#2A1810] mb-2">
              Reset Link Unavailable
            </h1>
            <p className="text-sm text-[#7A6A5E] mb-6 leading-relaxed">
              {tokenError}
            </p>
            <button
              type="button"
              onClick={() => navigate("/forgot-password")}
              className="w-full bg-gradient-to-r from-orange-600 to-red-500 text-white py-3.5 rounded-2xl font-semibold shadow-lg shadow-orange-600/20 hover:from-orange-700 hover:to-red-600 transition"
            >
              Request New Reset Link
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mb-4">
              <KeyRound size={24} />
            </div>

            <h1 className="font-display text-3xl text-[#2A1810] mb-2">
              Set new password
            </h1>
            {tokenEmail && (
              <p className="text-sm text-[#7A6A5E] mb-7">
                Resetting password for{" "}
                <strong className="text-[#2A1810]">{tokenEmail}</strong>
              </p>
            )}

            <div className="mb-5">
              <label className="block text-sm font-medium text-[#5C4A3D] mb-2">
                New password
              </label>
              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-0 top-1/2 -translate-y-1/2 text-[#8B6F52]"
                />
                <input
                  type={showNewPassword ? "text" : "password"}
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={submitting}
                  autoComplete="new-password"
                  required
                  className="w-full pl-7 pr-9 pb-3 bg-transparent border-b-2 border-[#E8DDD0] outline-none text-[#2A1810] placeholder:text-[#B8A896] focus:border-orange-500 transition-colors disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((v) => !v)}
                  aria-label={
                    showNewPassword ? "Hide password" : "Show password"
                  }
                  tabIndex={-1}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-[#8B6F52] hover:text-orange-600"
                >
                  {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="mb-7">
              <label className="block text-sm font-medium text-[#5C4A3D] mb-2">
                Confirm new password
              </label>
              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-0 top-1/2 -translate-y-1/2 text-[#8B6F52]"
                />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={submitting}
                  autoComplete="new-password"
                  required
                  className="w-full pl-7 pr-9 pb-3 bg-transparent border-b-2 border-[#E8DDD0] outline-none text-[#2A1810] placeholder:text-[#B8A896] focus:border-orange-500 transition-colors disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  tabIndex={-1}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-[#8B6F52] hover:text-orange-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-r from-orange-600 to-red-500 text-white py-3.5 rounded-2xl font-semibold shadow-lg shadow-orange-600/20 hover:from-orange-700 hover:to-red-600 disabled:opacity-70 disabled:cursor-not-allowed transition"
            >
              {submitting ? "Updating password..." : "Update Password"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
