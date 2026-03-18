import React, { useState, useContext } from "react";
import { AppContext } from "../App";
import toaster from "../utils/toaster";
import {
  AuthEmailIcon as EmailIcon,
  AuthLockIcon as LockIcon,
  AuthEyeIcon as EyeIcon,
  AuthEyeOffIcon as EyeOffIcon,
  AuthChartIcon as ChartIcon,
  AuthTargetIcon as TargetIcon,
  AuthCreditCardIcon as CreditCardIcon,
  GoogleIcon,
} from "../components/Icons";

function Auth({ onNavigate }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState("");
  const [resetError, setResetError] = useState("");
  const { handleLogin, handleSignUp, handleGoogleLogin, requestPasswordReset } =
    useContext(AppContext);

  const handleForgotPassword = async () => {
    setResetMessage("");
    setResetError("");
    if (!email) {
      setResetError("Please enter your email address above first.");
      return;
    }
    const promise = requestPasswordReset(email);
    toaster.promise(promise, {
      loading: "Sending reset link...",
      success: "Password reset email sent! Check your inbox.",
      error: (err) =>
        err?.response?.data?.message || "Failed to send reset email.",
    });
    try {
      await promise;
      setResetMessage("Password reset email sent! Check your inbox.");
    } catch (error) {
      setResetError(
        error?.response?.data?.message || "Failed to send reset email.",
      );
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setResetMessage("");
    setResetError("");
    setIsLoading(true);

    const validatePassword = (value) => {
      if (value.length < 8) {
        setError("Password must be minimum of 8 characters");
        setIsLoading(false);
        return false;
      }
      return true;
    };

    try {
      if (isLogin) {
        if (!email || !password) {
          setError("Please fill in all fields");
          setIsLoading(false);
          return;
        }
        if (!validatePassword(password)) {
          return;
        }
        const promise = handleLogin(email, password);
        toaster.promise(promise, {
          loading: "Signing you in...",
          success: "Login successful!",
          error: (err) =>
            err?.response?.data?.message || "Invalid email or password",
        });
        await promise;
        setSuccess("Login successful!");
      } else {
        if (!email || !password || !name) {
          setError("Please fill in all fields");
          setIsLoading(false);
          return;
        }
        if (!validatePassword(password)) {
          return;
        }
        const promise = handleSignUp(email, password, name);
        toaster.promise(promise, {
          loading: "Creating account...",
          success: "Account created! Redirecting...",
          error: (err) =>
            err?.response?.data?.message ||
            "Email already exists or invalid details",
        });
        await promise;
        setSuccess("Account created! Redirecting...");
      }
    } catch (error) {
      setError(
        error?.response?.data?.message ||
          "Authentication failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (isGoogleLoading) return; // Prevent multiple clicks

    setError("");
    setSuccess("");
    setIsGoogleLoading(true);

    try {
      const result = await handleGoogleLogin();
      if (!result.success) {
        if (result.message !== "Sign-in cancelled") {
          setError(
            result.message || "Google sign-in failed. Please try again.",
          );
        }
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex">
      {/* Left side - Brand & Info */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-emerald-50 via-emerald-50 to-blue-50 p-12 flex-col justify-center relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-100 rounded-full blur-3xl opacity-30 -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-100 rounded-full blur-3xl opacity-20 -ml-24 -mb-24"></div>

        <div className="max-w-sm relative z-10 text-center">
          <div className="flex items-center justify-center gap-2 mb-8">
            <span className="text-4xl font-black bg-gradient-to-r from-emerald-600 via-emerald-600 to-emerald-700 bg-clip-text text-transparent">
              PennyWise
            </span>
            <span className="text-xs font-bold text-emerald-700 bg-gradient-to-r from-emerald-100 to-emerald-50 px-3 py-1 rounded-full border border-emerald-200 shadow-sm">
              beta
            </span>
          </div>

          <div className="mb-8">
            <p className="text-2xl font-semibold text-gray-900 mb-2 leading-snug">
              <span className="text-emerald-700">Sabi</span> your money like a{" "}
              <span className="font-black italic text-emerald-600">pro</span>
            </p>
            <p className="text-lg text-gray-700 leading-relaxed">
              Sharp tracking, beautiful insights, and goals wey go make you
              smile when you check your wallet.
            </p>
          </div>

          <div className="space-y-4 text-left">
            {[
              {
                icon: <ChartIcon />,
                title: "Crystal-Clear Analytics",
                desc: "See exactly where your kobo dey go - no confusion, just facts",
              },
              {
                icon: <TargetIcon />,
                title: "Smart Budget Goals",
                desc: "Set targets and watch yourself achieve them - sharp-sharp",
              },
              {
                icon: <CreditCardIcon />,
                title: "Everything In One Place",
                desc: "All your transactions organized well-well and easy to find",
              },
            ].map((item, idx) => (
              <div key={idx} className="flex gap-4 group">
                <div className="flex-shrink-0 p-3 bg-white rounded-lg shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300 border border-emerald-100">
                  {item.icon}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900 mb-1 text-base">
                    {item.title}
                  </h4>
                  <p className="text-gray-600 text-sm leading-snug">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 p-4 bg-white/60 backdrop-blur-sm rounded-lg border border-emerald-200/50 shadow-sm text-center">
            <p className="text-base text-gray-700">
              <span className="font-bold text-emerald-700">Join thousands</span>{" "}
              of Naija people taking control of their finances
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-sm text-center">
          <div className="mb-8">
            <h2 className="text-4xl font-bold text-gray-900">
              {isLogin ? "Welcome back" : "Create account"}
            </h2>
            <p className="text-lg text-gray-600 mt-3">
              {isLogin
                ? "Sign in to your account"
                : "Join thousands managing their finances"}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">
              {success}
            </div>
          )}
          {resetMessage && (
            <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-lg mb-4">
              {resetMessage}
            </div>
          )}
          {resetError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {resetError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 mb-6 text-left">
            {!isLogin && (
              <div>
                <label className="block text-base font-semibold text-gray-900 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none transition-colors"
                />
              </div>
            )}

            <div>
              <label className="block text-base font-semibold text-gray-900 mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                  <EmailIcon />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-12 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-base font-semibold text-gray-900 mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                  <LockIcon />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-emerald-600 hover:text-emerald-700 transition-colors bg-none border-none cursor-pointer p-0 flex items-center justify-center"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              {isLogin && (
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-sm text-emerald-600 hover:underline mt-2 block ml-auto"
                  style={{ background: "none", border: "none", padding: 0 }}
                >
                  Forgot Password?
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-4 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 disabled:bg-emerald-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl mt-6"
            >
              {isLoading
                ? "Signing in..."
                : isLogin
                  ? "Sign In"
                  : "Create Account"}
            </button>
          </form>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">or</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isGoogleLoading}
            className="w-full px-4 py-3 bg-white border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-semibold rounded-lg transition-all flex items-center justify-center gap-3 mb-6 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <GoogleIcon />
            {isGoogleLoading ? "Signing in..." : "Continue with Google"}
          </button>

          {/* <div className="bg-gradient-to-br from-emerald-500/20 to-blue-500/20 border border-emerald-400/30 rounded-lg p-4 mb-6 space-y-2">
            <p className="font-semibold text-emerald-300">Demo Accounts:</p>
            <div className="text-sm text-gray-300">
              <strong className="text-emerald-300">User:</strong> alice@example.com
              / password123
            </div>
            <div className="text-sm text-gray-300">
              <strong className="text-pink-300">Admin:</strong>{" "}
              admin@example.com / admin123
            </div>
          </div> */}

          <div className="text-center mb-4">
            <span className="text-base text-gray-600">
              {isLogin
                ? "Don't have an account? "
                : "Already have an account? "}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError("");
                setSuccess("");
                setEmail("");
                setPassword("");
                setName("");
              }}
              className="text-emerald-600 hover:text-emerald-700 font-semibold transition-colors"
            >
              {isLogin ? "Sign Up" : "Sign In"}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("landing")}
            className="w-full px-4 py-2 border border-gray-300 text-gray-900 hover:bg-gray-50 rounded-lg font-semibold transition-colors"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

export default Auth;
