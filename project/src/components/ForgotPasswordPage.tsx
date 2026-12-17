import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
} from "lucide-react";
import { useToast } from "./Toast";
import { API_BASE_URL } from "../config";

const TAGLINES = [
  "Back to your favorites in seconds.",
  "Secure password reset via your inbox.",
  "Saved addresses & order history stay safe.",
  "Fresh flavors are always waiting for you.",
];

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const navState = (location.state as {
    from?: string;
    prefillEmail?: string;
  } | null) || null;

  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState(navState?.prefillEmail || "");
  const [challengeToken, setChallengeToken] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [taglineIndex, setTaglineIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTaglineIndex((prev) => (prev + 1) % TAGLINES.length);
    }, 3000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  const sendResetCode = async (targetEmail: string) => {
    const cleanEmail = targetEmail.trim();
    if (!cleanEmail) {
      toast.warning("Please enter your email address");
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast.warning("Please enter a valid email address");
      return false;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.detail || "Unable to send reset instructions");
        return false;
      }

      setChallengeToken(data.challenge_token || "");
      setResendCooldown(30);
      setStep("reset");
      toast.success(
        "If an account exists for that email, reset instructions have been sent."
      );
      return true;
    } catch {
      toast.error("Unable to connect to server");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleRequestSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    await sendResetCode(email);
  };

  const handleResend = async () => {
    if (loading || resendCooldown > 0) return;
    await sendResetCode(email);
  };

  const handleResetSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      toast.warning("Please enter the 6-digit code sent to your email");
      return;
    }

    if (newPassword.length < 6) {
      toast.warning("New password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.warning("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challenge_token: challengeToken,
          otp: cleanOtp,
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
        state: {
          from: navState?.from,
          resetEmail: email.trim().toLowerCase(),
        },
      });
    } catch {
      toast.error("Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-stretch bg-[#FFF8F0]">
      <div className="w-full grid lg:grid-cols-[1fr_1.1fr]">
        {/* LEFT ESPRESSO HERO PANEL */}
        <div className="relative overflow-hidden bg-[#1F1410] text-[#FFF3E6] px-8 py-10 lg:py-0 flex flex-col justify-center lg:min-h-screen">
          <div className="pointer-events-none absolute -top-24 -left-16 w-72 h-72 rounded-full bg-orange-600/30 blur-3xl" />
          <div className="pointer-events-none absolute bottom-[-4rem] right-[-3rem] w-80 h-80 rounded-full bg-red-500/25 blur-3xl" />

          <div className="relative z-10 max-w-md mx-auto lg:mx-0">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="flex items-center gap-3 mb-10 text-left group"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center font-bold shadow-lg group-hover:scale-105 transition">
                S
              </div>
              <span className="text-sm tracking-wide text-orange-200/80 group-hover:text-orange-100 transition">
                Savory Haven
              </span>
            </button>

            <h1 className="font-display text-4xl sm:text-5xl leading-[1.08] mb-6">
              Forgot your
              <br />
              password?
            </h1>

            <div className="h-8 overflow-hidden">
              <p
                key={taglineIndex}
                className="text-orange-100/90 text-lg flex items-center gap-2"
              >
                <Flame size={16} className="text-orange-400 flex-shrink-0" />
                {TAGLINES[taglineIndex]}
              </p>
            </div>

            <div className="hidden lg:block mt-16 pt-8 border-t border-white/10">
              <p className="text-sm text-orange-100/60 leading-relaxed max-w-xs">
                Enter your registered email address and we'll send both a
                one-click reset link and a 6-digit verification code valid for
                15 minutes.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT FORM PANEL */}
        <div className="flex items-center justify-center px-6 py-14 sm:px-12">
          <div className="w-full max-w-sm">
            <button
              type="button"
              onClick={() =>
                navigate("/login", { state: { from: navState?.from } })
              }
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7A6A5E] hover:text-orange-600 mb-6 transition"
            >
              <ArrowLeft size={16} />
              Back to Login
            </button>

            {step === "request" ? (
              <form onSubmit={handleRequestSubmit}>
                <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mb-5">
                  <KeyRound size={24} />
                </div>

                <h2 className="font-display text-3xl text-[#2A1810] mb-2">
                  Reset password
                </h2>

                <p className="text-[#7A6A5E] mb-8 text-sm sm:text-base">
                  Enter your account email and we will send a 6-digit code and
                  reset link.
                </p>

                <div className="mb-7">
                  <label className="block text-sm font-medium text-[#5C4A3D] mb-2">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-0 top-1/2 -translate-y-1/2 text-[#8B6F52]"
                    />
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loading}
                      autoComplete="email"
                      required
                      className="w-full pl-7 pb-3 bg-transparent border-b-2 border-[#E8DDD0] outline-none text-[#2A1810] placeholder:text-[#B8A896] focus:border-orange-500 transition-colors disabled:opacity-60"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-orange-600 to-red-500 text-white py-3.5 rounded-2xl font-semibold shadow-lg shadow-orange-600/20 hover:from-orange-700 hover:to-red-600 disabled:opacity-70 disabled:cursor-not-allowed transition"
                >
                  {loading ? "Sending instructions..." : "Send Reset Code"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetSubmit}>
                <div className="mb-5 flex items-start gap-3 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
                  <CheckCircle2
                    size={18}
                    className="text-emerald-600 shrink-0 mt-0.5"
                  />
                  <div>
                    <p className="font-semibold">Check your email inbox</p>
                    <p className="text-xs text-emerald-700 mt-0.5">
                      Sent to <strong>{email}</strong>. Enter the 6-digit code
                      below or click the link in the email.
                    </p>
                  </div>
                </div>

                <h2 className="font-display text-3xl text-[#2A1810] mb-2">
                  Enter code & new password
                </h2>

                <div className="mt-6 mb-5">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-[#5C4A3D]">
                      6-Digit Reset Code
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setStep("request");
                        setOtp("");
                      }}
                      className="text-xs font-semibold text-orange-600 hover:text-orange-700"
                    >
                      Change email
                    </button>
                  </div>

                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="6-digit code"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    disabled={loading}
                    required
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#E8DDD0] bg-white outline-none text-[#2A1810] tracking-[0.35em] text-center font-bold text-lg placeholder:tracking-normal placeholder:font-normal placeholder:text-sm placeholder:text-[#B8A896] focus:border-orange-500 transition"
                  />
                </div>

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
                      disabled={loading}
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
                      {showNewPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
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
                      disabled={loading}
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
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-orange-600 to-red-500 text-white py-3.5 rounded-2xl font-semibold shadow-lg shadow-orange-600/20 hover:from-orange-700 hover:to-red-600 disabled:opacity-70 disabled:cursor-not-allowed transition"
                >
                  {loading ? "Resetting password..." : "Reset Password"}
                </button>

                <div className="mt-5 text-center">
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={loading || resendCooldown > 0}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:text-orange-700 disabled:opacity-50"
                  >
                    <RefreshCw size={14} />
                    {resendCooldown > 0
                      ? `Resend code in ${resendCooldown}s`
                      : "Resend code"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap');
        .font-display {
          font-family: 'Fraunces', serif;
          font-optical-sizing: auto;
        }
      `}</style>
    </main>
  );
}
