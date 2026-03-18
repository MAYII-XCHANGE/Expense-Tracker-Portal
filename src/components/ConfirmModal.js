import React from "react";
import Modal from "./Modal";

function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmColor = "bg-red-600 hover:bg-red-700 text-white",
}) {
  if (!open) return null;
  return (
    <Modal isOpen={open} onClose={onClose}>
      <h2 className="text-xl font-bold text-gray-900 mb-4">{title}</h2>
      <p className="mb-6 text-gray-700">{message}</p>
      <div className="flex gap-4 justify-end">
        <button
          className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg font-semibold"
          onClick={onClose}
        >
          {cancelText}
        </button>
        <button
          className={`px-6 py-2 rounded-lg font-semibold ${confirmColor}`}
          onClick={onConfirm}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}

export default ConfirmModal;
