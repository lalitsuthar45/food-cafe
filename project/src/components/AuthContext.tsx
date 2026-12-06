import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";
import {
  getAuthToken,
  isRememberMeSession,
  setAuthSession,
  clearAuthSession,
} from "./authStorage";
import {
  getSafeRedirectPath,
  loadPendingAction,
  persistPendingAction,
  type PendingAction,
  type PendingCartItem,
} from "./authRedirect";
import LoginRequiredModal from "./LoginRequiredModal";
import { useToast } from "./Toast";

// =========================================================
// TYPES
// =========================================================

export type User = {
  id: number;
  name: string;
  email: string;
  role?: string;
};

type AuthSuccessResult = {
  targetPath: string;
  resumedItem: PendingCartItem | null;
};

type AuthContextType = {
  currentUser: User | null;
  authLoading: boolean;
  isLoggingOut: boolean;
  pendingAction: PendingAction | null;
  login: (
    user: User,
    accessToken: string,
    rememberMe?: boolean
  ) => void;
  updateCurrentUser: (user: User, accessToken?: string) => void;
  completeAuthSuccess: (
    user: User,
    accessToken: string,
    rememberMe?: boolean,
    fallbackFrom?: string | null
  ) => AuthSuccessResult;
  logout: (options?: { redirectTo?: string; showNotice?: boolean }) => void;
  clearPendingAction: () => void;
  executeGuardedAddToCart: (
    item: PendingCartItem,
    directAddFn: () => void
  ) => void;
  registerCartHandlers: (handlers: {
    addItem: (item: PendingCartItem) => void;
    clearCart: () => void;
  }) => void;
};

