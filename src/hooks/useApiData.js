import { useEffect, useMemo, useState } from "react";
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../services/categoryService";
import {
  listEarnings,
  createEarning,
  updateEarning,
  deleteEarning,
} from "../services/earningService";
import {
  listExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from "../services/expenseService";
import {
  listTargets,
  createTarget,
  updateTarget,
  deleteTarget,
} from "../services/targetService";

const toMonthString = (date) => date.toISOString().slice(0, 7);

const startOfMonth = (value) => {
  const [yearStr, monthStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  return new Date(Date.UTC(year, month - 1, 1, 12, 0, 0));
};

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

export const useApiData = ({ accountId, userId }) => {
  const [categories, setCategories] = useState([]);
  const [earnings, setEarnings] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [targets, setTargets] = useState([]);
  const [loading, setLoading] = useState(true);

  const userStorageKey = useMemo(
    () => (userId ? `pennywise:data:user:${userId}` : null),
    [userId],
  );

  const accountStorageKey = useMemo(() => {
    if (accountId) return `pennywise:data:account:${accountId}`;
    if (userId) return `pennywise:data:userdata:${userId}`;
    return null;
  }, [accountId, userId]);

  const range = useMemo(() => {
    const end = new Date();
    const start = new Date();
    start.setMonth(start.getMonth() - 12);
    return { start, end };
  }, []);

  useEffect(() => {
    if (!userStorageKey) return;
    try {
      const cached = JSON.parse(localStorage.getItem(userStorageKey) || "null");
      if (cached?.categories) {
        setCategories(cached.categories || []);
      }
    } catch (error) {
      // ignore cache parse errors
    }
  }, [userStorageKey]);

  useEffect(() => {
    if (!accountStorageKey) return;
    try {
      const cached = JSON.parse(
        localStorage.getItem(accountStorageKey) || "null",
      );
      if (cached) {
        setExpenses(cached.expenses || []);
        setEarnings(cached.earnings || []);
        setTargets(cached.targets || []);
      }
    } catch (error) {
      // ignore cache parse errors
    }
  }, [accountStorageKey]);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const loadData = async () => {
      setLoading(true);
      try {
        const results = await Promise.allSettled([
          listCategories(),
          listExpenses(range.start.toISOString(), range.end.toISOString()),
          listEarnings(range.start.toISOString(), range.end.toISOString()),
          listTargets(),
        ]);

        const categoryResult = results[0];
        const expenseResult = results[1];
        const earningResult = results[2];
        const targetResult = results[3];

        if (categoryResult.status === "fulfilled") {
          const nextCategories = (categoryResult.value || []).map(
            addCategoryDefaults,
          );
          setCategories(nextCategories);
          if (userStorageKey) {
            localStorage.setItem(
              userStorageKey,
              JSON.stringify({ categories: nextCategories }),
            );
          }
        }

        if (expenseResult.status === "fulfilled") {
          const nextExpenses = (expenseResult.value?.content || []).map(
            mapExpense,
          );
          setExpenses(nextExpenses);
          if (accountStorageKey) {
            const cached = JSON.parse(
              localStorage.getItem(accountStorageKey) || "{}",
            );
            localStorage.setItem(
              accountStorageKey,
              JSON.stringify({
                ...cached,
                expenses: nextExpenses,
              }),
            );
          }
        }

        if (earningResult.status === "fulfilled") {
          const nextEarnings = (earningResult.value?.content || []).map(
            mapEarning,
          );
          setEarnings(nextEarnings);
          if (accountStorageKey) {
            const cached = JSON.parse(
              localStorage.getItem(accountStorageKey) || "{}",
            );
            localStorage.setItem(
              accountStorageKey,
              JSON.stringify({
                ...cached,
                earnings: nextEarnings,
              }),
            );
          }
        }

        if (targetResult.status === "fulfilled") {
          const nextTargets = (targetResult.value || []).map(mapTarget);
          setTargets(nextTargets);
          if (accountStorageKey) {
            const cached = JSON.parse(
              localStorage.getItem(accountStorageKey) || "{}",
            );
            localStorage.setItem(
              accountStorageKey,
              JSON.stringify({
                ...cached,
                targets: nextTargets,
              }),
            );
          }
        }
      } catch (error) {
        // keep existing cached state on error
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [accountId, range, userId, userStorageKey, accountStorageKey]);

  const addCategory = async (payload) => {
    const created = await createCategory({
      name: payload.name,
      color: payload.color,
      icon: payload.icon,
    });
    setCategories((prev) => [
      ...prev,
      addCategoryDefaults(created, prev.length),
    ]);
    return created.id;
  };

  const updateCategoryById = async (id, payload) => {
    const updated = await updateCategory(id, {
      name: payload.name,
      color: payload.color,
      icon: payload.icon,
    });
    setCategories((prev) =>
      prev.map((cat, index) =>
        cat.id === id ? addCategoryDefaults(updated, index) : cat,
      ),
    );
    return updated;
  };

  const removeCategory = async (id) => {
    await deleteCategory(id);
    setCategories((prev) => prev.filter((cat) => cat.id !== id));
  };

  const addEarningEntry = async (payload) => {
    const occurredAt = payload.occurredAt
      ? new Date(payload.occurredAt)
      : payload.month
        ? startOfMonth(`${payload.month}-01`)
        : new Date();
    const created = await createEarning({
      accountId,
      amount: payload.amount,
      currency: "NGN",
      note: payload.notes || "",
      occurredAt: occurredAt.toISOString(),
    });
    setEarnings((prev) => [...prev, mapEarning(created)]);
    return created.id;
  };

  const updateEarningEntry = async (id, payload) => {
    const occurredAt = payload.month
      ? startOfMonth(`${payload.month}-01`)
      : new Date(payload.occurredAt || Date.now());
    const updated = await updateEarning(id, {
      accountId,
      amount: payload.amount,
      currency: "NGN",
      note: payload.notes || "",
      occurredAt: occurredAt.toISOString(),
    });
    setEarnings((prev) =>
      prev.map((item) => (item.id === id ? mapEarning(updated) : item)),
    );
  };

  const removeEarning = async (id) => {
    await deleteEarning(id);
    setEarnings((prev) => prev.filter((item) => item.id !== id));
  };

  const addExpenseEntry = async (payload) => {
    const occurredAt = new Date(payload.date || Date.now());
    const created = await createExpense({
      accountId,
      categoryId: payload.categoryId || null,
      amount: payload.amount,
      currency: "NGN",
      note: payload.notes || "",
      occurredAt: occurredAt.toISOString(),
    });
    setExpenses((prev) => [...prev, mapExpense(created)]);
    return created.id;
  };

  const updateExpenseEntry = async (id, payload) => {
    const occurredAt = new Date(payload.date || Date.now());
    const updated = await updateExpense(id, {
      accountId,
      categoryId: payload.categoryId || null,
      amount: payload.amount,
      currency: "NGN",
      note: payload.notes || "",
      occurredAt: occurredAt.toISOString(),
    });
    setExpenses((prev) =>
      prev.map((item) => (item.id === id ? mapExpense(updated) : item)),
    );
  };

  const removeExpense = async (id) => {
    await deleteExpense(id);
    setExpenses((prev) => prev.filter((item) => item.id !== id));
  };

  const addTargetEntry = async (payload) => {
    const created = await createTarget({
      accountId,
      categoryId: payload.categoryId || null,
      period: "MONTHLY",
      amount: payload.amount,
      name: payload.name,
      active: true,
      month: payload.month,
    });
    setTargets((prev) => [...prev, mapTarget(created)]);
    return created.id;
  };

  const updateTargetEntry = async (id, payload) => {
    const updated = await updateTarget(id, {
      accountId,
      categoryId: payload.categoryId || null,
      period: "MONTHLY",
      amount: payload.amount,
      name: payload.name,
      active: payload.active ?? true,
      month: payload.month,
    });
    setTargets((prev) =>
      prev.map((item) => (item.id === id ? mapTarget(updated) : item)),
    );
  };

  const removeTarget = async (id) => {
    await deleteTarget(id);
    setTargets((prev) => prev.filter((item) => item.id !== id));
  };

  return {
    categories,
    earnings,
    expenses,
    targets,
    loading,
    addCategory,
    updateCategory: updateCategoryById,
    deleteCategory: removeCategory,
    addEarning: addEarningEntry,
    updateEarning: updateEarningEntry,
    deleteEarning: removeEarning,
    addExpense: addExpenseEntry,
    updateExpense: updateExpenseEntry,
    deleteExpense: removeExpense,
    addTarget: addTargetEntry,
    updateTarget: updateTargetEntry,
    deleteTarget: removeTarget,
  };
};
