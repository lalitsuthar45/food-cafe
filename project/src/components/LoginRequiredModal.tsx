import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Lock, LogIn, UserPlus, X, ShoppingBag } from "lucide-react";
import type { PendingCartItem } from "./authRedirect";

type LoginRequiredModalProps = {
  isOpen: boolean;
  item: PendingCartItem | null;
  onLogin: () => void;
  onRegister: () => void;
  onClose: () => void;
};

export default function LoginRequiredModal({
  isOpen,
  item,
  onLogin,
  onRegister,
  onClose,
}: LoginRequiredModalProps) {
  const [navigatingTarget, setNavigatingTarget] = useState<
    "login" | "register" | null
  >(null);

  useEffect(() => {
    if (!isOpen) {
      setNavigatingTarget(null);
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLoginClick = () => {
    if (navigatingTarget) return;
    setNavigatingTarget("login");
    onLogin();
  };

  const handleRegisterClick = () => {
    if (navigatingTarget) return;
    setNavigatingTarget("register");
    onRegister();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#1F1410]/65 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-required-title"
      aria-describedby="login-required-description"
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&display=swap');
        .lrm-font-display { font-family: 'Fraunces', serif; font-optical-sizing: auto; }
        @keyframes lrmPopIn {
          from { opacity: 0; transform: scale(0.95) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .lrm-card-anim { animation: lrmPopIn 0.24s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>

      <div
        onClick={(e) => e.stopPropagation()}
        className="lrm-card-anim relative w-full max-w-md rounded-3xl bg-[#FFF8F0] border border-orange-100 shadow-2xl overflow-hidden"
      >
        {/* Top Warm Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-orange-600 via-red-500 to-amber-500" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 hover:bg-orange-100 text-[#5C4A3D] hover:text-[#2A1810] flex items-center justify-center shadow-sm border border-orange-100 transition"
        >
          <X size={18} />
        </button>

        <div className="p-6 sm:p-8 text-center">
          {/* Icon Badge */}
          <div className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/25">
            <Lock size={28} />
          </div>

          {/* Heading */}
          <h2
            id="login-required-title"
            className="lrm-font-display text-2xl sm:text-3xl text-[#2A1810] mb-2"
          >
            Login Required
          </h2>

          {/* Message */}
          <p
            id="login-required-description"
            className="text-sm sm:text-base text-[#5C4A3D] leading-relaxed mb-5"
          >
            Please login or create an account to add items to your cart and
            continue your order.
          </p>

          {/* Selected Dish Preview */}
          {item && (
            <div className="mb-6 flex items-center gap-3 p-3 rounded-2xl bg-white border border-orange-100 shadow-sm text-left">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 rounded-xl object-cover shrink-0 border border-orange-100"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                  <ShoppingBag size={20} />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                  Selected Item
                </p>
                <p className="font-bold text-[#2A1810] truncate">{item.name}</p>
              </div>

              <span className="font-extrabold text-orange-600 shrink-0">
                ₹{item.price}
              </span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleLoginClick}
              disabled={navigatingTarget !== null}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-orange-600 to-red-500 text-white font-bold shadow-lg shadow-orange-600/25 hover:from-orange-700 hover:to-red-600 hover:-translate-y-0.5 disabled:opacity-70 transition-all"
            >
              <LogIn size={18} />
              {navigatingTarget === "login"
                ? "Opening Login..."
                : "Login to Continue"}
            </button>

            <button
              type="button"
              onClick={handleRegisterClick}
              disabled={navigatingTarget !== null}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-white text-[#2A1810] font-bold border-2 border-orange-200 hover:bg-orange-50 hover:border-orange-300 disabled:opacity-70 transition-all"
            >
              <UserPlus size={18} className="text-orange-600" />
              {navigatingTarget === "register"
                ? "Opening Register..."
                : "Create Account"}
            </button>
          </div>

          {/* Text Link */}
          <button
            type="button"
            onClick={onClose}
            className="mt-5 inline-block text-sm font-semibold text-[#7A6A5E] hover:text-orange-600 underline underline-offset-4 transition"
          >
            Continue Browsing
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
