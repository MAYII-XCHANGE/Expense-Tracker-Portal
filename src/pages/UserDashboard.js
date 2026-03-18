import React, { useState, useContext, useMemo, useEffect } from "react";
import { AppContext } from "../App";
import Sidebar from "../components/Sidebar";
import WalletBanner from "../components/WalletBanner";
import CategoriesSection from "../components/CategoriesSection";
import EarningsSection from "../components/EarningsSection";
import ExpensesSection from "../components/ExpensesSection";
import TargetsSection from "../components/TargetsSection";

const getCookie = (name) => {
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=")[1]) : null;
};

const setCookie = (name, value, maxAgeSeconds = 2592000) => {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}`;
};

function UserDashboard({ onLogout }) {
  const { user, data } = useContext(AppContext);
  const [activeSection, setActiveSection] = useState(
    () => getCookie("pw_dashboard_section") || "overview",
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bannerOpen, setBannerOpen] = useState(false);

  useEffect(() => {
    if (activeSection) {
      setCookie("pw_dashboard_section", activeSection);
    }
  }, [activeSection]);

  const currentMonth = new Date().toISOString().slice(0, 7);

  const activeMonth = useMemo(() => {
    const months = [
      ...(data?.earnings?.[user.id] || []).map((e) => e.month),
      ...(data?.expenses?.[user.id] || []).map((e) => e.month),
      ...(data?.targets?.[user.id] || []).map((t) => t.month),
    ].filter(Boolean);
    if (months.length === 0) return currentMonth;
    return months.sort().at(-1) || currentMonth;
  }, [currentMonth, data, user.id]);

  if (!user || !data) {
    return (
      <div className="flex items-center justify-center min-h-screen text-gray-900">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar - Fixed on desktop, overlay on mobile */}
      <div className="hidden md:block w-64 bg-white border-r border-gray-200 overflow-y-auto">
        <Sidebar
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          onLogout={onLogout}
        />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          ></div>
          <div className="absolute left-0 top-0 bottom-0 w-64 bg-white border-r border-gray-200">
            <Sidebar
              activeSection={activeSection}
              onSectionChange={(section) => {
                setActiveSection(section);
                setSidebarOpen(false);
              }}
              onLogout={onLogout}
            />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header with menu button and banner */}
        <div className="md:hidden bg-white border-b border-gray-200 px-4 py-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-emerald-600 hover:text-emerald-700"
            >
              ☰ Menu
            </button>
            <div className="flex items-center gap-3">
              <span className="text-gray-700 text-sm">
                Welcome, {user?.name}
              </span>
              <button
                onClick={() => setBannerOpen((prev) => !prev)}
                className="text-emerald-600 hover:text-emerald-700"
                aria-label="Toggle wallet banner"
              >
                {bannerOpen ? "▲" : "▼"}
              </button>
            </div>
          </div>
        </div>

        {/* Wallet Banner */}
        <div className="flex-shrink-0">
          <div className="hidden md:block">
            <WalletBanner user={user} currentMonth={activeMonth} />
          </div>
          <div
            className={`md:hidden overflow-hidden transition-all duration-300 ${
              bannerOpen ? "max-h-[300px] opacity-100" : "max-h-0 opacity-0"
            }`}
          >
            <div className="px-4 pt-4">
              <WalletBanner user={user} currentMonth={activeMonth} />
            </div>
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
            {activeSection === "overview" && (
              <OverviewSection user={user} currentMonth={activeMonth} />
            )}
            {activeSection === "categories" && (
              <CategoriesSection user={user} />
            )}
            {activeSection === "earnings" && <EarningsSection user={user} />}
            {activeSection === "expenses" && <ExpensesSection user={user} />}
            {activeSection === "targets" && <TargetsSection user={user} />}
          </div>
        </div>
      </div>
    </div>
  );
}

function OverviewSection({ user, currentMonth }) {
  const { data } = useContext(AppContext);
  const [overviewRange, setOverviewRange] = useState("month");
  const [overviewMonth, setOverviewMonth] = useState(currentMonth);
  const [hasManualMonth, setHasManualMonth] = useState(false);
  const maxOverviewMonth = new Date().toISOString().slice(0, 7);

  const formatMonthLabel = (value) => {
    if (!value) return "";
    const [yearStr, monthStr] = value.split("-");
    const year = Number(yearStr);
    const month = Number(monthStr);
    if (!year || !month) return value;
    const date = new Date(Date.UTC(year, month - 1, 1));
    return new Intl.DateTimeFormat("en-US", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);
  };

  const earnings = data.earnings[user.id] || [];
  const expenses = data.expenses[user.id] || [];
  const categories = data.categories[user.id] || [];
  const targets = data.targets[user.id] || [];

  const getLatestMonth = (items) => {
    const months = items
      .map((item) => item.month)
      .filter(Boolean)
      .sort();
    return months.length ? months.at(-1) : null;
  };

  const latestEarningMonth = getLatestMonth(earnings);
  const latestExpenseMonth = getLatestMonth(expenses);
  const latestTargetMonth = getLatestMonth(targets);

  const activeMonth =
    latestEarningMonth ||
    latestExpenseMonth ||
    latestTargetMonth ||
    currentMonth;
  const expenseMonth = latestExpenseMonth || activeMonth;

  useEffect(() => {
    if (overviewRange === "month" && !hasManualMonth) {
      setOverviewMonth(activeMonth);
    }
  }, [activeMonth, overviewRange, hasManualMonth]);

  const filteredEarnings =
    overviewRange === "month"
      ? earnings.filter((e) => e.month === overviewMonth)
      : earnings;

  const filteredExpenses =
    overviewRange === "month"
      ? expenses.filter((e) => e.month === overviewMonth)
      : expenses;

  const monthEarnings = filteredEarnings.reduce((sum, e) => sum + e.amount, 0);
  const monthExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  const balance = monthEarnings - monthExpenses;

  // Top spending categories
  const categorySpending = {};
  filteredExpenses.forEach((exp) => {
    categorySpending[exp.categoryId] =
      (categorySpending[exp.categoryId] || 0) + exp.amount;
  });

  const topCategories = Object.entries(categorySpending)
    .map(([catId, amount]) => ({
      category: categories.find((c) => String(c.id) === String(catId)),
      amount,
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  const piePalette = ["#10b981", "#3b82f6", "#8b5cf6", "#f97316", "#ef4444"];

  const pieCharts = topCategories.slice(0, 3).map((item, idx) => {
    const percent = monthExpenses > 0 ? (item.amount / monthExpenses) * 100 : 0;
    const color = item.category?.color || piePalette[idx % piePalette.length];
    return {
      ...item,
      percent,
      color,
    };
  });

  // Target Progress (current month only)
  const currentMonthTargets = targets.filter((t) => t.month === currentMonth);
  const currentMonthSpending = expenses
    .filter((e) => e.month === currentMonth)
    .reduce((acc, exp) => {
      const key = String(exp.categoryId);
      acc[key] = (acc[key] || 0) + exp.amount;
      return acc;
    }, {});

  const targetProgress = currentMonthTargets.map((target) => ({
    ...target,
    spent: currentMonthSpending[String(target.categoryId)] || 0,
  }));

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold text-gray-900">Dashboard Overview</h2>

      <div className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            Overview Filters
          </h3>
          <p className="text-sm text-gray-500">
            Choose all-time or a specific month.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <select
            value={overviewRange}
            onChange={(e) => setOverviewRange(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-700"
          >
            <option value="month">By Month</option>
            <option value="all">All Time</option>
          </select>
          <input
            type="month"
            value={overviewMonth}
            onChange={(e) => {
              setOverviewMonth(e.target.value);
              setHasManualMonth(true);
            }}
            max={maxOverviewMonth}
            disabled={overviewRange !== "month"}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-700 disabled:bg-gray-100"
          />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white border border-green-200 rounded-lg p-6">
          <p className="text-gray-600 text-sm font-semibold mb-2">Earnings</p>
          <p className="text-3xl font-bold text-green-600">
            ₦{monthEarnings.toFixed(2)}
          </p>
          <p className="text-gray-500 text-xs mt-2">
            {overviewRange === "month"
              ? formatMonthLabel(overviewMonth)
              : "all time"}
          </p>
        </div>

        <div className="bg-white border border-red-200 rounded-lg p-6">
          <p className="text-gray-600 text-sm font-semibold mb-2">Expenses</p>
          <p className="text-3xl font-bold text-red-600">
            ₦{monthExpenses.toFixed(2)}
          </p>
          <p className="text-gray-500 text-xs mt-2">
            {overviewRange === "month"
              ? formatMonthLabel(overviewMonth)
              : "all time"}
          </p>
        </div>

        <div
          className={`bg-white border rounded-lg p-6 ${balance >= 0 ? "border-green-200" : "border-red-200"}`}
        >
          <p className="text-gray-600 text-sm font-semibold mb-2">
            Remaining Balance
          </p>
          <p
            className={`text-3xl font-bold ${balance >= 0 ? "text-green-600" : "text-red-600"}`}
          >
            ₦{balance.toFixed(2)}
          </p>
          <p className="text-gray-500 text-xs mt-2">
            {balance >= 0 ? "savings" : "over budget"}
          </p>
        </div>

        <div className="bg-white border border-emerald-200 rounded-lg p-6">
          <p className="text-gray-600 text-sm font-semibold mb-2">
            Total Categories
          </p>
          <p className="text-3xl font-bold text-emerald-600">
            {categories.length}
          </p>
          <p className="text-gray-500 text-xs mt-2">created</p>
        </div>
      </div>

      {/* Top Spending Categories */}
      {topCategories.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-xl font-bold text-emerald-600 mb-4">
            Top Spending Categories
          </h3>
          <div className="space-y-3">
            {topCategories.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{item.category?.icon}</span>
                  <span className="text-gray-900 font-semibold">
                    {item.category?.name}
                  </span>
                </div>
                <span className="text-red-600 font-bold">
                  ₦{item.amount.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Target Progress */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-xl font-bold text-emerald-600 mb-4">
          Budget Targets Progress
        </h3>
        <div className="space-y-4">
          {currentMonthTargets.length === 0 && (
            <p className="text-gray-500">
              No budget targets set for this month.
            </p>
          )}
          {currentMonthTargets.map((target, idx) => {
            const spent = currentMonthSpending[target.categoryId] || 0;
            const percentage =
              target.amount > 0
                ? Math.min((spent / target.amount) * 100, 100)
                : 0;
            const isOverBudget = spent > target.amount;
            return (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-900 font-semibold">
                    {target.name}
                  </span>
                  <span
                    className={`font-bold ${isOverBudget ? "text-red-600" : "text-green-600"}`}
                  >
                    ₦{spent.toFixed(2)} / ₦{target.amount.toFixed(2)}
                  </span>
                </div>
                {target.amount > 0 && (
                  <>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${isOverBudget ? "bg-red-600" : "bg-emerald-600"}`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-500">
                      {percentage.toFixed(0)}% used
                    </p>
                  </>
                )}
                {target.amount === 0 && (
                  <p className="text-xs text-gray-500">No spending yet</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;
