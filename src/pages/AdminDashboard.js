import React, { useState, useContext } from "react";
import { AppContext } from "../App";
import AdminSidebar from "../components/AdminSidebar";
import {
  SortNeutralIcon,
  SortAscIcon,
  SortDescIcon,
  SearchIcon,
  EmptyUsersIcon,
  EmptyCategoriesIcon,
} from "../components/Icons";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

function AdminDashboard({ onLogout }) {
  const { user, data } = useContext(AppContext);
  const getCookie = (name) => {
    const match = document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${name}=`));
    return match ? decodeURIComponent(match.split("=")[1]) : null;
  };

  const setCookie = (name, value, maxAgeSeconds = 2592000) => {
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}`;
  };

  const [activeTab, setActiveTab] = useState(
    () => getCookie("pw_admin_tab") || "overview",
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [categoriesSearchTerm, setCategoriesSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [currentPage, setCurrentPage] = useState(1);
  const [overviewRange, setOverviewRange] = useState("all");
  const [overviewMonth, setOverviewMonth] = useState(
    new Date().toISOString().slice(0, 7),
  );
  const maxOverviewMonth = new Date().toISOString().slice(0, 7);
  const itemsPerPage = 5;

  // Reset to page 1 when search term changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, sortConfig]);

  React.useEffect(() => {
    if (activeTab) {
      setCookie("pw_admin_tab", activeTab);
    }
  }, [activeTab]);

  if (!user || !data) {
    return (
      <div className="flex items-center justify-center min-h-screen text-gray-900">
        Loading...
      </div>
    );
  }

  // Get all users from Firestore (already loaded in AppContext as data.users)
  const users = data.users.filter((u) => u.role === "user");

  // Aggregate all expenses and earnings for all users
  const allExpenses = users.flatMap((u) => data.expenses[u.id] || []);
  const allEarnings = users.flatMap((u) => data.earnings[u.id] || []);

  const filteredExpenses =
    overviewRange === "month"
      ? allExpenses.filter((e) => e.month === overviewMonth)
      : allExpenses;

  const filteredEarnings =
    overviewRange === "month"
      ? allEarnings.filter((e) => e.month === overviewMonth)
      : allEarnings;

  // Used in overview stats
  const totalExpenses = filteredExpenses.reduce((s, e) => s + e.amount, 0);
  const totalEarnings = filteredEarnings.reduce((s, e) => s + e.amount, 0);

  const categorySpending = {};
  filteredExpenses.forEach((e) => {
    categorySpending[e.categoryId] =
      (categorySpending[e.categoryId] || 0) + e.amount;
  });

  const getCategoryName = (catId) => {
    const normalizedId = Number(catId);
    for (const userId in data.categories) {
      const found = data.categories[userId]?.find(
        (c) => Number(c.id) === normalizedId,
      );
      if (found) return found.name;
    }
    return "Unknown";
  };

  const topCategories = Object.entries(categorySpending)
    .map(([id, amount]) => ({
      id,
      name: getCategoryName(id),
      amount,
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 10);

  // Filter categories by search term
  const filteredCategories = topCategories.filter((cat) =>
    cat.name.toLowerCase().includes(categoriesSearchTerm.toLowerCase()),
  );

  const userActivity = users.map((u) => {
    const expenses = data.expenses[u.id] || [];
    const earnings = data.earnings[u.id] || [];
    return {
      ...u,
      totalExpenses: expenses.reduce((s, e) => s + e.amount, 0),
      totalEarnings: earnings.reduce((s, e) => s + e.amount, 0),
      transactionCount: expenses.length + earnings.length,
    };
  });

  // Search and sort functionality
  const handleSort = (key) => {
    setSortConfig({
      key,
      direction:
        sortConfig.key === key && sortConfig.direction === "asc"
          ? "desc"
          : "asc",
    });
  };

  const filteredAndSortedUsers = userActivity
    .filter(
      (u) =>
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    .sort((a, b) => {
      if (!sortConfig.key) return 0;
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];
      if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

  // Pagination logic
  const totalPages = Math.ceil(filteredAndSortedUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedUsers = filteredAndSortedUsers.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const formatCurrency = (v) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(v);

  const SortIcon = ({ columnKey }) => {
    if (sortConfig.key !== columnKey) {
      return <SortNeutralIcon />;
    }
    return sortConfig.direction === "asc" ? <SortAscIcon /> : <SortDescIcon />;
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="hidden md:block w-64 bg-white border-r border-gray-200 overflow-y-auto fixed inset-0 z-40">
        <AdminSidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onLogout={onLogout}
        />
      </div>
      <div className="flex-1 flex flex-col md:pl-64">
        {/* Header */}
        <header className="bg-white border-b shadow">
          <div className="max-w-7xl mx-auto px-6 py-4 text-right">
            <span className="text-gray-700">Welcome, {user?.name}</span>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-6 py-8 w-full">
          {activeTab === "overview" && (
            <div className="space-y-8">
              <div className="bg-white rounded-lg shadow p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    Overview Filters
                  </h2>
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
                    <option value="all">All Time</option>
                    <option value="month">By Month</option>
                  </select>
                  <input
                    type="month"
                    value={overviewMonth}
                    onChange={(e) => setOverviewMonth(e.target.value)}
                    max={maxOverviewMonth}
                    disabled={overviewRange !== "month"}
                    className="border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-700 disabled:bg-gray-100"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-lg shadow p-6 flex flex-col items-center">
                  <span className="text-3xl font-bold text-emerald-700 mb-2">
                    {formatCurrency(totalExpenses)}
                  </span>
                  <span className="text-gray-600">Total Expenses</span>
                </div>
                <div className="bg-white rounded-lg shadow p-6 flex flex-col items-center">
                  <span className="text-3xl font-bold text-emerald-600 mb-2">
                    {formatCurrency(totalEarnings)}
                  </span>
                  <span className="text-gray-600">Total Earnings</span>
                </div>
                <div className="bg-white rounded-lg shadow p-6 flex flex-col items-center">
                  <span className="text-3xl font-bold text-emerald-700 mb-2">
                    {users.length}
                  </span>
                  <span className="text-gray-600">Active Users</span>
                </div>
              </div>
              {/* Chart Placeholder */}
              <div className="bg-white rounded-lg shadow p-6 mb-8">
                <h2 className="text-lg font-semibold mb-4">
                  Spending by Category (Top 5)
                </h2>
                <Bar
                  data={{
                    labels: topCategories.slice(0, 5).map((c) => c.name),
                    datasets: [
                      {
                        label: "Amount Spent",
                        data: topCategories.slice(0, 5).map((c) => c.amount),
                        backgroundColor: "#10b981",
                        borderRadius: 6,
                        barThickness: 28,
                        maxBarThickness: 36,
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    plugins: {
                      legend: { display: false },
                      tooltip: { enabled: true },
                    },
                    scales: {
                      x: {
                        categoryPercentage: 0.6,
                        barPercentage: 0.6,
                      },
                      y: {
                        beginAtZero: true,
                        ticks: {
                          callback: function (value) {
                            return formatCurrency(value);
                          },
                        },
                      },
                    },
                  }}
                  height={150}
                />
              </div>
            </div>
          )}
          {activeTab === "users" && (
            <div className="bg-white rounded-lg shadow-lg">
              {/* Table Header with Search */}
              <div className="px-6 py-5 border-b border-gray-200">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-800">
                      User Activity
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Overview of all registered users and their transaction
                      history
                    </p>
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all w-full sm:w-64"
                    />
                    <SearchIcon className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
                  </div>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        onClick={() => handleSort("name")}
                        className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center">
                          Name
                          <SortIcon columnKey="name" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort("email")}
                        className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center">
                          Email
                          <SortIcon columnKey="email" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort("totalExpenses")}
                        className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center">
                          Expenses
                          <SortIcon columnKey="totalExpenses" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort("totalEarnings")}
                        className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center">
                          Earnings
                          <SortIcon columnKey="totalEarnings" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort("transactionCount")}
                        className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center">
                          Transactions
                          <SortIcon columnKey="transactionCount" />
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {paginatedUsers.length > 0 ? (
                      paginatedUsers.map((u, index) => (
                        <tr
                          key={u.id}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-full flex items-center justify-center text-white font-semibold">
                                {u.name.charAt(0).toUpperCase()}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {u.name}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-600">
                              {u.email}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-semibold text-red-600">
                              {formatCurrency(u.totalExpenses)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-semibold text-green-600">
                              {formatCurrency(u.totalEarnings)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800">
                              {u.transactionCount}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                              <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                              Active
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="6"
                          className="px-6 py-12 text-center text-gray-500"
                        >
                          <EmptyUsersIcon />
                          <p className="text-sm font-medium">No users found</p>
                          <p className="text-xs text-gray-400 mt-1">
                            Try adjusting your search criteria
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Footer with Pagination */}
              <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="text-sm text-gray-600">
                    Showing{" "}
                    <span className="font-semibold text-gray-900">
                      {paginatedUsers.length > 0 ? startIndex + 1 : 0}
                    </span>
                    {" - "}
                    <span className="font-semibold text-gray-900">
                      {Math.min(
                        startIndex + itemsPerPage,
                        filteredAndSortedUsers.length,
                      )}
                    </span>
                    {" of "}
                    <span className="font-semibold text-gray-900">
                      {filteredAndSortedUsers.length}
                    </span>{" "}
                    users
                  </div>
                  <div className="text-sm text-gray-500">
                    Total Activity:{" "}
                    <span className="font-semibold text-emerald-600">
                      {userActivity.reduce((s, u) => s + u.transactionCount, 0)}{" "}
                      transactions
                    </span>
                  </div>
                </div>

                {/* Pagination Controls */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 text-sm font-medium text-emerald-600 bg-white border border-emerald-300 rounded-lg hover:bg-emerald-50 disabled:text-gray-400 disabled:border-gray-300 disabled:bg-gray-50 disabled:cursor-not-allowed transition-colors"
                  >
                    ← Previous
                  </button>

                  <div className="flex items-center gap-2">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (page) => (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                            currentPage === page
                              ? "bg-emerald-600 text-white"
                              : "bg-white text-gray-700 border border-gray-300 hover:border-emerald-300 hover:text-emerald-600"
                          }`}
                        >
                          {page}
                        </button>
                      ),
                    )}
                  </div>

                  <button
                    onClick={() =>
                      setCurrentPage(Math.min(totalPages, currentPage + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 text-sm font-medium text-emerald-600 bg-white border border-emerald-300 rounded-lg hover:bg-emerald-50 disabled:text-gray-400 disabled:border-gray-300 disabled:bg-gray-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next →
                  </button>
                </div>
              </div>
            </div>
          )}
          {activeTab === "categories" && (
            <div className="bg-white rounded-lg shadow-lg">
              {/* Header */}
              <div className="px-6 py-5 border-b border-gray-200">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-800">
                      Category Analytics
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Top spending categories across all users
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search categories..."
                        value={categoriesSearchTerm}
                        onChange={(e) =>
                          setCategoriesSearchTerm(e.target.value)
                        }
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all w-full sm:w-48"
                      />
                      <SearchIcon className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
                    </div>
                    {/* <div className="flex items-center gap-2 text-sm">
                      <span className="text-gray-600">Total:</span>
                      <span className="font-semibold text-emerald-600">
                        {filteredCategories.length}
                      </span>
                    </div> */}
                  </div>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Rank
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Total Spent
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Percentage
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredCategories.length > 0 ? (
                      filteredCategories.map((cat, index) => {
                        const percentage = (
                          (cat.amount / totalExpenses) *
                          100
                        ).toFixed(1);
                        const originalRank = topCategories.indexOf(cat) + 1;
                        return (
                          <tr
                            key={cat.id}
                            className="hover:bg-gray-50 transition-colors"
                          >
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white font-bold text-sm">
                                {originalRank}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="w-3 h-3 rounded-full mr-3"></div>
                                <div className="text-sm font-medium text-gray-900">
                                  {cat.name}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-bold text-gray-900">
                                {formatCurrency(cat.amount)}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-emerald-100 text-emerald-800">
                                {percentage}%
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan="5"
                          className="px-6 py-12 text-center text-gray-500"
                        >
                          <EmptyCategoriesIcon />
                          <p className="text-sm font-medium">
                            No categories found
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            Categories will appear as users add expenses
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Showing{" "}
                    <span className="font-semibold text-gray-900">
                      {filteredCategories.length}
                    </span>
                    {categoriesSearchTerm && (
                      <span>
                        {" "}
                        of{" "}
                        <span className="text-gray-900">
                          {topCategories.length}
                        </span>
                      </span>
                    )}{" "}
                    categories
                  </div>
                  <div className="text-sm text-gray-500">
                    Total Spending:{" "}
                    <span className="font-semibold text-emerald-600">
                      {formatCurrency(
                        filteredCategories.reduce(
                          (sum, cat) => sum + cat.amount,
                          0,
                        ),
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
