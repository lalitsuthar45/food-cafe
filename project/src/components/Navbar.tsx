import { useEffect, useRef, useState } from "react";
import {
  Menu,
  X,
  ShoppingCart,
  User,
  LogOut,
  Home,
  Utensils,
  Image,
  Phone,
  Info,
  ChevronDown,
  Heart,
  ShoppingBag,
  CalendarCheck,
  ShieldCheck,
  LogIn,
  UserPlus,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import type { CartItem } from "./FullMenu";
import { useAuth } from "./AuthContext";
import { getSafeRedirectPath } from "./authRedirect";

interface NavbarProps {
  cartItems: CartItem[];
}

export default function Navbar({ cartItems }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [hasNewCartItem, setHasNewCartItem] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, authLoading, logout, clearPendingAction } = useAuth();

  const totalCartQuantity = currentUser
    ? cartItems.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const prevCartQuantityRef = useRef(totalCartQuantity);

  useEffect(() => {
    if (currentUser && totalCartQuantity > prevCartQuantityRef.current) {
      setHasNewCartItem(true);
    }
    if (!currentUser) {
      setHasNewCartItem(false);
    }
    prevCartQuantityRef.current = totalCartQuantity;
  }, [totalCartQuantity, currentUser]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close profile dropdown on outside click or Escape
  useEffect(() => {
    if (!profileOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProfileOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [profileOpen]);

  const isHomeRoute =
    location.pathname === "/" ||
    location.pathname === "/home" ||
    location.pathname === "/about" ||
    location.pathname === "/gallery" ||
    location.pathname === "/contact";

  const scrollToSection = (id: string, routePath: string) => {
    setProfileOpen(false);
    setIsMenuOpen(false);

    if (id === "menu") {
      navigate("/menu");
      return;
    }

    if (id === "home") {
      if (location.pathname !== "/") {
        navigate("/");
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    if (isHomeRoute) {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate(routePath);
    }
  };

  const handleAuthNav = (authRoute: "/login" | "/register") => {
    setProfileOpen(false);
    setIsMenuOpen(false);
    clearPendingAction();
    const safeFrom = getSafeRedirectPath(
      `${location.pathname}${location.search}`,
      "/"
    );
    navigate(authRoute, { state: { from: safeFrom } });
  };

  const handleLogout = () => {
    setProfileOpen(false);
    setIsMenuOpen(false);
    logout({ redirectTo: "/" });
  };

  const goTo = (path: string) => {
    if (path === "/cart") setHasNewCartItem(false);
    setProfileOpen(false);
    setIsMenuOpen(false);
    navigate(path);
  };

  const navItems = [
    { name: "Home", id: "home", path: "/", icon: <Home size={17} /> },
    { name: "Menu", id: "menu", path: "/menu", icon: <Utensils size={17} /> },
    { name: "About", id: "about", path: "/about", icon: <Info size={17} /> },
    { name: "Gallery", id: "gallery", path: "/gallery", icon: <Image size={17} /> },
    { name: "Contact", id: "contact", path: "/contact", icon: <Phone size={17} /> },
  ];

  const isAdmin = currentUser?.role?.toLowerCase() === "admin";

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/90 backdrop-blur-xl shadow-lg border-b border-orange-100"
            : "bg-white/95 shadow-sm"
        }`}
      >
        <div
          className={`max-w-7xl mx-auto px-4 flex justify-between items-center gap-3 transition-all duration-300 ${
            scrolled ? "py-2.5" : "py-3.5"
          }`}
        >
          {/* BRAND */}
          <button
            type="button"
            onClick={() => scrollToSection("home", "/")}
            className="group flex items-center gap-2 shrink-0"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white font-bold shadow-lg group-hover:scale-105 transition">
              S
            </div>

            <div className="leading-tight text-left">
              <span className="block text-xl md:text-2xl font-extrabold bg-gradient-to-r from-orange-600 to-red-500 bg-clip-text text-transparent">
                Savory Haven
              </span>
              <p className="hidden sm:block text-xs text-gray-500">
                Fresh • Fast • Delicious
              </p>
            </div>
          </button>

          {/* CENTER PUBLIC LINKS */}
          <ul className="hidden lg:flex items-center gap-1 font-medium text-sm">
            {navItems.map((item) => {
              const isActive =
                (item.path === "/" && location.pathname === "/") ||
                (item.path !== "/" && location.pathname === item.path);

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(item.id, item.path)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full transition ${
                      isActive
                        ? "bg-orange-100 text-orange-700 font-semibold"
                        : "text-gray-700 hover:text-orange-600 hover:bg-orange-50"
                    }`}
                  >
                    {item.icon}
                    {item.name}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* RIGHT DESKTOP / TABLET ACTIONS */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            {authLoading ? (
              <div
                aria-label="Verifying session"
                className="flex items-center gap-2"
              >
                <div className="h-9 w-24 rounded-full bg-orange-100/80 animate-pulse" />
                <div className="h-9 w-28 rounded-full bg-orange-100/80 animate-pulse" />
              </div>
            ) : !currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => handleAuthNav("/login")}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-orange-200 text-orange-700 font-semibold text-sm hover:bg-orange-50 transition"
                >
                  <LogIn size={16} />
                  Login
                </button>

                <button
                  type="button"
                  onClick={() => handleAuthNav("/register")}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-orange-600 to-red-500 text-white font-semibold text-sm shadow-md shadow-orange-500/20 hover:from-orange-700 hover:to-red-600 transition"
                >
                  <UserPlus size={16} />
                  Register
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => goTo("/my-orders")}
                  className={`hidden xl:flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-semibold transition ${
                    location.pathname === "/my-orders" ||
                    location.pathname === "/orders"
                      ? "bg-orange-100 text-orange-700"
                      : "text-gray-700 hover:bg-orange-50 hover:text-orange-600"
                  }`}
                >
                  <ShoppingBag size={16} />
                  My Orders
                </button>

                <button
                  type="button"
                  onClick={() => goTo("/my-reservations")}
                  className={`hidden xl:flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-semibold transition ${
                    location.pathname === "/my-reservations" ||
                    location.pathname === "/reservation"
                      ? "bg-orange-100 text-orange-700"
                      : "text-gray-700 hover:bg-orange-50 hover:text-orange-600"
                  }`}
                >
                  <CalendarCheck size={16} />
                  Reservations
                </button>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => goTo("/admin")}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-semibold transition ${
                      location.pathname.startsWith("/admin")
                        ? "bg-[#1F1410] text-orange-300 shadow"
                        : "bg-amber-100 text-[#2A1810] hover:bg-amber-200"
                    }`}
                  >
                    <ShieldCheck size={16} className="text-orange-600" />
                    <span className="hidden lg:inline">Admin Dashboard</span>
                    <span className="lg:hidden">Admin</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => goTo("/cart")}
                  className="relative flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-orange-50 text-orange-700 font-semibold text-sm hover:bg-orange-100 transition"
                >
                  <ShoppingCart size={18} />
                  Cart
                  {totalCartQuantity > 0 && (
                    <span className="ml-0.5 min-w-[22px] h-[22px] px-1.5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
                      {totalCartQuantity}
                    </span>
                  )}
                </button>

                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setProfileOpen((v) => !v)}
                    aria-expanded={profileOpen}
                    aria-haspopup="menu"
                    className="flex items-center gap-2 bg-gradient-to-r from-orange-100 to-red-100 text-orange-800 pl-2 pr-3 py-1.5 rounded-full font-semibold text-sm hover:shadow-md transition"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-red-500 text-white flex items-center justify-center font-bold text-sm">
                      {currentUser.name?.charAt(0)?.toUpperCase() || (
                        <User size={16} />
                      )}
                    </div>

                    <span className="max-w-24 truncate">
                      {currentUser.name || "Account"}
                    </span>

                    <ChevronDown
                      size={15}
                      className={`transition-transform ${
                        profileOpen ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </button>

                  {profileOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-3 w-64 bg-white/95 backdrop-blur-xl shadow-2xl rounded-2xl p-4 border border-orange-100 animate-dropdown z-50"
                    >
                      <div className="flex items-center gap-3 pb-3 border-b border-orange-100">
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-orange-500 to-red-500 text-white flex items-center justify-center font-bold shrink-0">
                          {currentUser.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="font-bold text-gray-800 truncate">
                              {currentUser.name || "User"}
                            </p>
                            {isAdmin && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-orange-700">
                                Admin
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 truncate">
                            {currentUser.email}
                          </p>
                        </div>
                      </div>

                      <div className="mt-2 space-y-1">
                        <button
                          type="button"
                          onClick={() => goTo("/profile")}
                          className="w-full text-left px-3 py-2 hover:bg-orange-50 rounded-xl flex items-center gap-2.5 text-sm text-gray-700"
                        >
                          <User size={16} className="text-orange-600" />
                          My Profile
                        </button>

                        <button
                          type="button"
                          onClick={() => goTo("/my-orders")}
                          className="w-full text-left px-3 py-2 hover:bg-orange-50 rounded-xl flex items-center gap-2.5 text-sm text-gray-700"
                        >
                          <ShoppingBag size={16} className="text-orange-600" />
                          My Orders
                        </button>

                        <button
                          type="button"
                          onClick={() => goTo("/my-reservations")}
                          className="w-full text-left px-3 py-2 hover:bg-orange-50 rounded-xl flex items-center gap-2.5 text-sm text-gray-700"
                        >
                          <CalendarCheck size={16} className="text-orange-600" />
                          My Reservations
                        </button>

                        <button
                          type="button"
                          onClick={() => goTo("/favourites")}
                          className="w-full text-left px-3 py-2 hover:bg-orange-50 rounded-xl flex items-center gap-2.5 text-sm text-gray-700"
                        >
                          <Heart size={16} className="text-orange-600" />
                          Favourites
                        </button>

                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => goTo("/admin")}
                            className="w-full text-left px-3 py-2 hover:bg-amber-50 rounded-xl flex items-center gap-2.5 text-sm font-semibold text-[#2A1810]"
                          >
                            <ShieldCheck size={16} className="text-orange-600" />
                            Admin Dashboard
                          </button>
                        )}
                      </div>

                      <div className="mt-2 pt-2 border-t border-orange-100">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full text-left px-3 py-2 hover:bg-red-50 text-red-600 rounded-xl flex gap-2.5 items-center text-sm font-semibold"
                        >
                          <LogOut size={16} />
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* MOBILE RIGHT ACTIONS */}
          <div className="flex md:hidden items-center gap-2">
            {authLoading ? (
              <div className="h-9 w-20 rounded-xl bg-orange-100/80 animate-pulse" />
            ) : !currentUser ? (
              <button
                type="button"
                onClick={() => handleAuthNav("/login")}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-500 text-white text-xs font-bold shadow"
              >
                Login
              </button>
            ) : (
              <button
                type="button"
                onClick={() => goTo("/cart")}
                aria-label="Open cart"
                className="relative w-10 h-10 rounded-xl bg-orange-50 text-orange-700 flex items-center justify-center"
              >
                <ShoppingCart size={20} />
                {totalCartQuantity > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-red-500 text-white text-[11px] flex items-center justify-center font-bold">
                    {totalCartQuantity}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              className="relative w-10 h-10 rounded-xl bg-orange-50 text-orange-700 flex items-center justify-center"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}

              {hasNewCartItem && currentUser && (
                <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-red-500 border-2 border-white" />
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full w-72 bg-white/95 backdrop-blur-xl shadow-2xl z-40 transition-transform duration-300 overflow-y-auto ${
          isMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="pt-24 pb-8 px-6">
          {/* Header Card */}
          {authLoading ? (
            <div className="h-32 rounded-2xl bg-orange-100 animate-pulse" />
          ) : currentUser ? (
            <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-5 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold">
                  {currentUser.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
                {isAdmin && (
                  <span className="px-2.5 py-1 rounded-full bg-white/20 text-xs font-bold uppercase">
                    Admin
                  </span>
                )}
              </div>

              <h2 className="mt-3 text-lg font-bold truncate">
                {currentUser.name}
              </h2>

              <p className="text-sm opacity-90 truncate">{currentUser.email}</p>
            </div>
          ) : (
            <div className="bg-[#1F1410] rounded-2xl p-5 text-[#FFF3E6] shadow-lg">
              <h2 className="text-lg font-bold">Welcome to Savory Haven</h2>
              <p className="text-xs text-orange-200/80 mt-1 mb-4">
                Sign in or create an account to order food & book tables.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleAuthNav("/login")}
                  className="flex-1 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-500 text-white text-xs font-bold"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => handleAuthNav("/register")}
                  className="flex-1 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold"
                >
                  Register
                </button>
              </div>
            </div>
          )}

          {/* Public Navigation */}
          <div className="mt-6 space-y-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id, item.path)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-orange-50 text-gray-700 font-medium transition"
              >
                {item.icon}
                {item.name}
              </button>
            ))}

            {!authLoading && currentUser && (
              <>
                <div className="my-3 border-t border-orange-100" />

                <button
                  type="button"
                  onClick={() => goTo("/cart")}
                  className={`relative w-full flex items-center justify-between px-4 py-3 rounded-xl font-medium transition ${
                    hasNewCartItem
                      ? "bg-red-50 ring-2 ring-red-400 animate-pulse"
                      : "hover:bg-orange-50 text-gray-700"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ShoppingCart size={18} />
                    Cart
                  </div>

                  <span className="bg-orange-500 text-white rounded-full px-2.5 py-0.5 text-xs font-bold">
                    {totalCartQuantity}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => goTo("/my-orders")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-orange-50 text-gray-700 font-medium transition"
                >
                  <ShoppingBag size={18} />
                  My Orders
                </button>

                <button
                  type="button"
                  onClick={() => goTo("/my-reservations")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-orange-50 text-gray-700 font-medium transition"
                >
                  <CalendarCheck size={18} />
                  My Reservations
                </button>

                <button
                  type="button"
                  onClick={() => goTo("/favourites")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-orange-50 text-gray-700 font-medium transition"
                >
                  <Heart size={18} />
                  Favourites
                </button>

                <button
                  type="button"
                  onClick={() => goTo("/profile")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-orange-50 text-gray-700 font-medium transition"
                >
                  <User size={18} />
                  My Profile
                </button>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => goTo("/admin")}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-[#2A1810] font-semibold transition"
                  >
                    <ShieldCheck size={18} className="text-orange-600" />
                    Admin Dashboard
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-50 text-red-600 font-semibold transition"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </>
            )}

            {!authLoading && !currentUser && (
              <>
                <div className="my-3 border-t border-orange-100" />
                <button
                  type="button"
                  onClick={() => handleAuthNav("/login")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-orange-50 text-orange-700 font-semibold transition"
                >
                  <LogIn size={18} />
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => handleAuthNav("/register")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-orange-600 to-red-500 text-white font-semibold transition"
                >
                  <UserPlus size={18} />
                  Create Account
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Overlay */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* Dropdown Animation */}
      <style>{`
        @keyframes dropdown {
          from {
            opacity: 0;
            transform: translateY(-12px) scale(.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .animate-dropdown{
          animation: dropdown .25s ease;
        }
      `}</style>
    </>
  );
}
