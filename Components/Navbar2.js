"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { ConnectWallet } from "@thirdweb-dev/react";

const NavItem = ({ href, children, isActive }) => (
  <Link
    href={href}
    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
      isActive
        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg"
        : "text-slate-700 hover:text-blue-600 hover:bg-blue-100/50"
    }`}
  >
    {children}
  </Link>
);

const Navbar = ({
  logo,
  onConnectWallet,
  connectWalletText = "Connect Wallet",
  bgColor = "surface",
  textColor = "text-slate-900",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    { name: "Marketplace", href: "/marketplace" },
    { name: "Buy", href: "/buy" },
    { name: "Sell", href: "/sell" },
    { name: "Tokenize", href: "/tokenize" },
  ];

  return (
    <nav className="bg-gradient-to-r from-blue-50 to-indigo-50 backdrop-blur-md shadow-lg border border-blue-200/50 rounded-2xl py-4 my-4">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link
              href="/"
              className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"
            >
              CarbonDex
            </Link>
            <div className="hidden md:block">
              <div className="ml-12 flex items-center space-x-2">
                {navItems.map((item) => (
                  <NavItem
                    key={item.name}
                    href={item.href}
                    isActive={pathname === item.href}
                  >
                    {item.name}
                  </NavItem>
                ))}
              </div>
            </div>
          </div>
          <div className="hidden md:block">
            <ConnectWallet
              style={{
                background:
                  "linear-gradient(135deg, rgb(15 23 42), rgb(30 41 59))",
                color: "white",
                borderWidth: 0,
                borderRadius: "12px",
                padding: "12px 24px",
                fontWeight: "600",
                fontSize: "14px",
                boxShadow: "0 4px 12px rgba(15, 23, 42, 0.3)",
              }}
              theme={"dark"}
            />
          </div>
          <div className="-mr-2 flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-100/50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? (
                <X className="block h-5 w-5" />
              ) : (
                <Menu className="block h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden border-t border-blue-200/50 mt-2 bg-blue-50/95 backdrop-blur-sm rounded-b-2xl">
          <div className="px-4 pt-2 pb-3 space-y-1">
            {navItems.map((item) => (
              <NavItem
                key={item.name}
                href={item.href}
                isActive={pathname === item.href}
              >
                {item.name}
              </NavItem>
            ))}
          </div>
          <div className="pt-4 pb-3 border-t border-blue-200/50 px-4">
            <ConnectWallet
              style={{
                background:
                  "linear-gradient(135deg, rgb(15 23 42), rgb(30 41 59))",
                color: "white",
                borderWidth: 0,
                borderRadius: "12px",
                padding: "12px 24px",
                fontWeight: "600",
                fontSize: "14px",
                width: "100%",
                boxShadow: "0 4px 12px rgba(15, 23, 42, 0.3)",
              }}
              theme={"dark"}
            />
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
