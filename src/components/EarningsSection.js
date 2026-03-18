import React, { useState, useContext } from "react";
import { AppContext } from "../App";
import Modal from "./Modal";
import ConfirmModal from "./ConfirmModal";
import { TrashIcon } from "./Icons";
import toaster from "../utils/toaster";

function EarningsSection({ user }) {
  const { data, apiOperations } = useContext(AppContext);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formData, setFormData] = useState({ amount: "", notes: "" });
  const [expandedMonth, setExpandedMonth] = useState(null);

  const earnings = data.earnings[user.id] || [];

  const currentDate = new Date();
  const currentMonth = `${currentDate.getFullYear()}-${String(
    currentDate.getMonth() + 1,
  ).padStart(2, "0")}`;

  const openModal = () => {
    setFormData({ amount: "", notes: "" });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formData.amount) {
      toaster.error("Please enter an amount");
      return;
    }

    try {
      // Always create a new earning entry, don't combine them
      const promise = apiOperations.addEarning({
        month: currentMonth,
        amount: parseFloat(formData.amount),
        notes: formData.notes?.trim() || "",
        timestamp: Date.now(),
        occurredAt: new Date().toISOString(),
      });

      toaster.promise(promise, {
        loading: "Saving earnings...",
        success: "Earnings saved",
        error: "Failed to save earnings",
      });

      await promise;

      setShowModal(false);
      setFormData({ amount: "", notes: "" });
    } catch (error) {
      console.error("Error saving earning:", error);
      toaster.error("Failed to save earnings");
    }
  };

  const handleDelete = (earning) => {
    setDeleteTarget(earning);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const promise = apiOperations.deleteEarning(deleteTarget.id);
      toaster.promise(promise, {
        loading: "Deleting earnings...",
        success: "Earnings deleted",
        error: "Failed to delete earnings",
      });
      await promise;
      setShowDeleteModal(false);
      setDeleteTarget(null);
    } catch (error) {
      console.error("Error deleting earning:", error);
      toaster.error("Failed to delete earnings");
    }
  };

  const totalEarnings = earnings.reduce((sum, e) => sum + e.amount, 0);

  // Group earnings by month
  const groupedByMonth = earnings.reduce((acc, earning) => {
    if (!acc[earning.month]) {
      acc[earning.month] = [];
    }
    acc[earning.month].push(earning);
    return acc;
  }, {});

  // Sort months in descending order
  const sortedMonths = Object.keys(groupedByMonth).sort().reverse();

  // Calculate total per month
  const monthTotals = {};
  Object.keys(groupedByMonth).forEach((month) => {
    monthTotals[month] = groupedByMonth[month].reduce(
      (sum, e) => sum + e.amount,
      0,
    );
  });

  const getMonthLabel = (monthStr) => {
    const [year, month] = monthStr.split("-");
    const monthName = new Date(Number(year), Number(month) - 1).toLocaleString(
      "en-US",
      { month: "long" },
    );
    return `${monthName} ${year}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Earnings</h2>
          <p className="text-gray-600 mt-2">
            Total yearly earnings:{" "}
            <strong className="text-green-600">
              ₦{totalEarnings.toFixed(2)}
            </strong>
          </p>
        </div>
        <button
          onClick={openModal}
          className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
        >
          + Add Earnings
        </button>
      </div>

      {earnings.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
          <div className="mb-4 flex justify-center">
            <svg
              viewBox="0 0 96 96"
              className="h-20 w-20 text-green-600"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="18" y="46" width="10" height="20" rx="2" />
              <rect x="36" y="38" width="10" height="28" rx="2" />
              <rect x="54" y="30" width="10" height="36" rx="2" />
              <path d="M16 28l16-8 14 6 18-14" />
            </svg>
          </div>
          <p className="text-gray-600 mb-6">
            No earnings recorded yet. Add your first income!
          </p>
          <button
            onClick={openModal}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
          >
            Record Earnings
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {sortedMonths.map((month) => (
            <div
              key={month}
              className="bg-white border border-gray-200 rounded-lg overflow-hidden"
            >
              {/* Month Header (Accordion Trigger) */}
              <button
                onClick={() =>
                  setExpandedMonth(expandedMonth === month ? null : month)
                }
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4 flex-1 text-left">
                  <span
                    className={`text-xl transition-transform duration-300 ${
                      expandedMonth === month ? "rotate-180" : ""
                    }`}
                  >
                    ▼
                  </span>
                  <div>
                    <p className="font-semibold text-gray-900">
                      {getMonthLabel(month)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {groupedByMonth[month].length} earning
                      {groupedByMonth[month].length !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
                <p className="text-2xl font-bold text-green-600">
                  ₦{monthTotals[month].toFixed(2)}
                </p>
              </button>

              {/* Earnings List (Accordion Content) */}
              {expandedMonth === month && (
                <div className="bg-gray-50 border-t border-gray-200 p-4 space-y-2">
                  {groupedByMonth[month]
                    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
                    .map((earning, idx, arr) => (
                      <div
                        key={earning.id}
                        className="bg-white rounded-lg p-4 flex items-center justify-between hover:shadow-sm transition-shadow group"
                      >
                        <div className="flex-1">
                          <p className="text-gray-600 text-sm font-medium">
                            Entry {arr.length - idx}
                          </p>
                          {earning.timestamp && (
                            <p className="text-gray-500 text-xs">
                              {new Date(earning.timestamp).toLocaleDateString(
                                "en-US",
                                {
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                },
                              )}
                            </p>
                          )}
                          {earning.notes && (
                            <p className="text-gray-700 text-xs mt-1">
                              {earning.notes}
                            </p>
                          )}
                        </div>

                        <p className="text-lg font-bold text-green-600 mr-4">
                          ₦{earning.amount.toFixed(2)}
                        </p>

                        <button
                          onClick={() => handleDelete(earning)}
                          className="p-2 opacity-0 group-hover:opacity-100 hover:bg-red-100 rounded-lg text-red-600 hover:text-red-700 transition-all"
                          title="Delete"
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Add Monthly Earnings
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Month
            </label>
            <input
              type="month"
              value={currentMonth}
              readOnly
              className="w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-900 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Amount (₦)
            </label>
            <input
              type="number"
              value={formData.amount}
              onChange={(e) =>
                setFormData({ ...formData, amount: e.target.value })
              }
              step="0.01"
              min="0"
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Notes (optional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              rows={3}
              placeholder="Add a short note about this earning..."
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6 justify-end">
          <button
            onClick={() => setShowModal(false)}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold"
          >
            Save Earnings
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
        title="Delete earning?"
        message={
          deleteTarget
            ? `This will remove the earning of ₦${Number(deleteTarget.amount || 0).toFixed(2)}.`
            : "This will remove the earning."
        }
        confirmText="Delete"
      />
    </div>
  );
}

export default EarningsSection;
