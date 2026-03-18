import React, { useState, useEffect, useMemo } from "react";
import { Toaster } from "react-hot-toast";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import OnboardingQuiz from "./pages/OnboardingQuiz";
import MarketingPage from "./pages/MarketingPage";
import { useApiData } from "./hooks/useApiData";
import {
  login,
  logout,
  register,
  requestPasswordReset,
} from "./services/authService";
import {
  listUsers,
  listUserCategories,
  listUserEarnings,
  listUserExpenses,
  listUserTargets,
} from "./services/adminService";
import { getMe } from "./services/userService";
import { createAccount, listAccounts } from "./services/accountService";
import {
  getAccessToken,
  getRefreshToken,
  setTokens,
} from "./services/tokenStorage";

export const AppContext = React.createContext();

const toMonthString = (date) => date.toISOString().slice(0, 7);

const mapExpense = (item) => {
  const occurredAt = new Date(item.occurredAt);
  return {
    id: item.id,
    categoryId: item.categoryId,
    amount: Number(item.amount),
    notes: item.note || "",
    date: occurredAt.toISOString().slice(0, 10),
    month: toMonthString(occurredAt),
    timestamp: occurredAt.getTime(),
  };
};

const mapEarning = (item) => {
  const occurredAt = new Date(item.occurredAt);
  return {
    id: item.id,
    amount: Number(item.amount),
    notes: item.note || "",
    month: toMonthString(occurredAt),
    timestamp: occurredAt.getTime(),
  };
};

const mapTarget = (item) => ({
  id: item.id,
  categoryId: item.categoryId,
  amount: Number(item.amount),
  name: item.name || "Target",
  period: item.period,
  active: item.active,
  month: item.month || toMonthString(new Date()),
});

const DEFAULT_CATEGORY_COLORS = [
  "#10b981",
  "#3b82f6",
  "#8b5cf6",
  "#f97316",
  "#ef4444",
  "#14b8a6",
  "#eab308",
  "#ec4899",
];

const addCategoryDefaults = (category, index) => ({
  ...category,
  color:
    category.color ||
    DEFAULT_CATEGORY_COLORS[index % DEFAULT_CATEGORY_COLORS.length],
  icon: category.icon || "🏷️",
});

const getCookie = (name) => {
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=")[1]) : null;
};