// =========================================================
// CONTEXT
// =========================================================

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(() =>
    loadPendingAction()
  );

  // Candidate item that triggered the Login Required modal
  const [modalOpen, setModalOpen] = useState(false);
  const [modalItem, setModalItem] = useState<PendingCartItem | null>(null);
  const [modalReturnTo, setModalReturnTo] = useState<string>("/");

  // Ref-based cart callbacks & deduplication set to prevent duplicate
  // cart additions during StrictMode re-renders or fast clicks.
  const cartHandlersRef = useRef<{
    addItem: (item: PendingCartItem) => void;
    clearCart: () => void;
  } | null>(null);
  const consumedActionIdsRef = useRef<Set<string>>(new Set());

  const registerCartHandlers = useCallback(
    (handlers: {
      addItem: (item: PendingCartItem) => void;
      clearCart: () => void;
    }) => {
      cartHandlersRef.current = handlers;
    },
    []
  );

  // =======================================================
  // VERIFY AUTHENTICATION ON APP LOAD / REFRESH
  // Checks localStorage & sessionStorage without clearing cart.
  // =======================================================

  useEffect(() => {
    let active = true;

    const verifyAuthentication = async () => {
      const token = getAuthToken();

      if (!token) {
        clearAuthSession();
        if (active) {
          setCurrentUser(null);
          setAuthLoading(false);
        }
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          clearAuthSession();
          if (active) {
            setCurrentUser(null);
            if (response.status === 401) {
              toast.warning("Your session expired. Please log in again.");
            }
          }
          return;
        }

        const data = await response.json();

        if (!data || !data.user || !data.user.email) {
          clearAuthSession();
          if (active) {
            setCurrentUser(null);
          }
          return;
        }

        const remembered = isRememberMeSession();
        setAuthSession(token, data.user, remembered);
        if (active) {
          setCurrentUser(data.user);
        }
      } catch (error) {
        console.error("Authentication verification failed:", error);
        clearAuthSession();
        if (active) {
          setCurrentUser(null);
        }
      } finally {
        if (active) {
          setAuthLoading(false);
        }
      }
    };

    verifyAuthentication();

    return () => {
      active = false;
    };
  }, [toast]);

  // =======================================================
  // LOGIN - updates state immediately without page reload
  // =======================================================

  const login = useCallback(
    (user: User, accessToken: string, rememberMe: boolean = true) => {
      setIsLoggingOut(false);
      setAuthSession(accessToken, user, rememberMe);
      setCurrentUser(user);
    },
    []
  );

  // =======================================================
  // UPDATE USER (for profile updates)
  // =======================================================

  const updateCurrentUser = useCallback(
    (user: User, accessToken?: string) => {
      const token = accessToken || getAuthToken();
      if (token) {
        setAuthSession(token, user, isRememberMeSession());
      }
      setCurrentUser(user);
    },
    []
  );

  // =======================================================
  // COMPLETE AUTHENTICATION + RESUME PENDING CART ACTION
  // Guarantees pending item is added at most once and returns
  // a validated internal redirect destination.
  // =======================================================

  const completeAuthSuccess = useCallback(
    (
      user: User,
      accessToken: string,
      rememberMe: boolean = true,
      fallbackFrom?: string | null
    ): AuthSuccessResult => {
      const storedAction = loadPendingAction() || pendingAction;
      let resumedItem: PendingCartItem | null = null;
      let targetPath = getSafeRedirectPath(fallbackFrom, "/");

      // Clear pending action immediately before mutating cart/auth state
      persistPendingAction(null);
      setPendingAction(null);
      setModalOpen(false);
      setModalItem(null);

      if (
        storedAction &&
        storedAction.type === "ADD_TO_CART" &&
        storedAction.item &&
        !consumedActionIdsRef.current.has(storedAction.actionId)
      ) {
        consumedActionIdsRef.current.add(storedAction.actionId);
        cartHandlersRef.current?.addItem(storedAction.item);
        resumedItem = storedAction.item;
        targetPath = getSafeRedirectPath(
          storedAction.returnTo,
          targetPath
        );
      }

      login(user, accessToken, rememberMe);

      return { targetPath, resumedItem };
    },
    [login, pendingAction]
  );

  // =======================================================
  // GUARDED ADD-TO-CART FOR ALL MENU / DETAIL COMPONENTS
  // =======================================================

  const executeGuardedAddToCart = useCallback(
    (item: PendingCartItem, directAddFn: () => void) => {
      if (authLoading) {
        return;
      }

      if (currentUser) {
        directAddFn();
        return;
      }

      // Guest user: never mutate cart, open Login Required modal
      const safeReturnTo = getSafeRedirectPath(
        `${location.pathname}${location.search}`,
        "/"
      );
      setModalItem(item);
      setModalReturnTo(safeReturnTo);
      setModalOpen(true);
    },
    [authLoading, currentUser, location.pathname, location.search]
  );

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    setModalItem(null);
  }, []);

  const clearPendingAction = useCallback(() => {
    persistPendingAction(null);
    setPendingAction(null);
  }, []);

  const handleModalNavigate = useCallback(
    (authRoute: "/login" | "/register") => {
      if (modalItem) {
        const action: PendingAction = {
          actionId:
            typeof crypto !== "undefined" && crypto.randomUUID
              ? crypto.randomUUID()
              : `${Date.now()}-${Math.random()}`,
          type: "ADD_TO_CART",
          item: {
            id: modalItem.id,
            name: modalItem.name,
            price: modalItem.price,
            image: modalItem.image,
            quantity: 1,
          },
          returnTo: modalReturnTo,
          createdAt: Date.now(),
        };
        persistPendingAction(action);
        setPendingAction(action);
      }

      setModalOpen(false);
      navigate(authRoute, {
        state: { from: modalReturnTo },
      });
    },
    [modalItem, modalReturnTo, navigate]
  );

  // Clear isLoggingOut flag once navigation leaves protected routes
  useEffect(() => {
    if (isLoggingOut && location.pathname === "/") {
      setIsLoggingOut(false);
    }
  }, [isLoggingOut, location.pathname]);

  // =======================================================
  // LOGOUT
  // =======================================================

  const logout = useCallback(
    (options?: { redirectTo?: string; showNotice?: boolean }) => {
      const destination = getSafeRedirectPath(options?.redirectTo, "/");
      if (destination === "/") {
        setIsLoggingOut(true);
      }

      clearAuthSession();
      persistPendingAction(null);
      setPendingAction(null);
      setModalOpen(false);
      setModalItem(null);
      cartHandlersRef.current?.clearCart();
      setCurrentUser(null);

      if (options?.showNotice !== false) {
        toast.success("Logged out successfully");
      }

      navigate(destination, { replace: true });
    },
    [navigate, toast]
  );

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authLoading,
        isLoggingOut,
        pendingAction,
        login,
        updateCurrentUser,
        completeAuthSuccess,
        logout,
        clearPendingAction,
        executeGuardedAddToCart,
        registerCartHandlers,
      }}
    >
      {children}

      <LoginRequiredModal
        isOpen={modalOpen}
        item={modalItem}
        onLogin={() => handleModalNavigate("/login")}
        onRegister={() => handleModalNavigate("/register")}
        onClose={handleCloseModal}
      />
    </AuthContext.Provider>
  );
}

// =========================================================
// HOOK
// =========================================================

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
