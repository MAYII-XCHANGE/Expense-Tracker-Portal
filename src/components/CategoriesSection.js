import React, { useState, useContext } from "react";
import { AppContext } from "../App";
import Modal from "./Modal";
import { EditIcon, TrashIcon } from "./Icons";
import toaster from "../utils/toaster";

function CategoriesSection({ user }) {
  const { data, apiOperations } = useContext(AppContext);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    color: "#FF6B6B",
    icon: "🏷️",
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const categories = (data.categories[user.id] || [])
    .slice()
    .sort((a, b) => (b.id || 0) - (a.id || 0));

  const openModal = (category = null) => {
    if (category) {
      setEditingId(category.id);
      setFormData({
        name: category.name,
        color: category.color,
        icon: category.icon,
      });
    } else {
      setEditingId(null);
      setFormData({ name: "", color: "#FF6B6B", icon: "🏷️" });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
  };

  const handleSave = async () => {
    const trimmedName = formData.name.trim();
    if (!trimmedName) {
      toaster.error("Please enter a category name");
      return;
    }
    const isDuplicate = categories.some((cat) => {
      if (editingId && cat.id === editingId) return false;
      return cat.name?.trim().toLowerCase() === trimmedName.toLowerCase();
    });
    if (isDuplicate) {
      toaster.error("Category name already exists");
      return;
    }

    try {
      const promise = editingId
        ? apiOperations.updateCategory(editingId, {
            ...formData,
            name: trimmedName,
          })
        : apiOperations.addCategory({
            ...formData,
            name: trimmedName,
          });

      toaster.promise(promise, {
        loading: editingId ? "Updating category..." : "Creating category...",
        success: editingId ? "Category updated" : "Category created",
        error: (err) =>
          err?.response?.data?.message || "Failed to save category",
      });

      await promise;
      closeModal();
    } catch (error) {
      console.error("Error saving category:", error);
    }
  };

  const openDeleteModal = (category) => {
    setDeleteTarget(category);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget || !selectedCategory) {
      toaster.error("Please select a category to move expenses to");
      return;
    }

    try {
      // Migrate expenses to the selected category
      const expensesToMigrate = (data.expenses[user.id] || []).filter(
        (exp) => exp.categoryId === deleteTarget.id,
      );

      const migratePromise = Promise.all(
        expensesToMigrate.map((expense) =>
          apiOperations.updateExpense(expense.id, {
            ...expense,
            categoryId: selectedCategory,
          }),
        ),
      );

      toaster.promise(migratePromise, {
        loading: "Reassigning expenses...",
        success: "Expenses reassigned",
        error: "Failed to reassign expenses",
      });

      await migratePromise;

      // Delete the category
      const deletePromise = apiOperations.deleteCategory(deleteTarget.id);
      toaster.promise(deletePromise, {
        loading: "Deleting category...",
        success: "Category deleted",
        error: "Failed to delete category",
      });
      await deletePromise;

      setShowDeleteModal(false);
      setDeleteTarget(null);
      setSelectedCategory(null);
    } catch (error) {
      console.error("Error deleting category:", error);
      toaster.error("Failed to delete category");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Categories</h2>
        <button
          onClick={() => openModal()}
          className="px-6 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-xl"
        >
          + New Category
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
          <div className="mb-4 flex justify-center">
            <svg
              viewBox="0 0 96 96"
              className="h-20 w-20 text-emerald-500"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M10 30h30l8 8h38a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V36a6 6 0 0 1 6-6z" />
            </svg>
          </div>
          <p className="text-gray-600 mb-6">
            No categories yet. Create one to get started!
          </p>
          <button
            onClick={() => openModal()}
            className="px-6 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            Create First Category
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => (
            <div
              key={category.id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow group"
            >
              <div className="flex justify-between items-start mb-4">
                <span className="text-4xl">{category.icon}</span>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openModal(category)}
                    className="p-2 hover:bg-emerald-100 rounded-lg text-emerald-600 hover:text-emerald-700 transition-colors"
                    title="Edit"
                  >
                    <EditIcon />
                  </button>
                  <button
                    onClick={() => openDeleteModal(category)}
                    className="p-2 hover:bg-red-100 rounded-lg text-red-600 hover:text-red-700 transition-colors"
                    title="Delete"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                {category.name}
              </h3>
              <div
                className="h-3 rounded-full"
                style={{ backgroundColor: category.color }}
              ></div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={showModal} onClose={closeModal}>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {editingId ? "Edit Category" : "Create Category"}
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Category Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="e.g., Groceries"
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:border-emerald-500 focus:outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Emoji Icon
            </label>
            <input
              type="text"
              value={formData.icon}
              onChange={(e) =>
                setFormData({ ...formData, icon: e.target.value })
              }
              maxLength="2"
              placeholder="🏷️"
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:border-emerald-500 focus:outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Color
            </label>
            <input
              type="color"
              value={formData.color}
              onChange={(e) =>
                setFormData({ ...formData, color: e.target.value })
              }
              className="w-12 h-10 rounded-lg cursor-pointer"
            />
          </div>
        </div>
        <div className="flex gap-3 mt-6 justify-end">
          <button
            onClick={closeModal}
            className="px-6 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-semibold transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            {editingId ? "Update" : "Create"}
          </button>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)}>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Delete Category
        </h2>
        {(() => {
          const expensesInCategory = (data.expenses[user.id] || []).filter(
            (exp) => exp.categoryId === deleteTarget?.id,
          );
          if (expensesInCategory.length > 0) {
            return (
              <>
                <p className="text-gray-700 mb-4">
                  Moving{" "}
                  <strong className="text-emerald-600">
                    {deleteTarget?.name}
                  </strong>{" "}
                  to another category will transfer all its expenses.
                </p>
                <div className="mb-4">
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Select where to move expenses:
                  </label>
                  <select
                    value={selectedCategory || ""}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:border-emerald-500 focus:outline-none transition-colors"
                  >
                    <option value="">-- Select a category --</option>
                    {categories
                      .filter((c) => c.id !== deleteTarget?.id)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.icon} {c.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    className="px-6 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmDelete}
                    className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
                  >
                    Delete & Move Expenses
                  </button>
                </div>
              </>
            );
          } else {
            return (
              <>
                <p className="text-gray-700 mb-4">
                  Are you sure you want to delete{" "}
                  <strong className="text-emerald-600">
                    {deleteTarget?.name}
                  </strong>
                  ?
                </p>
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    className="px-6 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={async () => {
                      await apiOperations.deleteCategory(deleteTarget.id);
                      setShowDeleteModal(false);
                    }}
                    className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
                  >
                    Delete Category
                  </button>
                </div>
              </>
            );
          }
        })()}
      </Modal>
    </div>
  );
}

export default CategoriesSection;
