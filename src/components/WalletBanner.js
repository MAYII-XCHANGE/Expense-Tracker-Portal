import React, { useContext, useState } from "react";
import { AppContext } from "../App";
import { WalletEyeIcon, WalletEyeOffIcon } from "./Icons";

function WalletBanner({ user, currentMonth }) {
  const { data } = useContext(AppContext);
  const [showAmounts, setShowAmounts] = useState(true);

  const earnings = data.earnings[user.id] || [];
  const expenses = data.expenses[user.id] || [];

  const getLatestMonth = (items) => {
    const months = items
      .map((item) => item.month)
      .filter(Boolean)
      .sort();
    return months.length ? months.at(-1) : null;
  };

  const latestEarningMonth = getLatestMonth(earnings);
  const latestExpenseMonth = getLatestMonth(expenses);
  const earningMonth = latestEarningMonth || currentMonth;
  const expenseMonth = latestExpenseMonth || currentMonth;

  const monthEarnings = earnings
    .filter((e) => e.month === earningMonth)
    .reduce((sum, e) => sum + e.amount, 0);
  const monthExpenses = expenses
    .filter((e) => e.month === expenseMonth)
    .reduce((sum, e) => sum + e.amount, 0);

  const balance = monthEarnings - monthExpenses;

  return (
    <div className="bg-gradient-to-br from-emerald-50 via-blue-50 to-white border-b border-emerald-100">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          {/* Welcome Section */}
          <div className="hidden md:block">
            <h1 className="text-3xl md:text-4xl font-bold text-emerald-800">
              Welcome back, {user.name}! 👋
            </h1>
            <p className="text-gray-500 text-sm mt-2">
              {new Date().toLocaleDateString("en-NG", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>

          {/* ATM Card Design */}
          <div className="w-full lg:w-96 h-56 bg-gradient-to-br from-emerald-600 via-emerald-700 to-blue-600 rounded-2xl p-6 shadow-xl border border-emerald-500 relative overflow-hidden">
            {/* Card Background Pattern */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12"></div>

            {/* Card Content */}
            <div className="relative z-10 h-full flex flex-col justify-between text-white">
              {/* Header */}
              <div>
                <p className="text-xs font-semibold opacity-80 tracking-widest">
                  PENNYWISE CARD{" "}
                  <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                    beta
                  </span>
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <span
                    className={`text-lg font-bold tracking-widest ${balance < 0 ? "text-red-500" : ""}`}
                  >
                    {showAmounts ? `₦ ${balance.toFixed(2)}` : "₦ ••••"}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs opacity-80">Balance</span>
                    <button
                      type="button"
                      onClick={() => setShowAmounts((prev) => !prev)}
                      className="w-7 h-7 flex items-center justify-center bg-white/20 rounded-full hover:bg-white/30 transition"
                      aria-label={showAmounts ? "Hide amounts" : "Show amounts"}
                    >
                      {showAmounts ? <WalletEyeIcon /> : <WalletEyeOffIcon />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Middle Info */}
              <div>
                <p className="text-xs opacity-80 mb-1">CARDHOLDER NAME</p>
                <p className="text-lg font-bold tracking-widest uppercase">
                  {user.name}
                </p>
              </div>

              {/* Footer - Income & Expenses */}
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-xs opacity-80 mb-1">Monthly Income</p>
                  <p className="text-sm font-bold text-green-100">
                    {showAmounts ? `₦${monthEarnings.toFixed(2)}` : "₦ ••••"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs opacity-80 mb-1">Monthly Expenses</p>
                  <p className="text-sm font-bold text-red-100">
                    {showAmounts ? `₦${monthExpenses.toFixed(2)}` : "₦ ••••"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WalletBanner;
