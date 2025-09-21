"use client";
import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../src/components/ui/card";
import { Input } from "../src/components/ui/input";
import { Button } from "../src/components/ui/button";
import { Label } from "../src/components/ui/label";
import { Upload, FileCheck, Coins } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Navbar from "./Navbar2";
import { useAddress } from "@thirdweb-dev/react";
import Footer from "./Footer";

export default function Tokenize() {
  const [serialNo, setSerialNo] = useState("");
  const address1 = useAddress();
  const [address, setAddress] = useState("");
  const [image, setImage] = useState(null);
  const router = useRouter();
  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
    }
  };
  useEffect(() => {
    if (address1) {
      setAddress(address1);
    }
  }, [address1]);
  const handleTokenize = () => {
    // Implement tokenization logic here
    //how to go to a new page
    const queryParams = new URLSearchParams({
      serialNo: serialNo,
      address: address,
    }).toString();

    // Navigate to the new page
    if (!address1) {
      alert("Please connect wallet");
    } else if (!serialNo || !address || !image) {
      alert("Please fill all fields");
    } else {
      router.push(`/tokenizeConfirm?${queryParams}`);
    }
    //  router.push('/tokenizeConfirm')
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
                  Tokenize Certificate
                </h1>
              </div>
              <p className="text-blue-100 text-base lg:text-lg max-w-2xl">
                Convert your carbon credit certificate into digital tokens on
                the blockchain
              </p>
            </div>
            <div className="lg:text-right">
              <div className="inline-flex items-center bg-white/15 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <motion.div
                  className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full mr-4 flex items-center justify-center"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                >
                  <Coins className="w-6 h-6 text-white" />
                </motion.div>
                <div>
                  <p className="text-white/80 text-sm">Ready to</p>
                  <p className="text-white font-bold text-lg">Tokenize</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <div className="flex items-center mb-8">
            <div className="w-3 h-8 bg-gradient-to-b from-emerald-500 to-teal-600 rounded-full mr-4"></div>
            <h2 className="text-2xl font-bold text-slate-800">
              Certificate Details
            </h2>
          </div>

          <div className="max-w-2xl mx-auto">
            <Card className="bg-white/70 backdrop-blur-sm border border-slate-200/50 shadow-xl rounded-2xl overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
                <CardTitle className="text-xl font-bold text-slate-800 flex items-center">
                  <FileCheck className="w-6 h-6 mr-2 text-emerald-600" />
                  Upload & Verify Certificate
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-8">
                {/* Certificate Image Upload */}
                <div className="space-y-4">
                  <Label
                    htmlFor="image-upload"
                    className="text-base font-semibold text-slate-700"
                  >
                    Certificate Image
                  </Label>
                  <div className="flex items-center justify-center w-full">
                    <label
                      htmlFor="image-upload"
                      className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer bg-slate-50/50 hover:bg-slate-100/50 transition-all duration-300 group"
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        {!image && (
                          <motion.div
                            className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full mb-4 flex items-center justify-center group-hover:scale-110 transition-transform"
                            whileHover={{ scale: 1.1 }}
                          >
                            <Upload className="w-8 h-8 text-white" />
                          </motion.div>
                        )}
                        {image && (
                          <motion.img
                            src={URL.createObjectURL(image)}
                            alt="Certificate"
                            className="w-40 h-32 object-cover rounded-lg shadow-lg"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 200 }}
                          />
                        )}
                        {!image && (
                          <div className="text-center">
                            <p className="mb-2 text-lg font-semibold text-slate-700 group-hover:text-blue-600 transition-colors">
                              Click to upload certificate
                            </p>
                            <p className="text-sm text-slate-500">
                              PNG, JPG or PDF up to 10MB
                            </p>
                          </div>
                        )}
                      </div>
                      <input
                        id="image-upload"
                        type="file"
                        className="hidden"
                        onChange={handleImageChange}
                        accept="image/*"
                      />
                    </label>
                  </div>
                </div>

                {/* Serial Number */}
                <div className="space-y-4">
                  <Label
                    htmlFor="serial-no"
                    className="text-base font-semibold text-slate-700"
                  >
                    Serial Number
                  </Label>
                  <div className="relative">
                    <Input
                      id="serial-no"
                      placeholder="Enter certificate serial number"
                      value={serialNo}
                      onChange={(e) => setSerialNo(e.target.value)}
                      className="bg-white border-slate-300 text-slate-900 placeholder-slate-400 h-12 text-base rounded-lg focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Wallet Address */}
                <div className="space-y-4">
                  <Label
                    htmlFor="address"
                    className="text-base font-semibold text-slate-700"
                  >
                    Wallet Address
                  </Label>
                  <div className="relative">
                    <Input
                      id="address"
                      placeholder="Enter wallet address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="bg-white border-slate-300 text-slate-900 placeholder-slate-400 h-12 text-base rounded-lg focus:border-blue-500 focus:ring-blue-500"
                    />
                    {address1 && (
                      <div className="mt-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                        <p className="text-sm text-emerald-700">
                          <span className="font-semibold">
                            Connected wallet:
                          </span>{" "}
                          {address1}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-gradient-to-r from-slate-50 to-slate-100 border-t border-slate-200 p-8">
                <motion.div
                  className="w-full"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    onClick={handleTokenize}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <Coins className="w-5 h-5 mr-2" />
                    Tokenize Certificate
                  </Button>
                </motion.div>
              </CardFooter>
            </Card>
          </div>
        </motion.div>
      </div>
      <Footer />
    </div>
  );
}
