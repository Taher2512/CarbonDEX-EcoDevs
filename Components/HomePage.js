"use client";

import { ConnectWallet } from "@thirdweb-dev/react";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FaEthereum } from "react-icons/fa";
import {
  ArrowRight,
  BarChart2,
  Globe,
  RefreshCw,
  Shield,
  Wallet,
  Menu,
  X,
  TrendingUp,
  Leaf,
  DollarSign,
  Bitcoin,
  Layers,
  Zap,
} from "lucide-react";
import WavyDotPattern from "./WavyDotPattern";
import Footer from "./Footer";
import Image from "next/image";

const LandingPage = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrollPosition, setScrollPosition] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollPosition(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { name: "Marketplace", path: "/marketplace" },
    { name: "Buy", path: "/buy" },
    { name: "Sell", path: "/sell" },
    { name: "Tokenize", path: "/tokenize" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 text-slate-900 font-sans">
      <header
        className={`fixed w-full z-50 transition-all duration-300 ${
          scrollPosition > 50
            ? "bg-white/90 backdrop-blur-md py-2 border-b border-slate-200"
            : "bg-transparent py-4"
        }`}
      >
        <div className="container mx-auto px-4 flex justify-between items-center">
          <Link href="/" className="text-3xl font-bold text-gradient-blue">
            BlueDex
          </Link>
          <nav className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.path}
                className="text-slate-600 hover:text-blue-600 transition-colors duration-300 font-medium"
              >
                {item.name}
              </Link>
            ))}
            <ConnectWallet
              style={{
                backgroundColor: "rgb(37 99 235)",
                borderWidth: 0,
                borderRadius: "8px",
                padding: "12px 24px",
                fontWeight: "500",
              }}
              theme={"light"}
            />
          </nav>
          <button
            className="md:hidden text-slate-600 hover:text-blue-600 transition-colors duration-300"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      <div
        className={`fixed inset-0 z-40 bg-white transform ${
          isMenuOpen ? "translate-x-0" : "translate-x-full"
        } transition-transform duration-300 ease-in-out md:hidden`}
      >
        <div className="flex flex-col items-center justify-center h-full space-y-8">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.path}
              className="text-2xl text-slate-600 hover:text-blue-600 transition-colors duration-300"
              onClick={() => setIsMenuOpen(false)}
            >
              {item.name}
            </Link>
          ))}
          <ConnectWallet
            style={{
              backgroundColor: "rgb(37 99 235)",
              borderWidth: 0,
              borderRadius: "8px",
              padding: "12px 24px",
              fontWeight: "500",
            }}
            theme={"light"}
          />
        </div>
      </div>

      <main className="pt-20">
        {/* Enhanced Hero Section */}
        <section className="min-h-screen flex items-center justify-center text-center px-4 relative overflow-hidden">
          {/* Subtle Background with Grid Pattern */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-cyan-50"></div>

          {/* Static Decorative Elements */}
          <div className="absolute inset-0 opacity-10">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 25% 25%, #3b82f6 2px, transparent 2px), radial-gradient(circle at 75% 75%, #06b6d4 1px, transparent 1px)",
                backgroundSize: "100px 100px, 60px 60px",
              }}
            ></div>
          </div>

          {/* Subtle Floating Elements */}
          <div className="absolute top-1/4 left-10 w-32 h-32 bg-blue-200 rounded-full opacity-10 animate-pulse"></div>
          <div className="absolute bottom-1/4 right-10 w-24 h-24 bg-cyan-200 rounded-full opacity-10 animate-pulse animation-delay-2000"></div>
          <div className="absolute top-3/4 left-1/3 w-16 h-16 bg-purple-200 rounded-full opacity-10 animate-pulse animation-delay-4000"></div>

          <div className="relative z-10 max-w-5xl mx-auto">
            {/* Animated Title with Gradient Text */}
            <div className="mb-8 overflow-hidden">
              <h2 className="text-5xl md:text-7xl font-bold leading-tight tracking-tight animate-slide-up">
                <span className="inline-block bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent animate-gradient-x">
                  The Future of
                </span>
                <br />
                <span className="inline-block bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 bg-clip-text text-transparent animate-gradient-x animation-delay-500">
                  Blue Carbon
                </span>
                <br />
                <span className="inline-block bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent animate-gradient-x animation-delay-1000">
                  Credit Trading
                </span>
              </h2>
            </div>

            {/* Animated Subtitle */}
            <p className="text-xl md:text-2xl text-slate-600 mb-12 max-w-3xl mx-auto leading-relaxed animate-fade-in-up animation-delay-1000">
              <span className="font-semibold text-blue-600">Clean.</span>{" "}
              <span className="font-semibold text-cyan-600">Transparent.</span>{" "}
              <span className="font-semibold text-purple-600">
                Sustainable.
              </span>
            </p>

            {/* Enhanced CTA Button */}
            <div className="animate-fade-in-up animation-delay-1500">
              <button className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white transition-all duration-300 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full hover:shadow-2xl hover:shadow-blue-500/50 hover:scale-105 transform active:scale-95">
                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-tilt"></span>
                <span className="relative flex items-center">
                  Start Trading Blue Credits
                  <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
            </div>

            {/* Feature Highlights */}
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 animate-fade-in-up animation-delay-2000">
              {[
                {
                  title: "Verified Credits",
                  description:
                    "All blue carbon credits are verified and tracked on blockchain",
                  icon: <Shield className="w-8 h-8 text-white" />,
                  gradient: "from-blue-500 to-cyan-500",
                },
                {
                  title: "Global Marketplace",
                  description:
                    "Trade marine ecosystem credits from around the world",
                  icon: <Globe className="w-8 h-8 text-white" />,
                  gradient: "from-cyan-500 to-purple-500",
                },
                {
                  title: "Instant Trading",
                  description:
                    "Execute trades instantly with smart contract technology",
                  icon: <Zap className="w-8 h-8 text-white" />,
                  gradient: "from-purple-500 to-blue-500",
                },
              ].map((feature, index) => (
                <div
                  key={index}
                  className="group bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-3 border border-blue-100 hover:border-blue-300"
                >
                  <div
                    className={`w-16 h-16 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}
                  >
                    {feature.icon}
                  </div>
                  <h4 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors duration-300">
                    {feature.title}
                  </h4>
                  <p className="text-slate-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Enhanced Features Section */}
        <section
          id="features"
          className="py-20 bg-white relative overflow-hidden"
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, #3b82f6 1px, transparent 0)",
                backgroundSize: "50px 50px",
              }}
            ></div>
          </div>

          <div className="container mx-auto px-4 relative z-10">
            {/* Section Header with Animation */}
            <div className="text-center mb-16">
              <h3 className="text-4xl md:text-5xl font-bold mb-4">
                <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                  Why Choose BlueDex?
                </span>
              </h3>
              <div className="w-24 h-1 bg-gradient-to-r from-blue-600 to-cyan-600 mx-auto rounded-full"></div>
            </div>

            {/* Enhanced Feature Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  icon: <Shield className="w-12 h-12 text-blue-600 mb-6" />,
                  title: "Unmatched Transparency",
                  description:
                    "Blockchain technology ensures trust and traceability in every transaction.",
                  gradient: "from-blue-500 to-cyan-500",
                  delay: "0",
                },
                {
                  icon: <FaEthereum className="w-12 h-12 text-blue-600 mb-6" />,
                  title: "Trading On Base",
                  description:
                    "Leveraging Base's Ethereum compatibility, low costs, and high throughput for efficient trading.",
                  gradient: "from-cyan-500 to-purple-500",
                  delay: "200",
                },
                {
                  icon: <Globe className="w-12 h-12 text-blue-600 mb-6" />,
                  title: "Pioneer in Blue Credits",
                  description:
                    "Leading the way in blue carbon marketplace innovation with cutting-edge technology.",
                  gradient: "from-purple-500 to-pink-500",
                  delay: "400",
                },
                {
                  icon: <BarChart2 className="w-12 h-12 text-blue-600 mb-6" />,
                  title: "Sustainable Growth",
                  description:
                    "Join a sector expanding rapidly with massive potential for early adopters.",
                  gradient: "from-pink-500 to-blue-500",
                  delay: "600",
                },
                {
                  icon: <Leaf className="w-12 h-12 text-blue-600 mb-6" />,
                  title: "Ocean-Friendly Profits",
                  description:
                    "Earn returns while contributing to marine ecosystem sustainability.",
                  gradient: "from-blue-500 to-cyan-500",
                  delay: "800",
                },
                {
                  icon: <DollarSign className="w-12 h-12 text-blue-600 mb-6" />,
                  title: "Global Opportunity",
                  description:
                    "Tap into the growing blue carbon credit market worldwide.",
                  gradient: "from-cyan-500 to-purple-500",
                  delay: "1000",
                },
              ].map((feature, index) => (
                <div
                  key={index}
                  className={`group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-4 hover:scale-105 border border-slate-100 animate-fade-in-up`}
                  style={{ animationDelay: `${feature.delay}ms` }}
                >
                  {/* Gradient Border on Hover */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-r ${feature.gradient} rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-sm`}
                  ></div>

                  {/* Floating Icon Container */}
                  <div className="relative mb-6">
                    <div
                      className={`absolute inset-0 bg-gradient-to-r ${feature.gradient} rounded-full opacity-20 group-hover:opacity-30 transition-opacity duration-300 blur-lg`}
                    ></div>
                    <div className="relative bg-gradient-to-r from-blue-50 to-cyan-50 rounded-full w-20 h-20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      {feature.icon}
                    </div>
                  </div>

                  <h4 className="text-xl font-bold mb-4 text-slate-900 group-hover:text-blue-600 transition-colors duration-300">
                    {feature.title}
                  </h4>
                  <p className="text-slate-600 leading-relaxed group-hover:text-slate-700 transition-colors duration-300">
                    {feature.description}
                  </p>

                  {/* Hover Arrow */}
                  <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <ArrowRight className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Enhanced How It Works Section */}
        <section
          id="how-it-works"
          className="py-20 bg-gradient-to-br from-slate-50 to-blue-50 relative overflow-hidden"
        >
          {/* Animated Background Elements */}
          <div className="absolute top-0 left-0 w-full h-full">
            <div className="absolute top-20 left-10 w-32 h-32 bg-blue-200 rounded-full opacity-20 animate-pulse"></div>
            <div className="absolute bottom-20 right-10 w-24 h-24 bg-cyan-200 rounded-full opacity-20 animate-pulse animation-delay-1000"></div>
            <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-purple-200 rounded-full opacity-20 animate-pulse animation-delay-2000"></div>
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <div className="text-center mb-16">
              <h3 className="text-4xl md:text-5xl font-bold mb-4">
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  How It Works
                </span>
              </h3>
              <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                Simple steps to start your blue carbon trading journey
              </p>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center lg:gap-16">
              {/* Enhanced Steps */}
              <div className="max-w-3xl mx-auto w-full lg:w-2/3">
                {[
                  {
                    title: "Register and verify your account",
                    description:
                      "Quick KYC process with blockchain verification",
                    icon: "👤",
                    color: "from-blue-500 to-cyan-500",
                  },
                  {
                    title:
                      "List your blue carbon credits or browse available offerings",
                    description:
                      "Access verified marine ecosystem credits worldwide",
                    icon: "🌊",
                    color: "from-cyan-500 to-purple-500",
                  },
                  {
                    title:
                      "Use our advanced matching algorithm to find the best deals",
                    description:
                      "AI-powered trading recommendations and market insights",
                    icon: "🤖",
                    color: "from-purple-500 to-pink-500",
                  },
                  {
                    title:
                      "Complete secure transactions with blockchain technology",
                    description:
                      "Smart contracts ensure transparent and safe trading",
                    icon: "🔒",
                    color: "from-pink-500 to-blue-500",
                  },
                  {
                    title: "Track your impact and receive detailed reports",
                    description:
                      "Real-time analytics and environmental impact metrics",
                    icon: "📊",
                    color: "from-blue-500 to-cyan-500",
                  },
                ].map((step, index) => (
                  <div
                    key={index}
                    className="flex items-start mb-12 group animate-fade-in-left"
                    style={{ animationDelay: `${index * 200}ms` }}
                  >
                    {/* Enhanced Step Number */}
                    <div className="relative mr-8 flex-shrink-0">
                      <div
                        className={`w-16 h-16 rounded-full bg-gradient-to-r ${step.color} flex items-center justify-center text-white text-2xl font-bold transition-all duration-300 group-hover:scale-125 group-hover:rotate-12 shadow-lg`}
                      >
                        {index + 1}
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>

                      {/* Connecting Line */}
                      {index < 4 && (
                        <div className="absolute top-16 left-1/2 transform -translate-x-1/2 w-1 h-12 bg-gradient-to-b from-blue-300 to-transparent"></div>
                      )}
                    </div>

                    {/* Enhanced Content */}
                    <div className="flex-1 group-hover:translate-x-2 transition-transform duration-300">
                      <div className="flex items-center mb-2">
                        <span className="text-3xl mr-3 group-hover:animate-bounce">
                          {step.icon}
                        </span>
                        <div
                          className={`w-2 h-2 rounded-full bg-gradient-to-r ${step.color} group-hover:scale-150 transition-transform duration-300`}
                        ></div>
                      </div>
                      <h4 className="text-xl font-semibold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors duration-300">
                        {step.title}
                      </h4>
                      <p className="text-slate-600 group-hover:text-slate-700 transition-colors duration-300">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Enhanced Illustration */}
              <div className="hidden lg:block lg:w-1/3">
                <div className="relative">
                  <div className="w-80 h-80 mx-auto">
                    {/* Animated Layers Icon */}
                    <div className="relative w-full h-full animate-float">
                      <Layers className="w-full h-full text-blue-400 drop-shadow-2xl" />

                      {/* Floating Elements */}
                      <div className="absolute top-10 left-10 w-4 h-4 bg-blue-500 rounded-full animate-ping"></div>
                      <div className="absolute bottom-10 right-10 w-6 h-6 bg-cyan-500 rounded-full animate-pulse"></div>
                      <div className="absolute top-1/2 right-5 w-3 h-3 bg-purple-500 rounded-full animate-bounce"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Enhanced Market Potential Section */}
        <section
          id="market-potential"
          className="py-20 bg-gradient-to-br from-white to-blue-50 relative overflow-hidden"
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 2px 2px, #3b82f6 2px, transparent 0)",
                backgroundSize: "80px 80px",
              }}
            ></div>
          </div>

          <div className="container mx-auto px-4 text-center relative z-10">
            {/* Enhanced Section Header */}
            <div className="mb-16">
              <h3 className="text-4xl md:text-5xl font-bold mb-4">
                <span className="bg-gradient-to-r from-blue-600 via-cyan-600 to-purple-600 bg-clip-text text-transparent">
                  Market Opportunity
                </span>
              </h3>
              <div className="w-24 h-1 bg-gradient-to-r from-blue-600 to-cyan-600 mx-auto rounded-full mb-4"></div>
              <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                The blue carbon market represents one of the fastest-growing
                opportunities in sustainable finance
              </p>
            </div>

            {/* Enhanced Market Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12">
              <div className="group bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-3 border border-blue-100 hover:border-blue-300 relative overflow-hidden">
                {/* Gradient Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-cyan-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                <div className="relative z-10">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform duration-300">
                    <TrendingUp className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="text-2xl font-bold mb-4 text-slate-900 group-hover:text-blue-600 transition-colors duration-300">
                    Blue Carbon Market
                  </h4>
                  <p className="text-4xl font-bold text-transparent bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text mb-2">
                    $2.8B+
                  </p>
                  <p className="text-slate-600">Current market size</p>
                </div>
              </div>

              <div className="group bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-3 border border-blue-100 hover:border-blue-300 relative overflow-hidden">
                {/* Gradient Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-50 to-purple-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                <div className="relative z-10">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform duration-300">
                    <Globe className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="text-2xl font-bold mb-4 text-slate-900 group-hover:text-blue-600 transition-colors duration-300">
                    Growth Potential
                  </h4>
                  <p className="text-4xl font-bold text-transparent bg-gradient-to-r from-cyan-600 to-purple-600 bg-clip-text mb-2">
                    $156B+
                  </p>
                  <p className="text-slate-600">Projected by 2030</p>
                </div>
              </div>
            </div>

            {/* Call to Action */}
            <div className="bg-gradient-to-r from-blue-600/10 to-cyan-600/10 rounded-2xl p-8 border border-blue-200">
              <p className="text-xl text-slate-700 max-w-3xl mx-auto leading-relaxed mb-6">
                <span className="font-semibold text-blue-600">
                  Join the revolution
                </span>{" "}
                in marine ecosystem preservation and be part of this rapidly
                expanding market opportunity.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button className="px-6 py-3 bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700 transition-colors duration-300 flex items-center justify-center">
                  <BarChart2 className="w-5 h-5 mr-2" />
                  View Market Data
                </button>
                <button className="px-6 py-3 border border-blue-600 text-blue-600 rounded-full font-semibold hover:bg-blue-50 transition-colors duration-300 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 mr-2" />
                  Start Trading
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Enhanced Contact/CTA Section */}
        <section
          id="contact"
          className="py-20 bg-gradient-to-br from-blue-600 via-blue-700 to-cyan-800 text-center relative overflow-hidden"
        >
          {/* Animated Background Elements */}
          <div className="absolute inset-0">
            <div className="absolute top-10 left-10 w-32 h-32 bg-blue-400 rounded-full opacity-10 animate-pulse"></div>
            <div className="absolute bottom-10 right-10 w-24 h-24 bg-cyan-400 rounded-full opacity-10 animate-pulse animation-delay-2000"></div>
            <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-purple-400 rounded-full opacity-10 animate-pulse animation-delay-1000"></div>
          </div>

          <div className="container mx-auto px-4 relative z-10">
            {/* Enhanced Header */}
            <div className="mb-12">
              <h3 className="text-4xl md:text-5xl font-bold mb-6 text-white">
                Ready to Make a
                <span className="block bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent">
                  Blue Impact?
                </span>
              </h3>
              <div className="w-24 h-1 bg-gradient-to-r from-cyan-300 to-blue-300 mx-auto rounded-full mb-6"></div>
              <p className="text-xl text-blue-100 max-w-2xl mx-auto leading-relaxed">
                Join{" "}
                <span className="font-semibold text-cyan-300">BlueDex</span>{" "}
                today and start profiting from sustainability while helping
                protect our precious marine ecosystems.
              </p>
            </div>

            {/* Enhanced CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-12">
              <Link href="/marketplace">
                <button className="group bg-white text-blue-600 px-8 py-4 rounded-full text-lg font-semibold hover:bg-blue-50 transition-all duration-300 transform hover:scale-105 flex items-center shadow-2xl hover:shadow-blue-300/50">
                  <span>Get Started Now</span>
                  <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform duration-300" />
                </button>
              </Link>

              <Link href="/marketplace">
                <button className="group border-2 border-white/50 text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-white/10 transition-all duration-300 transform hover:scale-105 flex items-center backdrop-blur-sm">
                  <Wallet className="mr-2 group-hover:scale-110 transition-transform duration-300" />
                  <span>Connect Wallet</span>
                </button>
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3">
                  <Shield className="w-6 h-6 text-cyan-300" />
                </div>
                <h4 className="text-lg font-semibold text-white mb-2">
                  Blockchain Secured
                </h4>
                <p className="text-blue-200 text-sm">
                  All transactions protected by smart contracts
                </p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3">
                  <Globe className="w-6 h-6 text-cyan-300" />
                </div>
                <h4 className="text-lg font-semibold text-white mb-2">
                  Global Network
                </h4>
                <p className="text-blue-200 text-sm">
                  Access worldwide blue carbon markets
                </p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3">
                  <Leaf className="w-6 h-6 text-cyan-300" />
                </div>
                <h4 className="text-lg font-semibold text-white mb-2">
                  Verified Impact
                </h4>
                <p className="text-blue-200 text-sm">
                  Transparent environmental reporting
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;
