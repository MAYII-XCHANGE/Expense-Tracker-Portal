import React, { useContext } from "react";
import { AppContext } from "../App";
import {
  OverviewIcon,
  EarningsIcon,
  ExpensesIcon,
  CategoriesIcon,
  TargetsIcon,
} from "./Icons";

function Sidebar({ activeSection, onSectionChange, onLogout }) {
  const { user } = useContext(AppContext);

  const menuItems = [
    { id: "overview", label: "Overview", icon: <OverviewIcon /> },
    { id: "earnings", label: "Earnings", icon: <EarningsIcon /> },
    { id: "expenses", label: "Expenses", icon: <ExpensesIcon /> },
    { id: "categories", label: "Categories", icon: <CategoriesIcon /> },
    { id: "targets", label: "Targets", icon: <TargetsIcon /> },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent">
            PennyWise
          </span>
          <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
            beta
          </span>
        </div>
      </div>

      {/* User Profile */}
      <div className="p-6 border-b border-gray-200 bg-emerald-50">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-600 to-emerald-700 flex items-center justify-center font-bold text-white text-lg">
            {user?.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900 truncate">{user?.name}</p>
            <p className="text-sm text-gray-600 truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 p-6 space-y-2 overflow-y-auto">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
          Dashboard
        </p>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onSectionChange(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
              activeSection === item.id
                ? "bg-emerald-100 border-l-2 border-emerald-600 text-emerald-900 font-semibold"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            }`}
          >
            <span className="text-current">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-6 border-t border-gray-200">
        <button
          onClick={onLogout}
          className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-semibold flex items-center justify-center gap-2"
        >
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
