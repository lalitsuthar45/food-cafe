// =========================================================
// SAFE REDIRECT & PENDING ACTION HELPERS
// Ensures all post-login/register redirects stay inside the app
// and pending Add-to-Cart actions execute at most once.
// =========================================================

export const PENDING_ACTION_KEY = "savory_pending_action";

export type PendingCartItem = {
  id: number;
  name: string;
  price: number;
  image?: string;
  quantity?: number;
};

export type PendingAction = {
  actionId: string;
  type: "ADD_TO_CART";
  item: PendingCartItem;
  returnTo: string;
  createdAt: number;
};

/**
 * Validates that a redirect target is a safe internal application route.
 * Never allows external URLs, protocol-relative URLs, or auth loops.
 */
export function getSafeRedirectPath(
  raw?: string | null,
  fallback: string = "/"
): string {
  if (!raw || typeof raw !== "string") return fallback;

  const trimmed = raw.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return fallback;
  if (/[\r\n\0]/.test(trimmed)) return fallback;

  const pathOnly = trimmed.split("?")[0].split("#")[0];
  if (pathOnly.includes(":")) return fallback;
  if (
    pathOnly === "/login" ||
    pathOnly === "/register" ||
    pathOnly === "/forgot-password" ||
    pathOnly === "/reset-password"
  ) {
    return fallback;
  }

  return trimmed;
}

export function loadPendingAction(): PendingAction | null {
  try {
    const raw = sessionStorage.getItem(PENDING_ACTION_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as PendingAction;
    if (
      !parsed ||
      parsed.type !== "ADD_TO_CART" ||
      !parsed.actionId ||
      !parsed.item ||
      typeof parsed.item.id !== "number"
    ) {
      sessionStorage.removeItem(PENDING_ACTION_KEY);
      return null;
    }

    // Expire stale pending actions after 30 minutes
    if (Date.now() - (parsed.createdAt || 0) > 30 * 60 * 1000) {
      sessionStorage.removeItem(PENDING_ACTION_KEY);
      return null;
    }

    return parsed;
  } catch {
    sessionStorage.removeItem(PENDING_ACTION_KEY);
    return null;
  }
}

export function persistPendingAction(action: PendingAction | null): void {
  try {
    if (!action) {
      sessionStorage.removeItem(PENDING_ACTION_KEY);
    } else {
      sessionStorage.setItem(PENDING_ACTION_KEY, JSON.stringify(action));
    }
  } catch {
    // Ignore storage quota errors cleanly
  }
}
