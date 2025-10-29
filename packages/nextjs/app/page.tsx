"use client";

import { useState } from "react";
import { formatEther, parseEther } from "viem";
import { useAccount } from "wagmi";
import Dashboard from "~~/components/Dashboard";
import { Address } from "~~/components/scaffold-eth";
import { useDeployedContractInfo, useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

const Home = () => {
  const { data: deployedContract } = useDeployedContractInfo("TransparentDonation");
  const { address: userAddress } = useAccount();

  const { data: contractOwner } = useScaffoldReadContract({
    contractName: "TransparentDonation",
    functionName: "owner",
  });

  // NEW: Get contract balance
  const { data: contractBalance } = useScaffoldReadContract({
    contractName: "TransparentDonation",
    functionName: "getContractBalance",
  });

  const [donationAmount, setDonationAmount] = useState("0.01");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expensePurpose, setExpensePurpose] = useState("");
  const [proofHash, setProofHash] = useState("");

  const { writeContractAsync: donate, isPending: isDonating } = useScaffoldWriteContract({
    contractName: "TransparentDonation",
  });

  const { writeContractAsync: logExpense, isPending: isLoggingExpense } = useScaffoldWriteContract({
    contractName: "TransparentDonation",
  });

  const handleDonate = async () => {
    try {
      await donate({
        functionName: "donate",
        value: parseEther(donationAmount || "0"),
      });
      alert(`Donation of ${donationAmount} ETH successful!`);
    } catch (error) {
      console.error("Donation failed:", error);
    }
  };

  const handleLogExpense = async () => {
    try {
      await logExpense({
        functionName: "logExpense",
        args: [parseEther(expenseAmount || "0"), expensePurpose, proofHash],
      });
      alert(`Expense logged: ${expenseAmount} ETH for ${expensePurpose}`);
      setExpenseAmount("");
      setExpensePurpose("");
      setProofHash("");
    } catch (error) {
      console.error("Expense logging failed:", error);
    }
  };

  const isOwner = userAddress?.toLowerCase() === contractOwner?.toLowerCase();

  // Check if there's enough balance for the expense
  const expenseAmountBigInt = expenseAmount ? parseEther(expenseAmount) : BigInt(0);
  const hasEnoughBalance = contractBalance ? expenseAmountBigInt <= contractBalance : false;

  // Calculate button disabled state
  const isExpenseButtonDisabled =
    isLoggingExpense ||
    !expenseAmount ||
    parseFloat(expenseAmount) <= 0 ||
    !expensePurpose.trim() ||
    !proofHash.trim() ||
    !isOwner ||
    !hasEnoughBalance;

  return (
    <>
      <div className="relative min-h-screen">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10 -z-10"></div>

        <div className="flex flex-col items-center pt-16 pb-12 px-4">
          <div className="badge badge-primary badge-lg gap-2 mb-4 shadow-lg">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
            100% Transparent & Auditable with Proof Verification
          </div>

          <h1 className="text-center mb-6">
            <span className="block text-3xl md:text-4xl font-bold text-primary mb-2">Transparent Donation Tracker</span>
            <span className="block text-5xl md:text-6xl font-black bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              DAO/NGO Project
            </span>
          </h1>

          <div className="card bg-base-100 shadow-2xl border border-base-300 max-w-md">
            <div className="card-body items-center text-center p-6">
              <div className="flex items-center gap-2 mb-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-primary"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <p className="font-semibold text-sm opacity-70">Smart Contract</p>
              </div>
              <Address address={deployedContract?.address} />

              {/* NEW: Contract Balance Display */}
              <div className="mt-4 p-3 bg-primary/10 rounded-lg w-full">
                <p className="text-xs opacity-70 mb-1">Contract Balance</p>
                <p className="text-2xl font-bold text-primary">
                  {contractBalance ? Number(formatEther(contractBalance)).toFixed(4) : "0.0000"} ETH
                </p>
              </div>

              <p className="text-sm mt-3 opacity-80">
                Every donation is recorded on-chain. Every expense includes verifiable proof.
              </p>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* DONATION CARD */}
            <div className="card bg-base-100 shadow-2xl border border-primary/20 hover:shadow-primary/20 transition-all duration-300">
              <div className="card-body">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-primary/10 rounded-full">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-primary"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <h2 className="card-title text-2xl">Make a Donation</h2>
                </div>

                <p className="text-sm opacity-70 mb-6">
                  Support the cause with cryptocurrency. Your contribution is permanently recorded on the blockchain.
                </p>

                <div className="form-control gap-4">
                  <div className="relative">
                    <input
                      type="number"
                      step="0.001"
                      placeholder="0.01"
                      className="input input-bordered input-primary w-full text-lg font-semibold pr-16"
                      value={donationAmount}
                      onChange={e => setDonationAmount(e.target.value)}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-primary">ETH</span>
                  </div>

                  <button
                    className={`btn btn-primary btn-lg w-full gap-2 ${isDonating ? "loading" : ""}`}
                    onClick={handleDonate}
                    disabled={isDonating || !donationAmount || parseFloat(donationAmount) <= 0}
                  >
                    {!isDonating && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                        />
                      </svg>
                    )}
                    {isDonating ? "Processing..." : "Donate Now"}
                  </button>
                </div>

                <div className="alert alert-info shadow-lg mt-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    className="stroke-current shrink-0 w-6 h-6"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    ></path>
                  </svg>
                  <span className="text-xs">Need test ETH? Use the faucet in the bottom left!</span>
                </div>
              </div>
            </div>

            {/* EXPENSE LOG CARD WITH PROOF */}
            <div className="card bg-base-100 shadow-2xl border border-secondary/20 hover:shadow-secondary/20 transition-all duration-300">
              <div className="card-body">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-secondary/10 rounded-full">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-secondary"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <h2 className="card-title text-2xl">Expense Audit Log</h2>
                </div>

                <p className="text-sm opacity-70 mb-6">
                  Record verified expenses with proof. All expenses require IPFS hash or receipt URL.
                </p>

                <div className="form-control gap-4">
                  <div className="relative">
                    <input
                      type="number"
                      step="0.001"
                      placeholder="0.005"
                      className="input input-bordered input-secondary w-full pr-16"
                      value={expenseAmount}
                      onChange={e => setExpenseAmount(e.target.value)}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-secondary">ETH</span>
                  </div>

                  <textarea
                    placeholder="Purpose (e.g., Purchased 100 meals for homeless shelter)"
                    className="textarea textarea-bordered textarea-secondary w-full h-20"
                    value={expensePurpose}
                    onChange={e => setExpensePurpose(e.target.value)}
                  />

                  {/* PROOF HASH INPUT */}
                  <div className="form-control">
                    <label className="label">
                      <span className="label-text font-semibold flex items-center gap-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                          />
                        </svg>
                        Proof of Execution (Required)
                      </span>
                    </label>
                    <input
                      type="text"
                      placeholder="IPFS hash or URL (e.g., QmX... or https://...)"
                      className="input input-bordered input-secondary w-full"
                      value={proofHash}
                      onChange={e => setProofHash(e.target.value.trim())}
                    />
                    <label className="label">
                      <span className="label-text-alt text-xs">
                        Upload receipt/photo to IPFS (Pinata/Web3.Storage) and paste the hash here
                      </span>
                    </label>
                  </div>

                  {/* NEW: Insufficient Balance Warning */}
                  {isOwner && expenseAmount && parseFloat(expenseAmount) > 0 && !hasEnoughBalance && (
                    <div className="alert alert-error shadow-lg">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="stroke-current shrink-0 h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <div>
                        <div className="text-sm font-bold">Insufficient Contract Balance!</div>
                        <div className="text-xs">
                          Need {expenseAmount} ETH but contract only has{" "}
                          {contractBalance ? Number(formatEther(contractBalance)).toFixed(4) : "0"} ETH
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    className={`btn btn-secondary btn-lg w-full gap-2 ${isLoggingExpense ? "loading" : ""}`}
                    onClick={handleLogExpense}
                    disabled={isExpenseButtonDisabled}
                  >
                    {!isLoggingExpense && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                        />
                      </svg>
                    )}
                    {isLoggingExpense ? "Recording..." : "Log Expense with Proof"}
                  </button>
                </div>

                {isOwner ? (
                  <div className="alert alert-success shadow-lg mt-4">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="stroke-current shrink-0 h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span className="text-sm font-semibold">You are the contract owner</span>
                  </div>
                ) : (
                  <div className="alert alert-warning shadow-lg mt-4">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="stroke-current shrink-0 h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                    <span className="text-xs">Only owner can log expenses</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-base-200 py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-4">Live Transparency Dashboard</h2>
              <p className="text-lg opacity-70">Real-time view of all donations and expenses with verifiable proof</p>
            </div>
            <Dashboard isOwner={isOwner} />
          </div>
        </div>
      </div>
    </>
  );
};

export default Home;
