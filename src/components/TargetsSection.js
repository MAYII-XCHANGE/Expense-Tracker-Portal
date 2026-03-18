import React, { useState, useContext } from "react";
import { AppContext } from "../App";
import Modal from "./Modal";
import ConfirmModal from "./ConfirmModal";
import { EditIcon, TrashIcon } from "./Icons";
import toaster from "../utils/toaster";

function TargetsSection({ user }) {
  const { data, apiOperations } = useContext(AppContext);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formData, setFormData] = useState({
    categoryId: "",
    amount: "",
    name: "",
    month: "",
  });

  const earnings = data.earnings[user.id] || [];
  const expenses = data.expenses[user.id] || [];
  const categories = data.categories[user.id] || [];
  const targets = data.targets[user.id] || [];
  const currentMonth = new Date().toISOString().slice(0, 7);
  const getLatestMonth = (items) => {
    const months = items
      .map((item) => item.month)
      .filter(Boolean)
      .sort();
    return months.length ? months.at(-1) : null;
  };

  const displayMonth = currentMonth;

  const sumEarningsForMonth = (month) =>
    earnings
      .filter((e) => e.month === month)
      .reduce((sum, e) => sum + e.amount, 0);

  const monthEarnings = sumEarningsForMonth(displayMonth);

  const monthTargets = targets.filter((t) => t.month === currentMonth);
  const usedCategoryIds = new Set(
    monthTargets.map((t) => String(t.categoryId)),
  );

  const openModal = (target = null) => {
    if (target) {
      setEditingId(target.id);
      setFormData({
        categoryId: target.categoryId,
        amount: target.amount.toString(),
        name: target.name,
        month: target.month,
      });
    } else {
      setEditingId(null);
      const firstAvailable = categories.find(
        (cat) => !usedCategoryIds.has(String(cat.id)),
      );
      setFormData({
        categoryId: firstAvailable?.id || "",
        amount: "",
        name: "",
        month: displayMonth,
      });
    }
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formData.categoryId || !formData.amount || !formData.name) {
      toaster.error("Please fill in all fields");
      return;
    }

    const amount = parseFloat(formData.amount);

    const existingTarget = monthTargets.find(
      (t) => String(t.categoryId) === String(formData.categoryId),
    );
    if (existingTarget && String(existingTarget.id) !== String(editingId)) {
      toaster.error("A target already exists for that category this month");
      return;
    }

    const targetMonth = currentMonth;
    const earningsForMonth = sumEarningsForMonth(targetMonth);

    if (earningsForMonth > 0 && amount > earningsForMonth) {
      toaster.error("Target amount cannot exceed your monthly earnings");
      return;
    }

    try {
      const promise = editingId
        ? apiOperations.updateTarget(editingId, {
            categoryId: formData.categoryId,
            amount,
            name: formData.name,
            month: currentMonth,
          })
        : apiOperations.addTarget({
            categoryId: formData.categoryId,
            amount,
            name: formData.name,
            month: currentMonth,
          });

      toaster.promise(promise, {
        loading: editingId ? "Updating target..." : "Creating target...",
        success: editingId ? "Target updated" : "Target created",
        error: (err) => err?.response?.data?.message || "Failed to save target",
      });

      await promise;

      setShowModal(false);
    } catch (error) {
      console.error("Error saving target:", error);
    }
  };

  const handleDelete = (target) => {
    setDeleteTarget(target);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const promise = apiOperations.deleteTarget(deleteTarget.id);
      toaster.promise(promise, {
        loading: "Deleting target...",
        success: "Target deleted",
        error: "Failed to delete target",
      });
      await promise;
      setShowDeleteModal(false);
      setDeleteTarget(null);
    } catch (error) {
      console.error("Error deleting target:", error);
      toaster.error("Failed to delete target");
    }
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Budget Targets</h2>
        <button
          className="px-6 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-xl"
          onClick={() => openModal()}
        >
          + New Target
        </button>
      </div>

      <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
        <span className="text-gray-700">
          Monthly Earnings:{" "}
          <strong className="text-green-600">
            ₦{monthEarnings.toFixed(2)}
          </strong>
        </span>
      </div>

      {monthTargets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="mb-4 flex justify-center">
            <svg
              viewBox="0 0 96 96"
              className="h-20 w-20 text-emerald-600"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="48" cy="48" r="26" />
              <circle cx="48" cy="48" r="12" />
              <circle cx="48" cy="48" r="3" fill="currentColor" stroke="none" />
            </svg>
          </div>
          <p className="text-gray-600 mb-6">
            No budget targets set for this month. Create one to track your
            spending!
          </p>
          <button
            className="px-6 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-xl"
            onClick={() => openModal()}
          >
            Set First Target
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {monthTargets.map((target) => {
            const spent = expenses
              .filter(
                (e) =>
                  String(e.categoryId) === String(target.categoryId) &&
                  e.month === currentMonth,
              )
              .reduce((sum, e) => sum + e.amount, 0);
            const percentage = Math.min((spent / target.amount) * 100, 100);
            const isOver = spent > target.amount;
            const category = categories.find((c) => c.id === target.categoryId);

            return (
              <div
                key={target.id}
                className="bg-white border border-gray-200 rounded-lg p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    <div className="flex flex-col">
                      <span className="text-lg font-semibold text-gray-900">
                        {target.name}
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 mt-1 text-xs font-semibold text-gray-600 bg-gray-100 border border-gray-200 rounded-full">
                        {category?.name || "Uncategorized"}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      className="p-2 hover:bg-gray-100 rounded transition text-lg"
                      onClick={() => openModal(target)}
                      title="Edit"
                    >
                      <EditIcon />
                    </button>
                    <button
                      className="p-2 hover:bg-red-100 rounded transition text-lg"
                      onClick={() => handleDelete(target)}
                      title="Delete"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span
                      className={`font-semibold ${isOver ? "text-red-600" : "text-emerald-600"}`}
                    >
                      ₦{spent.toFixed(2)}
                    </span>
                    <span className="text-gray-600 text-sm">
                      of ₦{target.amount.toFixed(2)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        isOver ? "bg-red-600" : "bg-emerald-600"
                      }`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-gray-600 text-sm">
                      {percentage.toFixed(0)}% used
                    </span>
                    {isOver && (
                      <span className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded">
                        OVER BUDGET
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {editingId ? "Edit Target" : "Create Budget Target"}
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
            className="w-full px-4 py-2 bg-white text-gray-900 rounded-lg border border-gray-300 focus:border-emerald-500 focus:outline-none transition-colors"
          >
            <option value="">Select a category</option>
            {categories.map((cat) => {
              const disabled =
                usedCategoryIds.has(String(cat.id)) &&
                String(cat.id) !== String(formData.categoryId);
              return (
                <option key={cat.id} value={cat.id} disabled={disabled}>
                  {cat.icon} {cat.name}
                  {disabled ? " (already has target)" : ""}
                </option>
              );
            })}
          </select>
        </div>
        <div className="mb-4">
          <label className="block text-gray-900 mb-2 font-semibold">
            Target Amount (₦) *
          </label>
          <input
            type="number"
            value={formData.amount}
            onChange={(e) =>
              setFormData({ ...formData, amount: e.target.value })
            }
            placeholder="500.00"
            step="0.01"
            min="0"
            max={monthEarnings}
            className="w-full px-4 py-2 bg-white text-gray-900 rounded-lg border border-gray-300 focus:border-emerald-500 focus:outline-none transition-colors"
          />
          {monthEarnings && (
            <small className="text-gray-600">
              Max: ₦{monthEarnings.toFixed(2)}
            </small>
          )}
        </div>
        <div className="mb-6">
          <label className="block text-gray-900 mb-2 font-semibold">
            Target Name (with emoji) *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Food Limit 🍔"
            className="w-full px-4 py-2 bg-white text-gray-900 rounded-lg border border-gray-300 focus:border-emerald-500 focus:outline-none transition-colors"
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
            className="px-6 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-xl"
            onClick={handleSave}
          >
            {editingId ? "Update" : "Create"} Target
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
        title="Delete target?"
        message={
          deleteTarget
            ? `This will remove ${deleteTarget.name || "this target"}.`
            : "This will remove the target."
        }
        confirmText="Delete"
      />
    </div>
  );
}

export default TargetsSection;
