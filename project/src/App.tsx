import { Suspense, lazy, useCallback, useEffect, useState } from "react";

import {
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import WhyChooseUs from "./components/WhyChooseUs";
import MenuSection from "./components/MenuSection";
import About from "./components/About";
import Gallery from "./components/Gallery";
import Contact from "./components/Contact";
import ReserveBanner from "./components/ReserveBanner";
import Footer from "./components/Footer";
import Loginpage from "./components/Loginpage";
import Registerpage from "./components/Registerpage";

import { AuthProvider, useAuth } from "./components/AuthContext";
import {
  getSafeRedirectPath,
  type PendingCartItem,
} from "./components/authRedirect";
import CookieConsent from "./components/CookieConsent";
import { trackPageView } from "./components/analytics";

import type { CartItem } from "./components/FullMenu";

// =========================================================
// LAZY COMPONENTS
// =========================================================

const FullMenu = lazy(() => import("./components/FullMenu"));
const CartPage = lazy(() => import("./components/CartPage"));
const Profile = lazy(() => import("./components/Profile"));
const Reservation = lazy(() => import("./components/Reservation"));
const MyOrders = lazy(() => import("./components/MyOrders"));

const AdminDashboard = lazy(
  () => import("./components/AdminDashboard")
);

const AdminOrders = lazy(
  () => import("./components/AdminOrders")
);

const AdminReservations = lazy(
  () => import("./components/AdminReservations")
);

const Favourites = lazy(
  () => import("./components/Favourites")
);

const FoodDetail = lazy(
  () => import("./components/FoodDetail")
);

const ForgotPasswordPage = lazy(
  () => import("./components/ForgotPasswordPage")
);

const ResetPasswordPage = lazy(
  () => import("./components/ResetPasswordPage")
);

// =========================================================
// TYPES
// =========================================================

type HomePageProps = {
  cartItems: CartItem[];
  setCartItems: React.Dispatch<React.SetStateAction<CartItem[]>>;
  isMenuOpen: boolean;
  initialSection?: "about" | "gallery" | "contact";
};

// =========================================================
// PAGE LOADER
// =========================================================

function PageLoader() {
  return (
    <div className="min-h-screen pt-24 px-4 bg-[#FFF8F0] dark:bg-slate-950">
      <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
        <div className="h-10 w-56 rounded-xl bg-orange-200 dark:bg-slate-800" />
        <div className="grid md:grid-cols-3 gap-6">
          <div className="h-56 rounded-3xl bg-orange-100 dark:bg-slate-800" />
          <div className="h-56 rounded-3xl bg-orange-100 dark:bg-slate-800" />
          <div className="h-56 rounded-3xl bg-orange-100 dark:bg-slate-800" />
        </div>
      </div>
    </div>
  );
}

// =========================================================
// SCROLL & ANALYTICS
// =========================================================

function ScrollToTop() {
  const location = useLocation();

  useEffect(() => {
    if (
      location.pathname !== "/about" &&
      location.pathname !== "/gallery" &&
      location.pathname !== "/contact"
    ) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    trackPageView(location.pathname);
  }, [location.pathname]);

  return null;
}

// =========================================================
// HOME PAGE (Public — accessible to guests and users)
// =========================================================

function HomePage({
  cartItems,
  setCartItems,
  isMenuOpen,
  initialSection,
}: HomePageProps) {
  useEffect(() => {
    if (!initialSection) return;
    const timer = window.setTimeout(() => {
      document
        .getElementById(initialSection)
        ?.scrollIntoView({ behavior: "smooth" });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [initialSection]);

  return (
    <main
      className={`page-transition pt-16 transition-transform duration-300 ${
        isMenuOpen ? "translate-x-64" : "translate-x-0"
      }`}
    >
      <Hero />
      <WhyChooseUs />
      <MenuSection cartItems={cartItems} setCartItems={setCartItems} />
      <About />
      <Gallery />
      <Contact />
      <ReserveBanner />
      <Footer />
    </main>
  );
}

// =========================================================
// GUEST-ONLY ROUTE (/login and /register)
// Authenticated users are redirected cleanly to intended path.
// =========================================================

function GuestOnlyRoute({ children }: { children: React.ReactNode }) {
  const { currentUser, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return <PageLoader />;
  }

  if (currentUser) {
    const rawFrom = (location.state as { from?: string } | null)?.from;
    const safeTarget = getSafeRedirectPath(rawFrom, "/");
    return <Navigate to={safeTarget} replace />;
  }

  return <>{children}</>;
}

// =========================================================
// PROTECTED ROUTE (Authenticated Users)
// =========================================================

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { currentUser, authLoading, isLoggingOut } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return <PageLoader />;
  }

  if (!currentUser) {
    if (isLoggingOut) {
      return <Navigate to="/" replace />;
    }

    const intendedPath = getSafeRedirectPath(
      `${location.pathname}${location.search}`,
      "/"
    );
    return (
      <Navigate to="/login" state={{ from: intendedPath }} replace />
    );
  }

  return <>{children}</>;
}

// =========================================================
// ADMIN ROUTE
// =========================================================

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { currentUser, authLoading, isLoggingOut } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return <PageLoader />;
  }

  if (!currentUser) {
    if (isLoggingOut) {
      return <Navigate to="/" replace />;
    }

    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  if (currentUser.role?.toLowerCase() !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

// =========================================================
// APP ROUTES
// =========================================================

function AppRoutes() {
  const { registerCartHandlers } = useAuth();

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem("cartItems");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
  }, [cartItems]);

  const addItemToCart = useCallback((item: PendingCartItem) => {
    const qtyToAdd = item.quantity && item.quantity > 0 ? item.quantity : 1;
    setCartItems((prevCartItems) => {
      const existing = prevCartItems.find(
        (cartItem) => cartItem.id === item.id
      );

      let updated: CartItem[];
      if (existing) {
        updated = prevCartItems.map((cartItem) =>
          cartItem.id === item.id
            ? {
                ...cartItem,
                quantity: cartItem.quantity + qtyToAdd,
                image: item.image || cartItem.image,
              }
            : cartItem
        );
      } else {
        updated = [
          ...prevCartItems,
          {
            id: item.id,
            name: item.name,
            price: item.price,
            image: item.image,
            quantity: qtyToAdd,
          },
        ];
      }

      localStorage.setItem("cartItems", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    localStorage.removeItem("cartItems");
  }, []);

  useEffect(() => {
    registerCartHandlers({
      addItem: addItemToCart,
      clearCart,
    });
  }, [registerCartHandlers, addItemToCart, clearCart]);

  const [isMenuOpen] = useState(false);

  return (
    <>
      <ScrollToTop />

      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* PUBLIC HOME PAGE */}
          <Route
            path="/"
            element={
              <>
                <Navbar cartItems={cartItems} />
                <HomePage
                  cartItems={cartItems}
                  setCartItems={setCartItems}
                  isMenuOpen={isMenuOpen}
                />
              </>
            }
          />

          <Route
            path="/home"
            element={
              <>
                <Navbar cartItems={cartItems} />
                <HomePage
                  cartItems={cartItems}
                  setCartItems={setCartItems}
                  isMenuOpen={isMenuOpen}
                />
              </>
            }
          />

          {/* PUBLIC SECTION ROUTES */}
          <Route
            path="/about"
            element={
              <>
                <Navbar cartItems={cartItems} />
                <HomePage
                  cartItems={cartItems}
                  setCartItems={setCartItems}
                  isMenuOpen={isMenuOpen}
                  initialSection="about"
                />
              </>
            }
          />

          <Route
            path="/gallery"
            element={
              <>
                <Navbar cartItems={cartItems} />
                <HomePage
                  cartItems={cartItems}
                  setCartItems={setCartItems}
                  isMenuOpen={isMenuOpen}
                  initialSection="gallery"
                />
              </>
            }
          />

          <Route
            path="/contact"
            element={
              <>
                <Navbar cartItems={cartItems} />
                <HomePage
                  cartItems={cartItems}
                  setCartItems={setCartItems}
                  isMenuOpen={isMenuOpen}
                  initialSection="contact"
                />
              </>
            }
          />

          {/* PUBLIC MENU & FOOD DETAIL */}
          <Route
            path="/menu"
            element={
              <>
                <Navbar cartItems={cartItems} />
                <FullMenu
                  cartItems={cartItems}
                  setCartItems={setCartItems}
                />
              </>
            }
          />

          <Route
            path="/fullmenu"
            element={
              <>
                <Navbar cartItems={cartItems} />
                <FullMenu
                  cartItems={cartItems}
                  setCartItems={setCartItems}
                />
              </>
            }
          />

          <Route
            path="/food/:foodKey"
            element={
              <>
                <Navbar cartItems={cartItems} />
                <FoodDetail
                  cartItems={cartItems}
                  setCartItems={setCartItems}
                />
              </>
            }
          />

          {/* GUEST AUTH PAGES */}
          <Route
            path="/login"
            element={
              <GuestOnlyRoute>
                <Loginpage />
              </GuestOnlyRoute>
            }
          />

          <Route
            path="/register"
            element={
              <GuestOnlyRoute>
                <Registerpage />
              </GuestOnlyRoute>
            }
          />

          <Route
            path="/forgot-password"
            element={
              <GuestOnlyRoute>
                <ForgotPasswordPage />
              </GuestOnlyRoute>
            }
          />

          <Route
            path="/reset-password"
            element={<ResetPasswordPage />}
          />

          {/* PROTECTED USER ROUTES */}
          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <>
                  <Navbar cartItems={cartItems} />
                  <CartPage
                    cartItems={cartItems}
                    setCartItems={setCartItems}
                  />
                </>
              </ProtectedRoute>
            }
          />

          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <>
                  <Navbar cartItems={cartItems} />
                  <CartPage
                    cartItems={cartItems}
                    setCartItems={setCartItems}
                  />
                </>
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <>
                  <Navbar cartItems={cartItems} />
                  <Profile />
                </>
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-orders"
            element={
              <ProtectedRoute>
                <>
                  <Navbar cartItems={cartItems} />
                  <MyOrders />
                </>
              </ProtectedRoute>
            }
          />

          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <>
                  <Navbar cartItems={cartItems} />
                  <MyOrders />
                </>
              </ProtectedRoute>
            }
          />

          <Route
            path="/reservation"
            element={
              <ProtectedRoute>
                <>
                  <Navbar cartItems={cartItems} />
                  <Reservation />
                </>
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-reservations"
            element={
              <ProtectedRoute>
                <>
                  <Navbar cartItems={cartItems} />
                  <Reservation />
                </>
              </ProtectedRoute>
            }
          />

          <Route
            path="/favourites"
            element={
              <ProtectedRoute>
                <>
                  <Navbar cartItems={cartItems} />
                  <Favourites
                    cartItems={cartItems}
                    setCartItems={setCartItems}
                  />
                </>
              </ProtectedRoute>
            }
          />

          {/* ADMIN ROUTES */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <>
                  <Navbar cartItems={cartItems} />
                  <AdminDashboard />
                </>
              </AdminRoute>
            }
          />

          <Route
            path="/admin/orders"
            element={
              <AdminRoute>
                <>
                  <Navbar cartItems={cartItems} />
                  <AdminOrders />
                </>
              </AdminRoute>
            }
          />

          <Route
            path="/admin/reservations"
            element={
              <AdminRoute>
                <>
                  <Navbar cartItems={cartItems} />
                  <AdminReservations />
                </>
              </AdminRoute>
            }
          />

          {/* UNKNOWN URL */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>

      <CookieConsent />
    </>
  );
}

// =========================================================
// APP (wraps everything with AuthProvider)
// =========================================================

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
