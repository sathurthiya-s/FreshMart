import { useEffect, useState } from "react";
import API from "../api/api";
import DashboardLayout from "../layouts/DashboardLayout";
import { Gift, Star, TrendingUp, Wallet } from "lucide-react";

export default function Rewards() {

  const [data, setData] = useState({
    earned: 0,
    used: 0,
    balance: 0
  });

  const loadRewards = async () => {
    try {
      const res = await API.get("/rewards/");
      setData(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    loadRewards();
  }, []);

  return (
    <DashboardLayout>

      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-white to-pink-50 p-6">

        {/* HEADER */}
        <div className="bg-gradient-to-r from-yellow-400 to-pink-500 text-white p-8 rounded-3xl shadow-2xl flex justify-between items-center">

          <div>
            <h1 className="text-4xl font-black">My Rewards</h1>
            <p className="text-yellow-100 mt-2">
              Earn & Redeem your loyalty points
            </p>
          </div>

          <Gift size={60} />

        </div>

        {/* CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">

          <div className="bg-white p-6 rounded-3xl shadow-xl">
            <Star className="text-yellow-500" />
            <h2 className="text-3xl font-black mt-3">{data.earned}</h2>
            <p className="text-gray-500">Total Earned</p>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-xl">
            <TrendingUp className="text-red-500" />
            <h2 className="text-3xl font-black mt-3">{data.used}</h2>
            <p className="text-gray-500">Used Points</p>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-xl">
            <Wallet className="text-green-500" />
            <h2 className="text-3xl font-black mt-3">{data.balance}</h2>
            <p className="text-gray-500">Available Balance</p>
          </div>

        </div>

        {/* INFO BOX */}
        <div className="mt-8 bg-white p-6 rounded-3xl shadow-xl">
          <h2 className="text-xl font-black mb-2">How it works</h2>
          <p className="text-gray-600">
            Earn 1 point for every ₹10 spent. Redeem points during checkout for discounts.
          </p>
        </div>

      </div>

    </DashboardLayout>
  );
}