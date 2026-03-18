import React, { useContext, useEffect, useMemo, useState } from "react";
import { AppContext } from "../App";
import toaster from "../utils/toaster";

const QUIZ_STEPS = ["Goals", "Habits", "Categories"];

const FINANCE_GOALS = [
  {
    id: "save_more",
    label: "Save more each month",
    description: "Build a steady savings habit",
  },
  {
    id: "track_spending",
    label: "Track everyday spending",
    description: "Stay on top of where money goes",
  },
  {
    id: "pay_debt",
    label: "Reduce debt",
    description: "Tackle outstanding balances",
  },
  {
    id: "grow_income",
    label: "Grow my income",
    description: "Find room for earnings and side income",
  },
];

const FINANCE_HABITS = [
  {
    id: "weekly_review",
    label: "Weekly check-ins",
    description: "Review spending once a week",
  },
  {
    id: "monthly_review",
    label: "Monthly budget review",
    description: "Deep dive at month end",
  },
  {
    id: "alerts",
    label: "Spending alerts",
    description: "Get nudges when you overspend",
  },
  {
    id: "simple",
    label: "Keep it simple",
    description: "Only track the essentials",
  },
];

const CATEGORY_PRESETS = [
  { name: "Groceries", icon: "🛒", color: "#22c55e" },
  { name: "Transport", icon: "🚗", color: "#3b82f6" },
  { name: "Rent", icon: "🏠", color: "#6366f1" },
  { name: "Utilities", icon: "💡", color: "#f59e0b" },
  { name: "Dining", icon: "🍽️", color: "#f97316" },
  { name: "Health", icon: "🩺", color: "#ef4444" },
  { name: "Subscriptions", icon: "📺", color: "#14b8a6" },
  { name: "Education", icon: "📚", color: "#8b5cf6" },
  { name: "Family", icon: "👨‍👩‍👧‍👦", color: "#ec4899" },
  { name: "Savings", icon: "💰", color: "#0ea5e9" },
];

const StepHeader = ({ step }) => (
  <div className="mb-6">
    <p className="text-sm font-semibold text-emerald-600 uppercase tracking-wide">
      Step {step + 1} of {QUIZ_STEPS.length}
    </p>
    <h1 className="text-3xl font-bold text-gray-900 mt-2">
      {QUIZ_STEPS[step]}
    </h1>
    <p className="text-gray-600 mt-2">
      Help us tailor your experience in just a minute.
    </p>
  </div>
);

const OptionCard = ({ label, description, selected, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`text-left w-full p-4 border rounded-xl transition-all duration-200 ${
      selected
        ? "border-emerald-500 bg-emerald-50 shadow"
        : "border-gray-200 bg-white hover:border-emerald-300"
    }`}
  >
    <div className="text-base font-semibold text-gray-900">{label}</div>
    <div className="text-sm text-gray-500 mt-1">{description}</div>
  </button>
);

function OnboardingQuiz({ onComplete }) {
  const { user, data, apiOperations } = useContext(AppContext);
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState(null);
  const [habit, setHabit] = useState(null);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  const existingCategories = useMemo(() => {
    if (!user?.id || !data?.categories) return [];
    return data.categories[user.id] || [];
  }, [data, user]);

  useEffect(() => {
    if (!user?.id) return;
  }, [user?.id]);

  const toggleCategory = (category) => {
    setSelectedCategories((prev) => {
      const exists = prev.some((item) => item.name === category.name);
      if (exists) return prev.filter((item) => item.name !== category.name);
      return [...prev, category];
    });
  };

  const handleNext = () => {
    if (step === 0 && !goal) {
      toaster.error("Please choose a goal to continue.");
      return;
    }
    if (step === 1 && !habit) {
      toaster.error("Please choose a habit to continue.");
      return;
    }
    setStep((prev) => Math.min(prev + 1, QUIZ_STEPS.length - 1));
  };

  const handleBack = () => {
    setStep((prev) => Math.max(prev - 1, 0));
  };

  const handleFinish = async () => {
    if (selectedCategories.length === 0) {
      toaster.error("Select at least one category.");
      return;
    }
    setIsSaving(true);
    try {
      const existingNames = new Set(
        existingCategories.map((cat) => cat.name?.trim().toLowerCase()),
      );
      const payloads = selectedCategories.filter(
        (cat) => !existingNames.has(cat.name.trim().toLowerCase()),
      );
      await Promise.all(
        payloads.map((cat) =>
          apiOperations.addCategory({
            name: cat.name,
            icon: cat.icon,
            color: cat.color,
          }),
        ),
      );
      toaster.success("Your categories are ready!");
      onComplete();
    } catch (error) {
      toaster.error(
        error?.response?.data?.message ||
          "We couldn't finish setup. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-3xl">
        <div className="mb-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-100">
            <span className="text-xl font-black bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent">
              PennyWise
            </span>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
              beta
            </span>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-3xl shadow-xl p-8 md:p-10">
          <StepHeader step={step} />

          {step === 0 && (
            <div className="grid gap-4">
              {FINANCE_GOALS.map((option) => (
                <OptionCard
                  key={option.id}
                  label={option.label}
                  description={option.description}
                  selected={goal === option.id}
                  onClick={() => setGoal(option.id)}
                />
              ))}
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-4">
              {FINANCE_HABITS.map((option) => (
                <OptionCard
                  key={option.id}
                  label={option.label}
                  description={option.description}
                  selected={habit === option.id}
                  onClick={() => setHabit(option.id)}
                />
              ))}
            </div>
          )}

          {step === 2 && (
            <div>
              <p className="text-gray-600 mb-5">
                Select the categories you want pre-created for faster setup.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {CATEGORY_PRESETS.map((category) => {
                  const selected = selectedCategories.some(
                    (item) => item.name === category.name,
                  );
                  return (
                    <button
                      key={category.name}
                      type="button"
                      onClick={() => toggleCategory(category)}
                      className={`flex items-center gap-4 p-4 border rounded-xl transition-all duration-200 ${
                        selected
                          ? "border-emerald-500 bg-emerald-50 shadow"
                          : "border-gray-200 bg-white hover:border-emerald-300"
                      }`}
                    >
                      <span
                        className="text-2xl"
                        style={{ backgroundColor: category.color + "22" }}
                      >
                        {category.icon}
                      </span>
                      <div className="text-left">
                        <p className="text-base font-semibold text-gray-900">
                          {category.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          Auto-create this category
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-10 flex flex-wrap gap-4 justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleBack}
                disabled={step === 0}
                className={`px-5 py-2.5 rounded-lg font-semibold border transition-all ${
                  step === 0
                    ? "border-gray-200 text-gray-400 cursor-not-allowed"
                    : "border-gray-300 text-gray-700 hover:border-emerald-500 hover:text-emerald-600"
                }`}
              >
                Back
              </button>
              {step === 0 && (
                <button
                  type="button"
                  onClick={onComplete}
                  className="px-4 py-2.5 text-sm font-semibold text-gray-500 hover:text-emerald-600"
                >
                  Skip for now
                </button>
              )}
            </div>
            {step < QUIZ_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 rounded-lg font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-all"
              >
                Continue
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                disabled={isSaving}
                className={`px-6 py-2.5 rounded-lg font-semibold text-white transition-all ${
                  isSaving
                    ? "bg-emerald-300 cursor-not-allowed"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {isSaving ? "Setting up..." : "Finish setup"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default OnboardingQuiz;
