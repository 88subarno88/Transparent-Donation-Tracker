"use client";

import { Address } from "~~/components/scaffold-eth";
import { useScaffoldReadContract } from "~~/hooks/scaffold-eth";
import { formatEther } from "viem";

type Donation = {
  donor: string;
  amount: bigint;
  timestamp: bigint;
};

type Expense = {
  amount: bigint;
  purpose: string;
  timestamp: bigint;
  proofHash: string;
};

const Dashboard = ({ isOwner }: { isOwner: boolean }) => {
  const { data: contractBalance } = useScaffoldReadContract({
    contractName: "TransparentDonation",
    functionName: "getContractBalance",
  });

  const { data: donations } = useScaffoldReadContract({
    contractName: "TransparentDonation",
    functionName: "getAllDonations",
  });

  const { data: expenses } = useScaffoldReadContract({
    contractName: "TransparentDonation",
    functionName: "getAllExpenses",
  });

  const formatTimestamp = (timestamp: bigint | undefined) => {
    if (!timestamp) return "N/A";
    return new Date(Number(timestamp) * 1000).toLocaleDateString();
  };
  
  const formatEth = (amount: bigint | undefined) => {
    if (!amount) return "0.00";
    return formatEther(amount);
  };

  // Helper to determine if proof is IPFS hash or URL
  const formatProofLink = (proofHash: string) => {
    // If it's already a full URL, return as-is
    if (proofHash.startsWith('http://') || proofHash.startsWith('https://')) {
      return proofHash;
    }
    
    // If it's an IPFS hash (Qm... or baf... or any CID format)
    // Check if it looks like an IPFS CID
    if (proofHash.match(/^(Qm[a-zA-Z0-9]{44}|baf[a-zA-Z0-9]+)$/)) {
      return `https://gateway.pinata.cloud/ipfs/${proofHash}`;
    }
    
    // Default: treat as IPFS hash
    return `https://gateway.pinata.cloud/ipfs/${proofHash}`;
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 mt-8">
      
      {/* BALANCE SUMMARY */}
      <div className="stats shadow bg-base-100 w-full mb-8">
        <div className="stat">
          <div className="stat-title">Current Funds Held</div>
          <div className="stat-value text-primary">
            {formatEth(contractBalance)} ETH
          </div>
          <div className="stat-desc">Total balance available for projects</div>
        </div>
        <div className="stat">
          <div className="stat-title">Total Donations Logged</div>
          <div className="stat-value">{donations?.length || 0}</div>
          <div className="stat-desc">All historical contributions</div>
        </div>
        <div className="stat">
          <div className="stat-title">Total Expenses Logged</div>
          <div className="stat-value text-secondary">{expenses?.length || 0}</div>
          <div className="stat-desc">Publicly audited spending events</div>
        </div>
      </div>

      {/* DONATIONS HISTORY */}
      <div className="bg-base-100 shadow p-6 rounded-box mb-8">
        <h3 className="text-2xl font-bold mb-4">Donation History (100% Transparent)</h3>
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr>
                <th>Donor</th>
                <th>Amount (ETH)</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {donations && donations.length > 0 ? (
                [...donations].reverse().map((d: Donation, index: number) => (
                  <tr key={index}>
                    <td><Address address={d.donor} /></td>
                    <td>{formatEth(d.amount)}</td>
                    <td>{formatTimestamp(d.timestamp)}</td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={3}>No donations recorded yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* EXPENSE HISTORY WITH PROOF LINKS */}
      <div className="bg-base-100 shadow p-6 rounded-box">
        <h3 className="text-2xl font-bold mb-4 text-secondary flex items-center gap-2">
          Expense Audit Trail (Immutable Proof)
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </h3>
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr>
                <th>Purpose</th>
                <th>Amount (ETH)</th>
                <th>Date</th>
                <th>Proof</th>
              </tr>
            </thead>
            <tbody>
              {expenses && expenses.length > 0 ? (
                [...expenses].reverse().map((e: Expense, index: number) => (
                  <tr key={index}>
                    <td>{e.purpose}</td>
                    <td>{formatEth(e.amount)}</td>
                    <td>{formatTimestamp(e.timestamp)}</td>
                    <td>
                      {e.proofHash ? (
                        <a 
                          href={formatProofLink(e.proofHash)} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-ghost gap-2 hover:btn-primary"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                          View Proof
                        </a>
                      ) : (
                        <span className="text-xs opacity-50">No proof</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={4}>No expenses logged yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
    </div>
  );
};

export default Dashboard;