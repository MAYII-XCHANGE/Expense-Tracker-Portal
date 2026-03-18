import React, { useState, useEffect } from "react";
import {
  LandingRocketIcon as RocketIcon,
  LandingCheckIcon as CheckIcon,
  LandingCreditCardIcon as CreditCardIcon,
  LandingChartIcon as ChartIcon,
  LandingTargetIcon as TargetIcon,
  LandingWalletIcon as WalletIcon,
  LandingTrendingIcon as TrendingIcon,
  LandingDeviceIcon as DeviceIcon,
  LandingLockIcon as LockIcon,
  LandingBriefcaseIcon as BriefcaseIcon,
  LandingAcademicIcon as AcademicIcon,
  LandingUsersIcon as UsersIcon,
  LandingDesktopIcon as DesktopIcon,
  LandingShieldIcon as ShieldIcon,
  LandingBoltIcon as BoltIcon,
} from "../components/Icons";

function Landing({ onNavigate }) {
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const footerLinkClass =
    "text-gray-400 hover:text-emerald-400 transition-colors bg-none border-none cursor-pointer p-0";

  // SVG Icon Components moved to src/components/Icons.js

  const testimonials = [
    {
      name: "Mayowa Oyeniran",
      role: "Freelance Developer",
      text: "Finally can see exactly where my money goes monthly. The insights helped me cut unnecessary spending by 30%!",
      image:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
      rating: 5,
    },
    {
      name: "Princewill Adabanya",
      role: "Startup Founder",
      text: "Best expense tracker I've used. The budget goals feature keeps me disciplined with my business finances.",
      image:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
      rating: 5,
    },
    {
      name: "Ebenezer Ojo",
      role: "Marketing Manager",
      text: "The most user-friendly expense tracker I've found. Setting budgets and tracking them has never been easier!",
      image:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
      rating: 5,
    },
    {
      name: "Blessing Okoro",
      role: "Accountant",
      text: "Incredibly accurate financial tracking. This app is professional-grade yet simple enough for personal use.",
      image:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
      rating: 5,
    },
    {
      name: "David Oladele",
      role: "E-commerce Owner",
      text: "Fantastic for tracking business and personal expenses separately. The reporting features are comprehensive and detailed.",
      image:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
      rating: 5,
    },
    {
      name: "Funke Adeyinka",
      role: "HR Professional",
      text: "My financial life changed completely after using PennyWise. Now I have a clear picture of my spending patterns.",
      image:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
      rating: 5,
    },
    {
      name: "Chukwu Ikechukwu",
      role: "Student",
      text: "Perfect for managing my budget as a student. It's helped me save money and understand financial responsibility better.",
      image:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
      rating: 5,
    },
  ];

  // Auto-play carousel every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setTestimonialIndex((prev) => (prev + 1) % testimonials.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [testimonials.length]);

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      {/* Navigation */}
      <nav className="backdrop-blur-md bg-white/80 border-b border-emerald-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div>
              <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent">
                PennyWise
              </span>
              <span className="text-xs font-semibold text-emerald-600 ml-2">
                beta
              </span>
            </div>
          </div>
          <button
            onClick={() => onNavigate("auth")}
            className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-blue-50"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-100 rounded-full blur-3xl opacity-40"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-40"></div>

        <div className="relative max-w-7xl mx-auto px-4 md:px-6 py-20 md:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <div className="space-y-6">
                <div className="inline-block px-4 py-2 bg-emerald-100 border border-emerald-200 rounded-full">
                  <span className="text-sm font-semibold text-emerald-700 flex items-center gap-2">
                    <RocketIcon /> Sharp-Sharp Money Management
                  </span>
                </div>

                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight tracking-tight">
                  <span className="font-light italic">Manage Your</span>
                  <span className="bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent drop-shadow-lg tracking-wide">
                    {" "}
                    Kobo
                  </span>
                  <br />
                  <span className="font-black">Like Oga at the Top</span>
                </h1>

                <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-lg">
                  <span className="font-semibold">
                    Track how your money dey move
                  </span>
                  , <span className="font-semibold">set budgets</span>, and get{" "}
                  <span className="italic font-medium">correct gist</span> on
                  your spending. Built for{" "}
                  <span className="font-bold text-emerald-700">
                    Naija people
                  </span>{" "}
                  wey sabi{" "}
                  <span className="italic font-semibold text-emerald-600">
                    financial freedom
                  </span>
                  .
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => onNavigate("auth")}
                  className="px-8 py-4 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-semibold rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 text-base"
                >
                  Start Free - No Wahala!
                </button>
                <button className="px-8 py-4 border-2 border-gray-300 hover:border-emerald-600 text-gray-900 font-semibold rounded-lg transition-all duration-300 hover:bg-emerald-50">
                  Watch Demo →
                </button>
              </div>

              {/* Trust Indicators */}
              <div className="pt-8 border-t border-gray-200 space-y-4">
                <p className="text-sm font-bold text-gray-700 uppercase tracking-wider">
                  Trusted by{" "}
                  <span className="italic font-black text-emerald-700">
                    Sharp
                  </span>{" "}
                  Naija People
                </p>
                <div className="flex flex-wrap gap-6">
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-600 font-bold text-lg">
                      <CheckIcon />
                    </span>
                    <span className="text-sm text-gray-700">
                      Strong Security, No Shege
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-600 font-bold text-lg">
                      <CheckIcon />
                    </span>
                    <span className="text-sm text-gray-700">
                      Your Data Dey Safe
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-600 font-bold text-lg">
                      <CheckIcon />
                    </span>
                    <span className="text-sm text-gray-700">
                      Privacy Na Priority
                    </span>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 pt-4">
                <div>
                  <p className="text-2xl md:text-3xl font-bold text-emerald-600">
                    100+
                  </p>
                  <p className="text-sm text-gray-600 mt-2">Registered Users</p>
                </div>
                <div>
                  <p className="text-2xl md:text-3xl font-bold text-emerald-600">
                    ₦5M+
                  </p>
                  <p className="text-sm text-gray-600 mt-2">
                    Money Wey We Don Track
                  </p>
                </div>
                <div>
                  <p className="text-2xl md:text-3xl font-bold text-emerald-600">
                    99.9%
                  </p>
                  <p className="text-sm text-gray-600 mt-2">Always Available</p>
                </div>
              </div>
            </div>

            {/* Right - Modern Illustration */}
            <div className="hidden lg:flex items-center justify-center">
              <div className="relative w-full max-w-md">
                {/* Floating Card Effect */}
                <div className="group relative bg-white rounded-3xl p-8 shadow-xl border border-emerald-100 transform-gpu transition-all duration-500 hover:-translate-y-3 hover:scale-105 hover:-rotate-1 hover:shadow-emerald-400/60 hover:shadow-2xl hover:border-emerald-300">
                  <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/90 via-white/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                  <div className="absolute -inset-2 rounded-[28px] bg-gradient-to-r from-emerald-400/0 via-emerald-300/60 to-blue-300/0 opacity-0 group-hover:opacity-100 blur-2xl transition-opacity duration-500 pointer-events-none"></div>
                  <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gradient-to-br from-emerald-200/60 to-blue-200/60 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl pointer-events-none"></div>
                  <div className="space-y-6 relative z-10 transition-transform duration-500 group-hover:translate-y-0.5">
                    {/* Card Header */}
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm text-gray-600">Total Balance</p>
                        <p className="text-3xl font-bold text-gray-900 mt-1">
                          ₦245,000
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-full flex items-center justify-center text-white">
                        <CreditCardIcon />
                      </div>
                    </div>

                    {/* Visualization */}
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-semibold text-gray-700">
                            This Month Spending
                          </span>
                          <span className="text-sm font-bold text-emerald-600">
                            ₦85,342
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-full rounded-full"
                            style={{ width: "68%" }}
                          ></div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pt-4">
                        <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
                          <p className="text-xs text-gray-600 mb-1">
                            Food & Dining
                          </p>
                          <p className="text-lg font-bold text-emerald-600">
                            ₦24,500
                          </p>
                        </div>
                        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                          <p className="text-xs text-gray-600 mb-1">
                            Transport
                          </p>
                          <p className="text-lg font-bold text-blue-600">
                            ₦15,800
                          </p>
                        </div>
                        <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
                          <p className="text-xs text-gray-600 mb-1">
                            Healthcare
                          </p>
                          <p className="text-lg font-bold text-purple-600">
                            ₦8,200
                          </p>
                        </div>
                        <div className="bg-orange-50 rounded-xl p-4 border border-orange-200">
                          <p className="text-xs text-gray-600 mb-1">
                            Entertainment
                          </p>
                          <p className="text-lg font-bold text-orange-600">
                            ₦12,500
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="pt-4 border-t border-gray-200 flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        Budget Remaining
                      </span>
                      <span className="text-lg font-bold text-emerald-600">
                        ₦114,658
                      </span>
                    </div>
                  </div>
                </div>

                {/* Floating Elements */}
                <div className="absolute -top-8 -right-8 w-24 h-24 bg-gradient-to-br from-emerald-300 to-emerald-400 rounded-full opacity-20 blur-xl"></div>
                <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-gradient-to-br from-blue-300 to-blue-400 rounded-full opacity-20 blur-xl"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Animations */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
        
        section {
          animation: fadeInUp 0.8s ease-out;
        }
      `}</style>

      {/* Features Section */}
      <section className="py-20 md:py-32 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              <span className="italic font-light">Powerful</span>{" "}
              <span className="font-black">Features</span> wey go
              <br />
              <span className="bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent font-extrabold tracking-wide drop-shadow-md">
                Help You Scatter
              </span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Everything wey you need to manage your money{" "}
              <span className="font-semibold italic text-emerald-700">
                well-well
              </span>{" "}
              and track your financial goals with{" "}
              <span className="font-bold text-gray-800">correct package</span>.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <ChartIcon />,
                title: "Smart Analytics",
                desc: "See clear-clear how your money dey move with fine charts and correct reports",
                color: "from-blue-500 to-blue-600",
              },
              {
                icon: <TargetIcon />,
                title: "Budget Goals",
                desc: "Set your budget targets make e no be like say money just dey disappear anyhow",
                color: "from-emerald-500 to-emerald-600",
              },
              {
                icon: <WalletIcon />,
                title: "Plenty Categories",
                desc: "Arrange your expenses for different categories wey fit your lifestyle",
                color: "from-purple-500 to-purple-600",
              },
              {
                icon: <TrendingIcon />,
                title: "Track Your Hammer",
                desc: "Monitor all the money wey dey enter - whether salary, side hustle or giveaway",
                color: "from-orange-500 to-orange-600",
              },
              {
                icon: <DeviceIcon />,
                title: "Mobile Ready",
                desc: "Use am for phone, laptop or tablet - anywhere belle face, no stress!",
                color: "from-pink-500 to-pink-600",
              },
              {
                icon: <LockIcon />,
                title: "Top Security",
                desc: "Your money matters dey protected with top-level security - no fear!",
                color: "from-red-500 to-red-600",
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className="group relative bg-white rounded-2xl p-8 border border-gray-200 hover:border-emerald-300 transition-all duration-500 hover:shadow-xl hover:-translate-y-1"
              >
                <div
                  className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity"
                  style={{
                    backgroundImage: `linear-gradient(135deg, #10b981, #059669)`,
                  }}
                ></div>
                <div className="mb-4 group-hover:scale-110 transition-transform duration-500 text-gray-700 group-hover:text-emerald-600">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-emerald-600 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-20 md:py-32 bg-gradient-to-br from-emerald-50 to-blue-50 border-t border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              <span className="font-light italic">E Dey Work</span>{" "}
              <span className="font-black tracking-tight">For Everybody</span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Whether na student, freelancer, business person or corporate
              worker - PennyWise go fit your style.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                title: "Freelancers & Entrepreneurs",
                points: [
                  "Track client payments",
                  "Manage business expenses",
                  "Monitor Profit margins",
                  "Set financial goals",
                ],
                icon: <BriefcaseIcon />,
              },
              {
                title: "Students & Young Professionals",
                points: [
                  "Budget your allowance",
                  "Save for goals",
                  "Track spending habits",
                  "Build financial literacy",
                ],
                icon: <AcademicIcon />,
              },
              {
                title: "Families & Households",
                points: [
                  "Family budget planning",
                  "Track shared expenses",
                  "Plan savings goals",
                  "Manage household finances",
                ],
                icon: <UsersIcon />,
              },
              {
                title: "Corporate Professionals",
                points: [
                  "Expense reimbursement",
                  "Client entertaining",
                  "Project budgeting",
                  "Financial insights",
                ],
                icon: <DesktopIcon />,
              },
            ].map((useCase, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-8 border border-emerald-100 hover:border-emerald-300 hover:shadow-xl transition-all duration-500"
              >
                <div className="flex items-start justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 flex-1">
                    {useCase.title}
                  </h3>
                  <span className="text-emerald-600 ml-4">{useCase.icon}</span>
                </div>
                <ul className="space-y-3">
                  {useCase.points.map((point, pidx) => (
                    <li
                      key={pidx}
                      className="flex items-center gap-3 text-gray-700"
                    >
                      <span className="w-2 h-2 bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-full"></span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 md:py-32 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              <span className="italic font-extrabold text-emerald-700 drop-shadow-sm">
                Loved
              </span>{" "}
              by Users
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              See wetin sharp Naija people dey talk about their experience
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Single Carousel View */}
            <div className="md:col-span-3 relative">
              {/* Testimonial Card */}
              <div className="bg-white rounded-2xl p-8 border border-gray-200 hover:border-emerald-300 hover:shadow-xl transition-all duration-500 min-h-80 flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonials[testimonialIndex].rating)].map(
                      (_, i) => (
                        <span key={i} className="text-lg text-amber-400">
                          ★
                        </span>
                      ),
                    )}
                  </div>

                  <p className="text-gray-700 leading-relaxed mb-6 text-lg">
                    "{testimonials[testimonialIndex].text}"
                  </p>
                </div>

                <div className="flex items-center gap-4 border-t border-gray-200 pt-6">
                  <img
                    src={testimonials[testimonialIndex].image}
                    alt={testimonials[testimonialIndex].name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-gray-900">
                      {testimonials[testimonialIndex].name}
                    </p>
                    <p className="text-sm text-gray-600">
                      {testimonials[testimonialIndex].role}
                    </p>
                  </div>
                </div>
              </div>

              {/* Indicators */}
              <div className="flex justify-center gap-2 mt-8">
                {testimonials.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setTestimonialIndex(idx)}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      idx === testimonialIndex
                        ? "bg-emerald-600 w-8"
                        : "bg-gray-300 hover:bg-gray-400"
                    }`}
                    aria-label={`Go to testimonial ${idx + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 md:py-32 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Get Started in{" "}
              <span className="italic font-black text-emerald-700 underline decoration-emerald-400 decoration-wavy">
                Seconds
              </span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Simple, no-stress steps to take control of your money
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-4">
            {[
              {
                num: "01",
                title: "Create Your Account",
                desc: "Sign up with just your email and password. E go take you less than one minute, no credit card wahala.",
              },
              {
                num: "02",
                title: "Add Your Transactions",
                desc: "Log where your money dey go and where e dey come from. Add am one-by-one or upload plenty at once.",
              },
              {
                num: "03",
                title: "Get Smart Gist",
                desc: "See correct analytics, set budgets, and watch how your financial life dey improve sharp-sharp.",
              },
            ].map((step, idx) => (
              <div key={idx} className="relative">
                {/* Top number/badge */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-700 text-white font-bold text-xl shadow-lg">
                    {step.num}
                  </div>
                  <span className="text-4xl">{step.icon}</span>
                </div>

                {/* Content */}
                <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-8 border border-gray-200 hover:border-emerald-300 transition-all">
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">{step.desc}</p>
                </div>

                {/* Connector Line */}
                {idx < 2 && (
                  <div className="hidden md:block absolute -right-20 top-8 w-16 h-1 bg-gradient-to-r from-emerald-600 to-transparent" />
                )}
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center mt-16">
            <button
              onClick={() => onNavigate("auth")}
              className="px-8 py-4 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-semibold rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 text-lg inline-block"
            >
              Start Your Free Trial
            </button>
            <p className="text-sm text-gray-600 mt-4">
              • Free forever plan available
            </p>
          </div>
        </div>
      </section>

      {/* Trust & Security Section */}
      <section className="py-20 md:py-32 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white border-t border-emerald-500">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              <span className="italic font-light">Your</span>{" "}
              <span className="font-black tracking-wider">Money</span>,{" "}
              <span className="italic font-light">Your</span>{" "}
              <span className="font-black tracking-wider">Privacy</span>
            </h2>
            <p className="text-lg text-emerald-100 max-w-2xl mx-auto">
              <span className="font-bold italic">Top-level</span> security meets{" "}
              <span className="font-semibold">simple</span> design. Your money
              details na{" "}
              <span className="font-extrabold underline decoration-2">
                only for you
              </span>
              .
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              {
                icon: <LockIcon />,
                title: "Strong Encryption",
                desc: "Top-level protection",
              },
              {
                icon: <ShieldIcon />,
                title: "SSL/TLS Protected",
                desc: "Secure connection always",
              },
              {
                icon: <ShieldIcon />,
                title: "No Ads, No Tracking",
                desc: "Your privacy na priority",
              },
              {
                icon: <BoltIcon />,
                title: "Regular Backups",
                desc: "Your data safe forever",
              },
            ].map((item, idx) => (
              <div key={idx} className="text-center">
                <div className="mb-3 flex justify-center text-emerald-200">
                  {item.icon}
                </div>
                <h3 className="font-semibold mb-1">{item.title}</h3>
                <p className="text-sm text-emerald-100">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16 pt-16 border-t border-emerald-500">
            {[
              { number: "100+", label: "Registered Users" },
              { number: "₦5M+", label: "Money Wey We Track" },
              { number: "99.9%", label: "Always Online" },
              { number: "0", label: "Security Breach - Zero!" },
            ].map((stat, idx) => (
              <div key={idx} className="text-center">
                <p className="text-3xl md:text-4xl font-bold mb-2">
                  {stat.number}
                </p>
                <p className="text-emerald-100">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 md:py-32 bg-gradient-to-br from-gray-50 to-blue-50 border-t border-gray-200">
        <div className="max-w-5xl mx-auto px-4 md:px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-8 leading-tight">
            <span className="italic font-light">You deserve sabi</span>{" "}
            <span className="font-black">where</span>
            <br />
            <span className="bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent font-black tracking-wide drop-shadow-xl italic">
              every kobo dey go
            </span>
          </h2>

          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Join <span className="font-bold text-emerald-700">thousands</span>{" "}
            of Naija people wey don{" "}
            <span className="italic font-semibold">take control</span> of their
            money. Start <span className="font-semibold">to track</span>,{" "}
            <span className="font-semibold">budget</span>, and{" "}
            <span className="font-semibold">save</span>{" "}
            <span className="italic font-bold text-emerald-700">correct</span>{" "}
            today.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => onNavigate("auth")}
              className="px-8 py-4 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-semibold rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 text-lg"
            >
              Start Free Now
            </button>
            <button className="px-8 py-4 border-2 border-emerald-600 text-emerald-600 hover:bg-emerald-50 font-semibold rounded-lg transition-all duration-300 text-lg">
              Schedule Demo
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-b from-gray-900 to-gray-950 text-gray-300 py-16 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          {/* Main Footer Content */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-6">
                <h3 className="font-bold text-white text-lg">PennyWise</h3>
                <span className="text-xs font-semibold text-emerald-600 ml-2">
                  beta
                </span>
              </div>
              <p className="text-sm text-gray-400 leading-relaxed">
                <span className="italic font-semibold">
                  Sharp money management
                </span>{" "}
                for Naija people.{" "}
                <span className="font-bold">Take control.</span>{" "}
                <span className="font-bold">Stay updated.</span>{" "}
                <span className="font-extrabold text-emerald-400">
                  Build wealth.
                </span>
              </p>
            </div>

            {/* Product */}
            <div>
              <h4 className="font-semibold text-white mb-4">Product</h4>
              <ul className="space-y-3 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("features")}
                    className={footerLinkClass}
                  >
                    Features
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("pricing")}
                    className={footerLinkClass}
                  >
                    Pricing
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("security")}
                    className={footerLinkClass}
                  >
                    Security
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("roadmap")}
                    className={footerLinkClass}
                  >
                    Roadmap
                  </button>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-3 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("about")}
                    className={footerLinkClass}
                  >
                    About
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("blog")}
                    className={footerLinkClass}
                  >
                    Blog
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("careers")}
                    className={footerLinkClass}
                  >
                    Careers
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("contact")}
                    className={footerLinkClass}
                  >
                    Contact
                  </button>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-3 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("privacy")}
                    className={footerLinkClass}
                  >
                    Privacy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("terms")}
                    className={footerLinkClass}
                  >
                    Terms
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("security")}
                    className={footerLinkClass}
                  >
                    Security
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("support")}
                    className={footerLinkClass}
                  >
                    Support
                  </button>
                </li>
              </ul>
            </div>

            {/* Social */}
            <div>
              <h4 className="font-semibold text-white mb-4">Connect</h4>
              <ul className="space-y-3 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("twitter")}
                    className={footerLinkClass}
                  >
                    Twitter
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("linkedin")}
                    className={footerLinkClass}
                  >
                    LinkedIn
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("facebook")}
                    className={footerLinkClass}
                  >
                    Facebook
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate("instagram")}
                    className={footerLinkClass}
                  >
                    Instagram
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Footer */}
          <div className="border-t border-gray-800 pt-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              <div>
                <h4 className="text-white font-semibold mb-3">Get in Touch</h4>
                <p className="text-sm text-gray-400 mb-4">
                  You get questions? Make we yarn! We dey always here to help
                  you
                </p>
                <form
                  className="space-y-3"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const formData = new FormData(e.target);

                    try {
                      const response = await fetch(
                        "https://formspree.io/f/mojnqdvg",
                        {
                          method: "POST",
                          body: formData,
                          headers: {
                            Accept: "application/json",
                          },
                        },
                      );

                      if (response.ok) {
                        e.target.reset();
                        const toast = document.createElement("div");
                        toast.className =
                          "fixed bottom-4 right-4 bg-emerald-600 text-white px-6 py-3 rounded-lg shadow-lg";
                        toast.textContent =
                          "✓ Message sent! Thanks for reaching out.";
                        document.body.appendChild(toast);
                        setTimeout(() => toast.remove(), 4000);
                      } else {
                        console.error("Form submission failed");
                      }
                    } catch (error) {
                      console.error("Error submitting form:", error);
                    }
                  }}
                >
                  <input
                    type="text"
                    name="name"
                    placeholder="Full Name"
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-600"
                    required
                  />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-600"
                    required
                  />
                  <textarea
                    name="message"
                    placeholder="Enter message"
                    rows="3"
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-600 resize-none"
                    required
                  ></textarea>
                  <button
                    type="submit"
                    className="w-full px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold transition-colors text-sm"
                  >
                    Send Message
                  </button>
                </form>
              </div>
              <div></div>
              <div>
                <h4 className="text-white font-semibold mb-3">Support</h4>
                <p className="text-sm text-gray-400 mb-2">
                  Need help? We're here for you
                </p>
                <p className="text-sm">
                  <a
                    href="mailto:support@pennywise.ng"
                    className="text-emerald-400 hover:text-emerald-300"
                  >
                    support@pennywise.ng
                  </a>
                </p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-sm text-gray-500">
                © 2026 PennyWise. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
