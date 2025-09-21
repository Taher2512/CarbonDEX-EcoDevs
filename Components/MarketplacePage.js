"use client";
import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { CopyIcon } from "lucide-react";
import { Alert, AlertDescription } from "../src/components/ui/alert";
import Navbar from "./Navbar2";
import { motion } from "framer-motion";
import { useAddress, useContract, useSigner } from "@thirdweb-dev/react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../config";
import { format } from "date-fns";
import { ethers } from "ethers";
import Footer from "./Footer";

const tokenAddress = "0x2181dCA9782E00C217D9a0e9570919A39EF530d8";
const exchangeAddress = "0x2f5e216a8096e6e65228Fab61a1e3D246f718c0E";
const priceFeedAddress = "0x4aDC67696bA383F43DD60A9e78F2C97Fbbfc7cb1";
const CarbonCreditTokenABI = require("../src/app/utils/CarbonCreditToken.json");
const CarbonCreditExchangeABI = require("../src/app/utils/CarbonCreditExchange.json");
const AggregatorV3InterfaceABI = require("../src/app/utils/AggregatorV3Interface.json");

const MarketplacePage = () => {
  const [selectedToken, setSelectedToken] = useState("CCT");
  const [chartData, setChartData] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState(null);
  const [myBalance, setMyBalance] = useState(0);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [buyAmount, setBuyAmount] = useState("");
  const [totalCost, setTotalCost] = useState(0);
  const [totalListings, setTotalListings] = useState(0);
  const [listings, setListings] = useState([]);
  const [activeTab, setActiveTab] = useState("marketplace");
  const [copiedMessage, setCopiedMessage] = useState("");
  const [selectedTab, setSelectedTab] = useState("price");

  const address = useAddress();
  const signer = useSigner();

  const { contract: token, isLoading: isTokenLoading } = useContract(
    tokenAddress,
    CarbonCreditTokenABI
  );
  const { contract: exchange, isLoading: isExchangeLoading } = useContract(
    exchangeAddress,
    CarbonCreditExchangeABI
  );
  const { contract: priceFeed, isLoading: isPriceFeedLoading } = useContract(
    priceFeedAddress,
    AggregatorV3InterfaceABI
  );

  useEffect(() => {
    fetchChartData();
    const priceUpdateInterval = setInterval(fetchLatestPrice, 60000);
    return () => clearInterval(priceUpdateInterval);
  }, [selectedToken]);

  useEffect(() => {
    setTotalCost(Number(buyAmount) * currentPrice);
  }, [buyAmount, currentPrice]);

  useEffect(() => {
    const listingsQuery = query(
      collection(db, "listings"),
      orderBy("createdAt", "desc")
    );
    const transactionsQuery = query(
      collection(db, "transactions"),
      orderBy("createdAt", "desc")
    );

    const unsubscribeListings = onSnapshot(listingsQuery, (querySnapshot) => {
      const listingsArray = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setListings(listingsArray);
      setTotalListings(listingsArray.length);
    });

    const unsubscribeTransactions = onSnapshot(
      transactionsQuery,
      (querySnapshot) => {
        const transactionsArray = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setTransactions(transactionsArray);
      }
    );

    return () => {
      unsubscribeListings();
      unsubscribeTransactions();
    };
  }, []);

  useEffect(() => {
    getMyBalance();
  }, [address, token]);

  const getMyBalance = async () => {
    if (address && token) {
      try {
        const balance = await token.call("balanceOf", [address]);
        setMyBalance(ethers.utils.formatUnits(balance.toString(), 18));
      } catch (error) {
        console.error("Error fetching balance:", error);
      }
    }
  };

  const fetchLatestPrice = async () => {
    try {
      const response = await fetch(
        "https://api.coingecko.com/api/v3/simple/price?ids=moss-carbon-credit&vs_currencies=usd"
      );
      const data = await response.json();
      const latestPrice = data["moss-carbon-credit"].usd;
      setCurrentPrice(latestPrice * 100);
    } catch (error) {
      console.error("Error fetching latest price:", error);
      setError("Failed to fetch the latest price. Please try again later.");
    }
  };

  const fetchChartData = async () => {
    try {
      const response = await fetch(
        "https://api.coingecko.com/api/v3/coins/moss-carbon-credit/market_chart?vs_currency=usd&days=30"
      );
      const data = await response.json();
      const formattedData = data.prices.map(([timestamp, price]) => ({
        date: format(new Date(timestamp), "dd-MMM-yy"),
        price: price * 100,
        volume:
          data.total_volumes.find(
            ([volumeTimestamp, _]) => volumeTimestamp === timestamp
          )?.[1] || 0,
      }));
      setChartData(formattedData);
      setCurrentPrice(formattedData[formattedData.length - 1].price);
    } catch (error) {
      console.error("Error fetching chart data:", error);
      setError("Failed to fetch chart data. Please try again later.");
    }
  };

  async function getLatestEthUsdPrice() {
    const priceFeed = new ethers.Contract(
      priceFeedAddress,
      AggregatorV3InterfaceABI,
      signer
    );
    const latestRoundData = await priceFeed.latestRoundData();
    const price = ethers.utils.formatUnits(latestRoundData.answer, 8);
    return Math.round(price);
  }

  const handleBuyListedTokens = async (
    id,
    amount,
    sellerUSDTokenPrice,
    seller
  ) => {
    try {
      if (!address || !signer || !token || !exchange) {
        throw new Error(
          "Signer, provider, or contract instance is not properly initialized."
        );
      }

      const totalUSDPrice = ethers.utils.parseUnits(
        (amount * sellerUSDTokenPrice).toString(),
        18
      );
      const ethPrice = await getLatestEthUsdPrice();
      const priceInWei = totalUSDPrice.div(ethPrice);
      const newPriceInWei = priceInWei.add(
        ethers.utils.parseUnits("0.0001", 18)
      );

      const accountBalance = await signer.provider.getBalance(address);
      if (accountBalance.lt(newPriceInWei)) {
        alert("Insufficient funds for the transaction");
        return;
      }

      try {
        const tx = await exchange.call(
          "buyListedTokens",
          [amount, sellerUSDTokenPrice, seller],
          {
            value: newPriceInWei,
          }
        );
        alert("Tokens purchased successfully!");

        const transactionData = {
          buyer: address,
          seller: seller,
          amount: amount,
          price: sellerUSDTokenPrice,
          createdAt: serverTimestamp(),
        };
        await addDoc(collection(db, "transactions"), transactionData);
        await deleteDoc(doc(db, "listings", id));
      } catch (gasError) {
        console.error("Gas estimation failed:", gasError);
        alert("Gas estimation failed. See console for details.");
      }
    } catch (error) {
      console.error("Error buying tokens!", error);
      alert("Error buying tokens. Please try again later...", error);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedMessage("Address copied to clipboard!");
    setTimeout(() => {
      setCopiedMessage("");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-6">
        <Navbar />
      </div>

      {/* Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/90 to-indigo-600/90"></div>
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='12' cy='12' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        ></div>
        <div className="relative max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center mb-3">
                <div className="w-1 h-8 bg-white/80 rounded-full mr-4"></div>
                <h1 className="text-2xl lg:text-3xl font-bold text-white">
                  Carbon Credit Marketplace
                </h1>
              </div>
              <p className="text-blue-100 text-base lg:text-lg max-w-2xl">
                Trade verified blue carbon credits in a secure, transparent
                environment
              </p>
            </div>
            <div className="lg:text-right">
              <div className="inline-flex items-center bg-white/15 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <div className="text-center">
                  <p className="text-sm text-blue-100 mb-1">Live Price</p>
                  <p className="text-2xl lg:text-3xl font-bold text-white">
                    ${currentPrice.toFixed(2)}
                  </p>
                  <p className="text-xs text-blue-200 mt-1">BCT/USD</p>
                </div>
                <div className="w-3 h-3 bg-emerald-400 rounded-full ml-4 animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Account Overview */}
        <motion.div
          className="bg-white/70 backdrop-blur-sm rounded-2xl border border-slate-200/50 p-8 mb-8 shadow-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center mb-6">
            <div className="w-3 h-8 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-full mr-4"></div>
            <h2 className="text-xl font-bold text-slate-800">Your Account</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200/50">
              <p className="text-sm text-slate-600 mb-2">Balance</p>
              <p className="text-3xl font-bold text-slate-900">
                {myBalance} BCT
              </p>
              <p className="text-sm text-blue-600 font-medium">
                ${(myBalance * currentPrice).toFixed(2)} USD
              </p>
            </div>
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-200/50">
              <p className="text-sm text-slate-600 mb-2">Account Type</p>
              <p className="text-xl font-bold text-slate-900">Standard</p>
              <p className="text-sm text-emerald-600 font-medium">
                Active Member
              </p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200/50">
              <p className="text-sm text-slate-600 mb-2">Member Since</p>
              <p className="text-xl font-bold text-slate-900">
                {new Intl.DateTimeFormat("en-US", {
                  month: "short",
                  year: "numeric",
                }).format(new Date())}
              </p>
              <p className="text-sm text-purple-600 font-medium">
                Verified User
              </p>
            </div>
          </div>
        </motion.div>

        {/* Chart Section */}
        <motion.div
          className="bg-white/70 backdrop-blur-sm rounded-2xl border border-slate-200/50 p-8 mb-8 shadow-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <div className="w-3 h-8 bg-gradient-to-b from-emerald-500 to-teal-600 rounded-full mr-4"></div>
              <h2 className="text-xl font-bold text-slate-800">Price Chart</h2>
            </div>
            <div className="flex space-x-2 bg-slate-100 rounded-xl p-1">
              <button
                className={`px-6 py-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  selectedTab === "price"
                    ? "bg-white text-blue-600 shadow-md"
                    : "text-slate-600 hover:bg-white/50"
                }`}
                onClick={() => setSelectedTab("price")}
              >
                Price
              </button>
              <button
                className={`px-6 py-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  selectedTab === "volume"
                    ? "bg-white text-blue-600 shadow-md"
                    : "text-slate-600 hover:bg-white/50"
                }`}
                onClick={() => setSelectedTab("volume")}
              >
                Volume
              </button>
            </div>
          </div>

          {error ? (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                {selectedTab === "price" ? (
                  <LineChart data={chartData}>
                    <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                    <YAxis stroke="#6b7280" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="price"
                      stroke="#2563eb"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                ) : (
                  <BarChart data={chartData}>
                    <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                    <YAxis stroke="#6b7280" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                      }}
                    />
                    <Bar dataKey="volume" fill="#2563eb" />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          )}
        </motion.div>

        {/* Token Details */}
        <motion.div
          className="bg-white/70 backdrop-blur-sm rounded-2xl border border-slate-200/50 p-8 mb-8 shadow-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center mb-6">
            <div className="w-3 h-8 bg-gradient-to-b from-purple-500 to-pink-600 rounded-full mr-4"></div>
            <h2 className="text-xl font-bold text-slate-800">Token Details</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-6 border border-slate-200">
              <p className="text-sm text-slate-500 mb-2">Name</p>
              <p className="font-bold text-slate-900 text-lg">
                Blue Carbon Credit
              </p>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
              <p className="text-sm text-slate-500 mb-2">Symbol</p>
              <p className="font-bold text-slate-900 text-lg">BCT</p>
            </div>
            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-6 border border-emerald-200">
              <p className="text-sm text-slate-500 mb-2">Price</p>
              <p className="font-bold text-slate-900 text-lg">
                ${currentPrice.toFixed(4)}
              </p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
              <p className="text-sm text-slate-500 mb-2">Contract</p>
              <div className="flex items-center space-x-2">
                <p className="font-bold text-slate-900">
                  {tokenAddress.slice(0, 6)}...{tokenAddress.slice(-4)}
                </p>
                <button
                  onClick={() => handleCopy(tokenAddress)}
                  className="text-blue-600 hover:text-blue-700 transition-colors p-1 hover:bg-blue-50 rounded"
                >
                  <CopyIcon size={16} />
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Trading Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex space-x-1 mb-6 bg-white/60 backdrop-blur-sm rounded-xl p-2 border border-slate-200/50 w-fit">
            <button
              className={`px-6 py-3 text-sm font-semibold transition-all duration-200 rounded-lg ${
                activeTab === "marketplace"
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg"
                  : "text-slate-600 hover:text-blue-600 hover:bg-blue-50"
              }`}
              onClick={() => setActiveTab("marketplace")}
            >
              Active Listings
            </button>
            <button
              className={`px-6 py-3 text-sm font-semibold transition-all duration-200 rounded-lg ${
                activeTab === "transactions"
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg"
                  : "text-slate-600 hover:text-blue-600 hover:bg-blue-50"
              }`}
              onClick={() => setActiveTab("transactions")}
            >
              Transaction History
            </button>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-2xl border border-slate-200/50 overflow-hidden shadow-lg">
            {activeTab === "marketplace" && (
              <div>
                <div className="px-8 py-6 bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
                  <div className="flex items-center">
                    <div className="w-3 h-6 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-full mr-4"></div>
                    <h3 className="text-xl font-bold text-slate-800">
                      Available Listings
                    </h3>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gradient-to-r from-slate-100 to-slate-200">
                      <tr>
                        <th className="px-8 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-8 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                          Seller
                        </th>
                        <th className="px-8 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                          Amount
                        </th>
                        <th className="px-8 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                          Price
                        </th>
                        <th className="px-8 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {listings.map((listing, index) => (
                        <tr
                          key={listing.id}
                          className={`hover:bg-blue-50/50 transition-colors ${
                            index % 2 === 0 ? "bg-white/50" : "bg-slate-50/50"
                          }`}
                        >
                          <td className="px-8 py-5 text-sm font-medium text-slate-900">
                            {format(
                              new Date(listing.createdAt.toDate()),
                              "MMM dd, yyyy"
                            )}
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex items-center space-x-3">
                              <span className="text-sm font-semibold text-slate-900 bg-slate-100 px-3 py-1 rounded-lg">
                                {listing.address.slice(0, 6)}...
                                {listing.address.slice(-4)}
                              </span>
                              <button
                                onClick={() => handleCopy(listing.address)}
                                className="text-blue-600 hover:text-blue-700 transition-colors p-1 hover:bg-blue-50 rounded"
                              >
                                <CopyIcon size={14} />
                              </button>
                            </div>
                          </td>
                          <td className="px-8 py-5 text-sm font-bold text-slate-900">
                            <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-lg">
                              {listing.amount} BCT
                            </span>
                          </td>
                          <td className="px-8 py-5 text-sm font-bold text-slate-900">
                            <span className="text-lg">${listing.price}</span>
                          </td>
                          <td className="px-8 py-5">
                            {listing.address !== address && (
                              <button
                                onClick={() => {
                                  if (address) {
                                    handleBuyListedTokens(
                                      listing.id,
                                      listing.amount,
                                      listing.price,
                                      listing.address
                                    );
                                  } else {
                                    alert(
                                      "Please connect your wallet to buy tokens"
                                    );
                                  }
                                }}
                                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg"
                              >
                                Buy Now
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {listings.length === 0 && (
                    <div className="px-8 py-16 text-center">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full"></div>
                      </div>
                      <p className="text-slate-500 text-lg">
                        No active listings available
                      </p>
                      <p className="text-slate-400 text-sm mt-2">
                        Check back later for new opportunities
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "transactions" && (
              <div>
                <div className="px-8 py-6 bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
                  <div className="flex items-center">
                    <div className="w-3 h-6 bg-gradient-to-b from-emerald-500 to-teal-600 rounded-full mr-4"></div>
                    <h3 className="text-xl font-bold text-slate-800">
                      Recent Transactions
                    </h3>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gradient-to-r from-slate-100 to-slate-200">
                      <tr>
                        <th className="px-8 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-8 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                          Buyer
                        </th>
                        <th className="px-8 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                          Seller
                        </th>
                        <th className="px-8 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                          Amount
                        </th>
                        <th className="px-8 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                          Price
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {transactions.map((transaction, index) => (
                        <tr
                          key={transaction.id}
                          className={`hover:bg-blue-50/50 transition-colors ${
                            index % 2 === 0 ? "bg-white/50" : "bg-slate-50/50"
                          }`}
                        >
                          <td className="px-8 py-5 text-sm font-medium text-slate-900">
                            {format(
                              new Date(transaction.createdAt.toDate()),
                              "MMM dd, yyyy"
                            )}
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex items-center space-x-3">
                              <span className="text-sm font-semibold text-slate-900 bg-blue-100 px-3 py-1 rounded-lg">
                                {transaction.buyer.slice(0, 6)}...
                                {transaction.buyer.slice(-4)}
                              </span>
                              <button
                                onClick={() => handleCopy(transaction.buyer)}
                                className="text-blue-600 hover:text-blue-700 transition-colors p-1 hover:bg-blue-50 rounded"
                              >
                                <CopyIcon size={14} />
                              </button>
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex items-center space-x-3">
                              <span className="text-sm font-semibold text-slate-900 bg-purple-100 px-3 py-1 rounded-lg">
                                {transaction.seller.slice(0, 6)}...
                                {transaction.seller.slice(-4)}
                              </span>
                              <button
                                onClick={() => handleCopy(transaction.seller)}
                                className="text-blue-600 hover:text-blue-700 transition-colors p-1 hover:bg-blue-50 rounded"
                              >
                                <CopyIcon size={14} />
                              </button>
                            </div>
                          </td>
                          <td className="px-8 py-5 text-sm font-bold text-slate-900">
                            <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-lg">
                              {transaction.amount} BCT
                            </span>
                          </td>
                          <td className="px-8 py-5 text-sm font-bold text-slate-900">
                            <span className="text-lg">
                              ${transaction.price}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {transactions.length === 0 && (
                    <div className="px-8 py-16 text-center">
                      <div className="w-16 h-16 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                        <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full"></div>
                      </div>
                      <p className="text-slate-500 text-lg">
                        No transactions found
                      </p>
                      <p className="text-slate-400 text-sm mt-2">
                        Your trading history will appear here
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {copiedMessage && (
        <div className="fixed bottom-6 right-6 bg-gradient-to-r from-slate-800 to-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-sm">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
            <span className="font-medium">{copiedMessage}</span>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default MarketplacePage;