const setCookie = (name, value, maxAgeSeconds = 2592000) => {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}`;
};

const deleteCookie = (name) => {
  document.cookie = `${name}=; path=/; max-age=0`;
};

const setDashboardSectionCookie = (value, maxAgeSeconds = 2592000) => {
  document.cookie = `pw_dashboard_section=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}`;
};

const getOnboardingStorageKey = (userId) =>
  `pennywise:onboarding:complete:${userId}`;

const isOnboardingComplete = (userId) => {
  if (!userId) return false;
  return localStorage.getItem(getOnboardingStorageKey(userId)) === "true";
};

const markOnboardingComplete = (userId) => {
  if (!userId) return;
  localStorage.setItem(getOnboardingStorageKey(userId), "true");
};

function App() {
  const [currentPage, setCurrentPage] = useState(
    () => getCookie("pw_current_page") || "landing",
  );
  const [user, setUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [accountId, setAccountId] = useState(null);
  const [adminData, setAdminData] = useState({
    categories: {},
    earnings: {},
    expenses: {},
    targets: {},
  });

  const apiData = useApiData({
    accountId: user?.role === "user" ? accountId : null,
    userId: user?.role === "user" ? user?.id : null,
  });

  const apiBaseUrl = useMemo(
    () => process.env.REACT_APP_API_BASE_URL || "http://localhost:8080",
    [],
  );
  const marketingPages = new Set([
    "features",
    "pricing",
    "security",
    "roadmap",
    "about",
    "blog",
    "careers",
    "contact",
    "privacy",
    "terms",
    "support",
    "twitter",
    "linkedin",
    "facebook",
    "instagram",
  ]);

  const routeAfterAuth = (normalizedUser) => {
    if (!normalizedUser) return;
    if (normalizedUser.role === "admin") {
      setCurrentPage("admin");
      return;
    }
    const completed = isOnboardingComplete(normalizedUser.id);
    if (completed) {
      setDashboardSectionCookie("overview");
    }
    setCurrentPage(completed ? "dashboard" : "onboarding");
  };

  // Check for existing session on mount / OAuth2 callback
  useEffect(() => {
    const checkSession = async () => {
      const url = new URL(window.location.href);
      const accessToken = url.searchParams.get("accessToken");
      const refreshToken = url.searchParams.get("refreshToken");

      if (window.opener && accessToken && refreshToken) {
        window.opener.postMessage(
          { type: "oauth2", accessToken, refreshToken },
          window.location.origin,
        );
        window.close();
        return;
      }

      if (accessToken && refreshToken) {
        setTokens(accessToken, refreshToken);
        url.searchParams.delete("accessToken");
        url.searchParams.delete("refreshToken");
        window.history.replaceState({}, document.title, url.toString());
      }

      const storedUser = sessionStorage.getItem("currentUser");
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        routeAfterAuth(userData);
      }

      if (getAccessToken() && getRefreshToken()) {
        try {
          const profile = await getMe();
          const normalized = {
            id: profile.id,
            email: profile.email,
            name: profile.displayName,
            role: profile.roles?.includes("ADMIN") ? "admin" : "user",
          };
          setUser(normalized);
          routeAfterAuth(normalized);
        } catch (error) {
          console.error("Session restore failed:", error);
        }
      }
      setLoadingAuth(false);
    };

    checkSession();
  }, []);

  useEffect(() => {
    const handleAuthLogout = () => {
      setUser(null);
      setAccountId(null);
      setCurrentPage("landing");
      sessionStorage.removeItem("currentUser");
    };

    const handler = async (event) => {
      if (event.origin !== window.location.origin) return;
      if (!event.data || event.data.type !== "oauth2") return;

      setTokens(event.data.accessToken, event.data.refreshToken);
      try {
        const profile = await getMe();
        const normalized = {
          id: profile.id,
          email: profile.email,
          name: profile.displayName,
          role: profile.roles?.includes("ADMIN") ? "admin" : "user",
        };
        setUser(normalized);
        routeAfterAuth(normalized);
      } catch (error) {
        console.error("OAuth session restore failed:", error);
      }
    };

    window.addEventListener("message", handler);
    window.addEventListener("auth:logout", handleAuthLogout);
    return () => {
      window.removeEventListener("message", handler);
      window.removeEventListener("auth:logout", handleAuthLogout);
    };
  }, []);

  useEffect(() => {
    const ensureAccount = async () => {
      if (!user || user.role !== "user") return;
      try {
        const accounts = await listAccounts();
        if (accounts.length > 0) {
          const defaultAccount =
            accounts.find((acc) => acc.defaultAccount) || accounts[0];
          setAccountId(defaultAccount.id);
          return;
        }
        const created = await createAccount({
          name: "Main Wallet",
          type: "WALLET",
          currency: "NGN",
          defaultAccount: true,
        });
        setAccountId(created.id);
      } catch (error) {
        console.error("Account initialization failed:", error);
      }
    };

    ensureAccount();
  }, [user]);

  // Load all users for admin dashboard
  useEffect(() => {
    if (user?.role === "admin") {
      const loadUsersAndData = async () => {
        const response = await listUsers();
        const users = response.content || response;
        const normalizedUsers = users.map((u) => ({
          id: u.id,
          email: u.email,
          name: u.displayName,
          role: u.roles?.includes("ADMIN") ? "admin" : "user",
        }));
        setAllUsers(normalizedUsers);

        const end = new Date();
        const start = new Date();
        start.setMonth(start.getMonth() - 12);
        const startIso = start.toISOString();
        const endIso = end.toISOString();

        const categories = {};
        const earnings = {};
        const expenses = {};
        const targets = {};

        await Promise.all(
          normalizedUsers.map(async (u) => {
            const results = await Promise.allSettled([
              listUserCategories(u.id),
              listUserExpenses(u.id, { start: startIso, end: endIso }),
              listUserEarnings(u.id, { start: startIso, end: endIso }),
              listUserTargets(u.id),
            ]);

            if (results[0].status === "fulfilled") {
              categories[u.id] = (results[0].value || []).map(
                addCategoryDefaults,
              );
            } else {
              categories[u.id] = [];
            }

            if (results[1].status === "fulfilled") {
              expenses[u.id] = (results[1].value?.content || []).map(
                mapExpense,
              );
            } else {
              expenses[u.id] = [];
            }

            if (results[2].status === "fulfilled") {
              earnings[u.id] = (results[2].value?.content || []).map(
                mapEarning,
              );
            } else {
              earnings[u.id] = [];
            }

            if (results[3].status === "fulfilled") {
              targets[u.id] = (results[3].value || []).map(mapTarget);
            } else {
              targets[u.id] = [];
            }
          }),
        );

        setAdminData({ categories, earnings, expenses, targets });
      };
      loadUsersAndData();
    }
  }, [user]);

  // Persist user to sessionStorage
  useEffect(() => {
    if (user) {
      sessionStorage.setItem("currentUser", JSON.stringify(user));
    }
  }, [user]);

  const handleLogin = async (email, password) => {
    const profile = await login(email, password);
    const normalized = {
      id: profile.id,
      email: profile.email,
      name: profile.displayName,
      role: profile.roles?.includes("ADMIN") ? "admin" : "user",
    };
    setUser(normalized);
    routeAfterAuth(normalized);
    return true;
  };

  const handleSignUp = async (email, password, name) => {
    const profile = await register(email, password, name);
    const normalized = {
      id: profile.id,
      email: profile.email,
      name: profile.displayName,
      role: profile.roles?.includes("ADMIN") ? "admin" : "user",
    };
    setUser(normalized);
    routeAfterAuth(normalized);
    return true;
  };

  const handleOnboardingComplete = () => {
    if (user?.id) {
      markOnboardingComplete(user.id);
    }
    setDashboardSectionCookie("overview");
    setCurrentPage("dashboard");
  };

  const handleGoogleLogin = async () => {
    const popup = window.open(
      `${apiBaseUrl}/oauth2/authorization/google`,
      "google-oauth",
      "width=520,height=640,menubar=no,toolbar=no,status=no",
    );
    if (!popup) {
      window.location.href = `${apiBaseUrl}/oauth2/authorization/google`;
    }
    return { success: true };
  };

  const handleLogout = async () => {
    setUser(null);
    setAccountId(null);
    setCurrentPage("landing");
    sessionStorage.removeItem("currentUser");
    deleteCookie("pw_current_page");
    await logout();
  };

  useEffect(() => {
    if (currentPage) {
      setCookie("pw_current_page", currentPage);
    }
  }, [currentPage]);

  // Construct data object for compatibility with existing components
  const data = user
    ? {
        users: allUsers,
        categories:
          user.role === "admin"
            ? adminData.categories
            : { [user.id]: apiData.categories },
        earnings:
          user.role === "admin"
            ? adminData.earnings
            : { [user.id]: apiData.earnings },
        expenses:
          user.role === "admin"
            ? adminData.expenses
            : { [user.id]: apiData.expenses },
        targets:
          user.role === "admin"
            ? adminData.targets
            : { [user.id]: apiData.targets },
      }
    : null;

  // Update data function for compatibility
  const updateData = () => {
    console.warn("updateData called - using API operations instead");
  };

  if (loadingAuth || (user && user.role === "user" && apiData.loading)) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
          <div className="text-gray-800 font-semibold">
            {user ? "Loading your workspace..." : "Loading..."}
          </div>
          <div className="text-sm text-gray-500">
            {user ? "Please wait a moment" : ""}
          </div>
        </div>
      </div>
    );
  }

  // Route Protection
  if (currentPage === "dashboard" && user && user.role !== "user") {
    setCurrentPage("landing");
    return null;
  }
  if (currentPage === "admin" && user && user.role !== "admin") {
    setCurrentPage("landing");
    return null;
  }
  if (currentPage === "onboarding" && user && user.role !== "user") {
    setCurrentPage("landing");
    return null;
  }

  return (
    <AppContext.Provider
      value={{
        data,
        updateData,
        user,
        handleLogin,
        handleSignUp,
        handleGoogleLogin,
        handleLogout,
        requestPasswordReset,
        apiOperations: {
          addCategory: apiData.addCategory,
          updateCategory: apiData.updateCategory,
          deleteCategory: apiData.deleteCategory,
          addEarning: apiData.addEarning,
          updateEarning: apiData.updateEarning,
          deleteEarning: apiData.deleteEarning,
          addExpense: apiData.addExpense,
          updateExpense: apiData.updateExpense,
          deleteExpense: apiData.deleteExpense,
          addTarget: apiData.addTarget,
          updateTarget: apiData.updateTarget,
          deleteTarget: apiData.deleteTarget,
        },
      }}
    >
      <Toaster position="top-right" />
      {currentPage === "landing" && <Landing onNavigate={setCurrentPage} />}
      {currentPage === "auth" && <Auth onNavigate={setCurrentPage} />}
      {marketingPages.has(currentPage) && (
        <MarketingPage pageKey={currentPage} onNavigate={setCurrentPage} />
      )}
      {currentPage === "onboarding" && (
        <OnboardingQuiz onComplete={handleOnboardingComplete} />
      )}
      {currentPage === "dashboard" && <UserDashboard onLogout={handleLogout} />}
      {currentPage === "admin" && <AdminDashboard onLogout={handleLogout} />}
    </AppContext.Provider>
  );
}

export default App;
