"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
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
import {
  User,
  CreditCard,
  Briefcase,
  Settings,
  HelpCircle,
  X,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import { Alert, AlertDescription } from "./Alert";
import { Card, CardHeader, CardContent, CardFooter } from "./Card";
import { Modal, ModalHeader, ModalBody, ModalFooter } from "./Modal";
import {
  ConnectWallet,
  useAddress,
  useContract,
  useSigner,
} from "@thirdweb-dev/react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { db } from "../config";
import { ethers } from "ethers";
import Navbar from "./Navbar2";
import { format } from "date-fns";
import Footer from "./Footer";

const tokenAddress = "0x2181dCA9782E00C217D9a0e9570919A39EF530d8";
const exchangeAddress = "0x2f5e216a8096e6e65228Fab61a1e3D246f718c0E";
const priceFeedAddress = "0x4aDC67696bA383F43DD60A9e78F2C97Fbbfc7cb1";
const CarbonCreditTokenABI = require("../src/app/utils/CarbonCreditToken.json");
const CarbonCreditExchangeABI = require("../src/app/utils/CarbonCreditExchange.json");
const AggregatorV3InterfaceABI = require("../src/app/utils/AggregatorV3Interface.json");

function SellPage() {
  const [chartData, setChartData] = useState([]);
  const [tokenAmount, setTokenAmount] = useState("");
  const [priceUSD, setPriceUSD] = useState("");
  const [listings, setListings] = useState([]);
  const [error, setError] = useState(null);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [portfolio, setPortfolio] = useState({
    credits: 100,
    cash: 5000,
    price: 10,
  });
  const [totalListings, setTotalListings] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [myBalance, setMyBalance] = useState(0);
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

  useEffect(() => {
    if (address) {
      const q = query(collection(db, "listings"), orderBy("createdAt", "desc"));

      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const arr = querySnapshot.docs
          .map((doc) => ({ id: doc.id, ...doc.data() }))
          .filter((item) => item.address === address);

        setListings(arr);
        setTotalListings(arr.length);
      });
      getMyBalance();

      return () => unsubscribe();
    }
  }, [address]);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const response = await fetch(
          "https://api.coingecko.com/api/v3/coins/moss-carbon-credit/market_chart?vs_currency=usd&days=30"
        );
        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }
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

        if (formattedData.length > 0) {
          setCurrentPrice(formattedData[formattedData.length - 1].price);
        }
      } catch (err) {
        console.error("Error fetching chart data:", err);
        setError("Failed to load chart data. Please try again later.");
      }
    };

    getMyBalance();
    fetchChartData();
  }, []);

  async function getLatestEthUsdPrice() {
    const priceFeed = new ethers.Contract(
      priceFeedAddress,
      AggregatorV3InterfaceABI,
      signer
    );
    const latestRoundData = await priceFeed.latestRoundData();
    const price = ethers.utils.formatUnits(latestRoundData.answer, 8);
    setEthUsdPrice(Math.round(price));
    return Math.round(price);
  }

  const createListing = async (tokenAmount) => {
    const tokenAmountInWei = ethers.utils.parseUnits(
      tokenAmount.toString(),
      18
    );
    try {
      const tokenBalance = await token.call("balanceOf", [address]);
      const q = query(
        collection(db, "listings"),
        where("address", "==", address)
      );
      const querySnapshot = await getDocs(q);
      const totalListedTokens = querySnapshot.docs.reduce((acc, doc) => {
        const data = doc.data();
        const listedAmountInWei = ethers.utils.parseUnits(
          data.amount.toString(),
          18
        );
        return acc.add(listedAmountInWei);
      }, ethers.BigNumber.from(0));

      const availableBalance = tokenBalance.sub(totalListedTokens);
      if (availableBalance.lt(tokenAmountInWei)) {
        alert("Not enough tokens to list");
        return;
      }

      const approveTx = await token.call("approve", [
        exchangeAddress,
        tokenAmountInWei,
      ]);

      const allowance = await token.call("allowance", [
        address,
        exchangeAddress,
      ]);

      const listingData = {
        address: address,
        amount: tokenAmount,
        price: priceUSD,
        status: 0,
        createdAt: serverTimestamp(),
      };
      let res = await addDoc(collection(db, "listings"), listingData);
      setTokenAmount("");
      setPriceUSD("");
      setShowSuccessAlert(true);
      setTimeout(() => setShowSuccessAlert(false), 3000);
      setTotalListings(totalListings + 1);
    } catch (error) {
      console.error("Error creating listing:", error);
    }
  };

  const handleCreateListing = async () => {
    if (tokenAmount && priceUSD) {
      try {
        await createListing(tokenAmount);
      } catch (error) {
        console.error("Error creating listing:", error);
        alert("Failed to create listing.");
      }
    }
  };

  const handleRemoveListing = (id) => {
    setSelectedId(id);
    setShowModal(true);
  };

  const confirmRemoveListing = async () => {
    try {
      await deleteDoc(doc(db, "listings", selectedId));
      setShowModal(false);
    } catch (error) {
      console.error("Error removing listing or reducing allowance:", error);
    }
  };

  const accountValue = portfolio.credits * portfolio.price + portfolio.cash;

  return (
    <div>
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
                    Sell Carbon Credits
                  </h1>
                </div>
                <p className="text-blue-100 text-base lg:text-lg max-w-2xl">
                  List your verified blue carbon credits for sale on the
                  marketplace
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
          <motion.div
            className="bg-white/70 backdrop-blur-sm rounded-2xl border border-slate-200/50 p-8 mb-8 shadow-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center mb-6">
              <div className="w-3 h-8 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-full mr-4"></div>
              <h2 className="text-xl font-bold text-slate-800 flex items-center">
                <User className="mr-2 text-blue-600" /> Account Overview
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200/50">
                <h3 className="text-sm text-slate-600 mb-2">Balance</h3>
                <p className="text-3xl font-bold text-slate-900">
                  {myBalance} BCT
                </p>
                <div className="mt-2 text-sm">
                  <p className="text-blue-600 font-medium">
                    Value: ${(myBalance * currentPrice).toFixed(2)}
                  </p>
                  <p className="text-slate-500">
                    Price: ${currentPrice.toFixed(2)} (per BCT)
                  </p>
                </div>
              </div>

              <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-200/50">
                <h3 className="text-sm text-slate-600 mb-2">Account Stats</h3>
                <p className="text-xl font-bold text-slate-900 mb-2">
                  Standard Account
                </p>
                <div className="space-y-1 text-sm">
                  <p className="text-emerald-600 font-medium">
                    Total Listings: {totalListings}
                  </p>
                  <p className="text-slate-500">
                    Member Since:{" "}
                    {new Intl.DateTimeFormat("en-GB", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    }).format(new Date())}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <motion.button
                className="flex flex-col items-center justify-center p-4 bg-white/80 backdrop-blur-sm rounded-xl hover:bg-white transition-all border border-slate-200/50 shadow-sm"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <CreditCard className="mb-2 text-blue-600" />
                <span className="text-sm text-slate-700 font-medium">
                  Deposit
                </span>
              </motion.button>
              <motion.button
                className="flex flex-col items-center justify-center p-4 bg-white/80 backdrop-blur-sm rounded-xl hover:bg-white transition-all border border-slate-200/50 shadow-sm"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Briefcase className="mb-2 text-blue-600" />
                <span className="text-sm text-slate-700 font-medium">
                  Withdraw
                </span>
              </motion.button>
              <motion.button
                className="flex flex-col items-center justify-center p-4 bg-white/80 backdrop-blur-sm rounded-xl hover:bg-white transition-all border border-slate-200/50 shadow-sm"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Settings className="mb-2 text-blue-600" />
                <span className="text-sm text-slate-700 font-medium">
                  Settings
                </span>
              </motion.button>
              <motion.button
                className="flex flex-col items-center justify-center p-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <HelpCircle className="mb-2 text-white" />
                <span className="text-sm text-white font-medium">Support</span>
              </motion.button>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            <motion.div
              className="lg:col-span-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="bg-white/70 backdrop-blur-sm border border-slate-200/50 shadow-lg rounded-2xl">
                <CardHeader className="p-8">
                  <div className="flex items-center">
                    <div className="w-3 h-6 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-full mr-4"></div>
                    <h2 className="text-xl font-bold text-slate-800">
                      Create Listing
                    </h2>
                  </div>
                </CardHeader>
                <CardContent className="px-8 pb-8">
                  <div className="space-y-6">
                    <div>
                      <label
                        htmlFor="tokenAmount"
                        className="block text-sm font-medium text-slate-700 mb-2"
                      >
                        Token Amount:
                      </label>
                      <input
                        type="number"
                        id="tokenAmount"
                        value={tokenAmount}
                        onChange={(e) => setTokenAmount(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        placeholder="Enter token amount"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="priceUSD"
                        className="block text-sm font-medium text-slate-700 mb-2"
                      >
                        Price in USD:
                      </label>
                      <input
                        type="number"
                        id="priceUSD"
                        value={priceUSD}
                        onChange={(e) => setPriceUSD(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        placeholder="Enter price in USD"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="bg-white/70 backdrop-blur-sm border border-slate-200/50 shadow-lg h-full rounded-2xl">
                <CardHeader className="p-8">
                  <div className="flex items-center">
                    <div className="w-3 h-6 bg-gradient-to-b from-emerald-500 to-teal-600 rounded-full mr-4"></div>
                    <h2 className="text-xl font-bold text-slate-800">
                      Transaction Overview
                    </h2>
                  </div>
                </CardHeader>
                <CardContent className="px-8">
                  {tokenAmount && priceUSD ? (
                    <div className="space-y-4">
                      <div className="flex items-center p-4 bg-blue-50 rounded-xl border border-blue-200/50">
                        <DollarSign className="mr-3 text-blue-600" size={20} />
                        <div>
                          <p className="text-sm text-slate-600">Amount</p>
                          <p className="font-semibold text-slate-900">
                            {tokenAmount} tokens
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center p-4 bg-emerald-50 rounded-xl border border-emerald-200/50">
                        <TrendingUp
                          className="mr-3 text-emerald-600"
                          size={20}
                        />
                        <div>
                          <p className="text-sm text-slate-600">
                            Price per token
                          </p>
                          <p className="font-semibold text-slate-900">
                            ${priceUSD}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center p-4 bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl border border-slate-300">
                        <DollarSign className="mr-3 text-slate-700" size={20} />
                        <div>
                          <p className="text-sm text-slate-600">Total Value</p>
                          <p className="font-bold text-slate-900 text-lg">
                            $
                            {(
                              parseFloat(tokenAmount) * parseFloat(priceUSD)
                            ).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 text-center">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                        <DollarSign className="text-blue-600" size={24} />
                      </div>
                      <p className="text-slate-500">
                        Enter token amount and price to see transaction details.
                      </p>
                    </div>
                  )}
                </CardContent>
                {tokenAmount && priceUSD && (
                  <CardFooter className="p-8 pt-0">
                    <button
                      onClick={() => {
                        if (address) {
                          handleCreateListing();
                        } else {
                          alert("Please connect your wallet first");
                        }
                      }}
                      className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-xl"
                    >
                      Confirm Listing
                    </button>
                  </CardFooter>
                )}
              </Card>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mb-8">
            <motion.div
              className="lg:col-span-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="bg-white/70 backdrop-blur-sm border border-slate-200/50 shadow-lg rounded-2xl">
                <CardHeader className="p-8">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-6 bg-gradient-to-b from-emerald-500 to-teal-600 rounded-full mr-4"></div>
                      <h2 className="text-xl font-bold text-slate-800">
                        Market Overview
                      </h2>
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
                </CardHeader>
                <CardContent className="px-8 pb-8">
                  {error ? (
                    <Alert
                      variant="destructive"
                      className="bg-red-50 border-red-200 text-red-800 rounded-xl"
                    >
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  ) : (
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        {selectedTab === "price" ? (
                          <LineChart data={chartData}>
                            <XAxis
                              dataKey="date"
                              stroke="#6b7280"
                              fontSize={12}
                            />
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
                            <XAxis
                              dataKey="date"
                              stroke="#6b7280"
                              fontSize={12}
                            />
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
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Card className="bg-white/70 backdrop-blur-sm border border-slate-200/50 shadow-lg h-full rounded-2xl">
                <CardHeader className="p-8">
                  <div className="flex items-center">
                    <div className="w-3 h-6 bg-gradient-to-b from-purple-500 to-pink-600 rounded-full mr-4"></div>
                    <h2 className="text-xl font-bold text-slate-800">
                      Current Price
                    </h2>
                  </div>
                </CardHeader>
                <CardContent className="h-3/4 flex items-center justify-center px-8">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-slate-900 mb-2">
                      ${currentPrice ? currentPrice.toFixed(2) : "-"}
                    </div>
                    <div className="text-sm text-slate-500">BCT/USD</div>
                    <div className="w-3 h-3 bg-emerald-400 rounded-full mx-auto mt-3 animate-pulse"></div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <div className="flex items-center mb-6">
              <div className="w-3 h-8 bg-gradient-to-b from-purple-500 to-pink-600 rounded-full mr-4"></div>
              <h2 className="text-xl font-bold text-slate-800">
                Your Listings
              </h2>
            </div>
            <div className="bg-white/70 backdrop-blur-sm border border-slate-200/50 rounded-2xl shadow-lg overflow-hidden">
              <div className="px-8 py-6 bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
                <h3 className="text-lg font-semibold text-slate-800">
                  Active Listings
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-slate-100 to-slate-200">
                    <tr>
                      <th className="px-8 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-8 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-8 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                        Price (USD)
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
                          {listing.createdAt &&
                            listing.createdAt.toDate() &&
                            format(
                              new Date(listing.createdAt.toDate()),
                              "dd-MMM-yyyy"
                            )}
                        </td>
                        <td className="px-8 py-5">
                          <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-lg font-semibold">
                            {listing.amount} BCT
                          </span>
                        </td>
                        <td className="px-8 py-5 text-sm font-bold text-slate-900">
                          <span className="text-lg">${listing.price}</span>
                        </td>
                        <td className="px-8 py-5">
                          <button
                            onClick={() => handleRemoveListing(listing.id)}
                            className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold py-2 px-4 rounded-lg transition-all shadow-md hover:shadow-lg"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {totalListings === 0 && (
                  <div className="px-8 py-16 text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full"></div>
                    </div>
                    <p className="text-slate-500 text-lg">No active listings</p>
                    <p className="text-slate-400 text-sm mt-2">
                      Create your first listing to start selling
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {showSuccessAlert && (
            <Alert className="mt-4 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-emerald-300 rounded-xl">
              <AlertDescription className="font-medium">
                Listing created successfully!
              </AlertDescription>
            </Alert>
          )}

          {showModal && (
            <Modal onClose={() => setShowModal(false)}>
              <ModalHeader>Confirm Removal</ModalHeader>
              <ModalBody>
                Are you sure you want to remove this listing?
              </ModalBody>
              <ModalFooter>
                <button
                  onClick={() => setShowModal(false)}
                  className="bg-slate-500 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded-lg mr-2"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmRemoveListing}
                  className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg"
                >
                  Confirm
                </button>
              </ModalFooter>
            </Modal>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default SellPage;
