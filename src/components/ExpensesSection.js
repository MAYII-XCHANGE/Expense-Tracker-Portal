import React, { useState, useContext, useRef } from "react";
import html2pdf from "html2pdf.js";
import { AppContext } from "../App";
import Modal from "./Modal";
import ConfirmModal from "./ConfirmModal";
import { EditIcon, TrashIcon } from "./Icons";
import toaster from "../utils/toaster";

function ExpensesSection({ user }) {
  const { data, apiOperations } = useContext(AppContext);
  const [showModal, setShowModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    categoryId: "",
    amount: "",
    notes: "",
    date: "",
  });
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [filterMonth, setFilterMonth] = useState(
    new Date().toISOString().slice(0, 7),
  );
  const [filterCategory, setFilterCategory] = useState("all");
  const [warningTarget, setWarningTarget] = useState(null);
  const pendingExpenseRef = useRef(null);

  const expenses = data.expenses[user.id] || [];
  const categories = data.categories[user.id] || [];
  const targets = data.targets[user.id] || [];
  const currentDate = new Date().toISOString().split("T")[0];
  const currentMonthStart = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1,
  )
    .toISOString()
    .split("T")[0];

  const filteredExpenses = expenses.filter((exp) => {
    const monthMatch = exp.month === filterMonth;
    const categoryMatch =
      filterCategory === "all" ||
      String(exp.categoryId) === String(filterCategory);
    return monthMatch && categoryMatch;
  });

  const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  const openModal = (expense = null) => {
    if (expense) {
      setEditingId(expense.id);
      setFormData({
        categoryId: expense.categoryId,
        amount: expense.amount.toString(),
        notes: expense.notes,
        date: expense.date,
      });
    } else {
      setEditingId(null);
      setFormData({
        categoryId: categories[0]?.id || "",
        amount: "",
        notes: "",
        date: new Date().toISOString().split("T")[0],
      });
    }
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formData.categoryId || !formData.amount || !formData.date) {
      toaster.error("Please fill in all required fields");
      return;
    }

    if (new Date(formData.date) > new Date()) {
      toaster.error("Cannot add expenses for future dates");
      return;
    }

    if (formData.date.slice(0, 7) !== currentDate.slice(0, 7)) {
      toaster.error("Expenses can only be added within the current month");
      return;
    }

    const month = formData.date.slice(0, 7);
    const amount = parseFloat(formData.amount);

    // Check if this expense exceeds any target
    const exceededTarget = targets.find((target) => {
      if (target.categoryId !== formData.categoryId || target.month !== month)
        return false;
      const currentSpent = filteredExpenses
        .filter((e) => e.categoryId === formData.categoryId && !editingId)
        .reduce((sum, e) => sum + e.amount, 0);
      return currentSpent + amount > target.amount;
    });

    if (exceededTarget) {
      // Store the pending expense in a ref
      pendingExpenseRef.current = {
        id: editingId || `exp${Date.now()}`,
        categoryId: formData.categoryId,
        amount,
        notes: formData.notes,
        date: formData.date,
        month,
        editing: !!editingId,
      };
      setWarningTarget(exceededTarget);
      setShowWarningModal(true);
      return;
    }

    // No warning, add expense immediately
    saveExpense({
      id: editingId || `exp${Date.now()}`,
      categoryId: formData.categoryId,
      amount,
      notes: formData.notes,
      date: formData.date,
      month,
      editing: !!editingId,
    });
  };

  const saveExpense = async (expense) => {
    try {
      const promise = expense.editing
        ? apiOperations.updateExpense(editingId, {
            categoryId: expense.categoryId,
            amount: expense.amount,
            notes: expense.notes,
            date: expense.date,
            month: expense.month,
          })
        : apiOperations.addExpense({
            categoryId: expense.categoryId,
            amount: expense.amount,
            notes: expense.notes,
            date: expense.date,
            month: expense.month,
          });

      toaster.promise(promise, {
        loading: expense.editing ? "Updating expense..." : "Saving expense...",
        success: expense.editing ? "Expense updated" : "Expense saved",
        error: "Failed to save expense",
      });

      await promise;
      setShowModal(false);
      setShowWarningModal(false);
      pendingExpenseRef.current = null;
    } catch (error) {
      console.error("Error saving expense:", error);
      toaster.error("Failed to save expense");
    }
  };

  const handleDelete = (expense) => {
    setDeleteTarget(expense);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const promise = apiOperations.deleteExpense(deleteTarget.id);
      toaster.promise(promise, {
        loading: "Deleting expense...",
        success: "Expense deleted",
        error: "Failed to delete expense",
      });
      await promise;
      setShowDeleteModal(false);
      setDeleteTarget(null);
    } catch (error) {
      console.error("Error deleting expense:", error);
      toaster.error("Failed to delete expense");
    }
  };

  const exportToCSV = () => {
    const headers = ["Date", "Category", "Amount", "Notes"];
    const rows = filteredExpenses.map((exp) => {
      const cat = categories.find((c) => c.id === exp.categoryId);
      return [exp.date, cat?.name || "", exp.amount, exp.notes];
    });

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `expenses-${filterMonth}.csv`;
    a.click();
  };

  const exportToPDF = () => {
    try {
      const headers = ["Date", "Category", "Amount", "Notes"];
      const rows = filteredExpenses.map((exp) => {
        const cat = categories.find((c) => c.id === exp.categoryId);
        return [exp.date, cat?.name || "", exp.amount, exp.notes || ""];
      });

      const wrapper = document.createElement("div");
      wrapper.style.padding = "16px";
      wrapper.innerHTML = `
        <div style="font-family: Arial, sans-serif;">
          <h2 style="margin: 0 0 12px 0;">Expenses (${filterMonth})</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr>
                ${headers
                  .map(
                    (h) =>
                      `<th style="border: 1px solid #e5e7eb; padding: 8px; text-align: left; background: #f9fafb;">${h}</th>`,
                  )
                  .join("")}
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (row) => `
                    <tr>
                      ${row
                        .map(
                          (cell) =>
                            `<td style="border: 1px solid #e5e7eb; padding: 8px;">${String(cell)}</td>`,
                        )
                        .join("")}
                    </tr>`,
                )
                .join("")}
            </tbody>
          </table>
        </div>
      `;
      document.body.appendChild(wrapper);

      html2pdf()
        .from(wrapper)
        .set({
          margin: 10,
          filename: `expenses-${filterMonth}.pdf`,
          html2canvas: { scale: 2 },
          jsPDF: { unit: "pt", format: "a4", orientation: "portrait" },
        })
        .save()
        .finally(() => {
          document.body.removeChild(wrapper);
        });
    } catch (error) {
      console.error("PDF export failed:", error);
      toaster.error("PDF download failed. Please try CSV instead.");
    }
  };

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Expenses</h2>
        <button
          className="w-full md:w-auto px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
          onClick={() => openModal()}
        >
          + Add Expense
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <input
          type="month"
          value={filterMonth}
          onChange={(e) => setFilterMonth(e.target.value)}
          className="w-full md:w-auto px-4 py-2 bg-white text-gray-900 rounded-lg border border-gray-300 focus:border-red-500 focus:outline-none"
        />
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="w-full md:w-auto px-4 py-2 bg-white text-gray-900 rounded-lg border border-gray-300 focus:border-red-500 focus:outline-none"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.icon} {cat.name}
            </option>
          ))}
        </select>
        {filteredExpenses.length > 0 && (
          <>
            <button
              className="w-full md:w-auto px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold"
              onClick={() => setShowDownloadModal(true)}
            >
              📥 download
            </button>
            <Modal
              isOpen={showDownloadModal}
              onClose={() => setShowDownloadModal(false)}
            >
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Download Expenses
              </h2>
              <p className="text-gray-600 mb-6">
                Choose a format for your export.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowDownloadModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    exportToCSV();
                    setShowDownloadModal(false);
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold"
                >
                  Download CSV
                </button>
                <button
                  onClick={() => {
                    exportToPDF();
                    setShowDownloadModal(false);
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  Download PDF
                </button>
              </div>
            </Modal>
          </>
        )}
      </div>

      {filteredExpenses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="mb-4 flex justify-center">
            <svg
              viewBox="0 0 96 96"
              className="h-20 w-20 text-red-500"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="14" y="26" width="68" height="44" rx="6" />
              <rect x="20" y="36" width="56" height="6" rx="3" />
              <rect x="20" y="50" width="24" height="8" rx="2" />
            </svg>
          </div>
          <p className="text-gray-600">No expenses for this period.</p>
        </div>
      ) : (
        <>
          <div className="mb-6">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <span className="text-gray-700 block mb-2">Total Expenses</span>
              <span className="text-3xl font-bold text-red-600">
                ₦{totalExpenses.toFixed(2)}
              </span>
            </div>
          </div>
          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {filteredExpenses
              .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
              .map((expense) => {
                const cat = categories.find((c) => c.id === expense.categoryId);
                return (
                  <div
                    key={expense.id}
                    className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">
                        {new Date(
                          expense.timestamp || expense.date,
                        ).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}{" "}
                        <span className="text-xs text-gray-500">
                          {new Date(
                            expense.timestamp || expense.date,
                          ).toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </span>
                      <span className="text-sm font-semibold text-red-600">
                        ₦{expense.amount.toFixed(2)}
                      </span>
                    </div>
                    <div className="mb-2">
                      <span className="inline-block px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs">
                        {cat?.icon} {cat?.name}
                      </span>
                    </div>
                    {expense.notes && (
                      <div className="text-sm text-gray-600 mb-3">
                        {expense.notes}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <button
                        className="flex-1 py-2 border border-gray-200 rounded-lg text-lg"
                        onClick={() => openModal(expense)}
                        title="Edit"
                      >
                        <EditIcon />
                      </button>
                      <button
                        className="flex-1 py-2 border border-red-200 text-red-600 rounded-lg text-lg"
                        onClick={() => handleDelete(expense)}
                        title="Delete"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Desktop table */}
          <div className="overflow-x-auto hidden md:block">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Notes
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses
                  .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
                  .map((expense) => {
                    const cat = categories.find(
                      (c) => c.id === expense.categoryId,
                    );
                    return (
                      <tr
                        key={expense.id}
                        className="border-b border-gray-200 hover:bg-gray-50 transition"
                      >
                        <td className="px-6 py-3 text-gray-700">
                          {new Date(
                            expense.timestamp || expense.date,
                          ).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}{" "}
                          <span className="text-xs text-gray-500">
                            {new Date(
                              expense.timestamp || expense.date,
                            ).toLocaleTimeString("en-US", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </td>
                        <td className="px-6 py-3">
                          <span className="inline-block px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                            {cat?.icon} {cat?.name}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-gray-700">
                          ₦{expense.amount.toFixed(2)}
                        </td>
                        <td className="px-6 py-3 text-gray-600 text-sm">
                          {expense.notes}
                        </td>
                        <td className="px-6 py-3 flex gap-2">
                          <button
                            className="p-2 hover:bg-gray-100 rounded transition text-lg"
                            onClick={() => openModal(expense)}
                            title="Edit"
                          >
                            <EditIcon />
                          </button>
                          <button
                            className="p-2 hover:bg-red-100 rounded transition text-lg"
                            onClick={() => handleDelete(expense)}
                            title="Delete"
                          >
                            <TrashIcon />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Expense Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {editingId ? "Edit Expense" : "Add Expense"}
        </h2>
        <div className="mb-4">
          <label className="block text-gray-900 mb-2 font-semibold">
            Category *
          </label>
          <select
            value={formData.categoryId}
            onChange={(e) =>
              setFormData({ ...formData, categoryId: e.target.value })
            }
            className="w-full px-4 py-2 bg-white text-gray-900 rounded-lg border border-gray-300 focus:border-red-500 focus:outline-none"
          >
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>
        </div>
        <div className="mb-4">
          <label className="block text-gray-900 mb-2 font-semibold">
            Amount (₦) *
          </label>
          <input
            type="number"
            value={formData.amount}
            onChange={(e) =>
              setFormData({ ...formData, amount: e.target.value })
            }
            placeholder="0.00"
            step="0.01"
            min="0"
            className="w-full px-4 py-2 bg-white text-gray-900 rounded-lg border border-gray-300 focus:border-red-500 focus:outline-none"
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-900 mb-2 font-semibold">
            Date *
          </label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            min={currentMonthStart}
            max={currentDate}
            className="w-full px-4 py-2 bg-white text-gray-900 rounded-lg border border-gray-300 focus:border-red-500 focus:outline-none"
          />
        </div>
        <div className="mb-6">
          <label className="block text-gray-900 mb-2 font-semibold">
            Notes
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) =>
              setFormData({ ...formData, notes: e.target.value })
            }
            placeholder="Add notes..."
            rows="3"
            className="w-full px-4 py-2 bg-white text-gray-900 rounded-lg border border-gray-300 focus:border-red-500 focus:outline-none"
          />
        </div>
        <div className="flex gap-4 justify-end">
          <button
            className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg font-semibold"
            onClick={() => setShowModal(false)}
          >
            Cancel
          </button>
          <button
            className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold"
            onClick={handleSave}
          >
            {editingId ? "Update" : "Add"} Expense
          </button>
        </div>
      </Modal>

      <ConfirmModal
        open={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        title="Delete expense?"
        message={
          deleteTarget
            ? `This will remove the expense of ₦${Number(deleteTarget.amount || 0).toFixed(2)}.`
            : "This will remove the expense."
        }
        confirmText="Delete"
      />

      {/* Warning Modal */}
      <Modal
        isOpen={showWarningModal}
        onClose={() => setShowWarningModal(false)}
      >
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          ⚠️ Budget Target Warning
        </h2>
        <p className="text-gray-700 mb-2">
          This expense will exceed your budget target:{" "}
          <strong className="text-orange-600">{warningTarget?.name}</strong>
        </p>
        <p className="text-gray-700 mb-6">
          Target amount: ₦{warningTarget?.amount.toFixed(2)}
        </p>
        <div className="flex gap-4 justify-end">
          <button
            className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg font-semibold"
            onClick={() => setShowWarningModal(false)}
          >
            Cancel
          </button>
          <button
            className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold"
            onClick={() => {
              if (pendingExpenseRef.current) {
                saveExpense(pendingExpenseRef.current);
              } else {
                setShowWarningModal(false);
              }
            }}
          >
            Continue Anyway
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default ExpensesSection;
