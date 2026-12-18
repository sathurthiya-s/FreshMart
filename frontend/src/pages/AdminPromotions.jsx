import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import API from "../api/api";

import {
  Megaphone,
  Gift,
  TrendingUp,
  IndianRupee,
  Percent,
  Plus,
  Calendar,
  Activity,
  Ticket,
  BarChart3,
} from "lucide-react";

export default function AdminPromotions() {
  const [coupons, setCoupons] = useState([]);

  const [form, setForm] = useState({
    coupon_code: "",
    discount_type: "PERCENTAGE",
    discount_value: "",
    minimum_order_amount: "",
    usage_limit: "",
    expiry_date: "",
  });

  const loadCoupons = async () => {
    try {
      const res = await API.get("/coupons/");
      setCoupons(res.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const createCoupon = async () => {
    try {
      await API.post("/coupons/create", {
        coupon_code: form.coupon_code,
        discount_type: form.discount_type,
        discount_value: Number(form.discount_value),
        minimum_order_amount: Number(
          form.minimum_order_amount
        ),
        usage_limit: Number(form.usage_limit),
        expiry_date: form.expiry_date,
      });

      alert("Campaign Created Successfully");

      setForm({
        coupon_code: "",
        discount_type: "PERCENTAGE",
        discount_value: "",
        minimum_order_amount: "",
        usage_limit: "",
        expiry_date: "",
      });

      loadCoupons();
    } catch (err) {
      console.log(err.response?.data || err);
      alert("Failed To Create Campaign");
    }
  };

  const totalCoupons = coupons.length;

  const activeCoupons = coupons.filter(
    (c) => c.is_active
  ).length;

  const totalUsage = coupons.reduce(
    (acc, c) => acc + (c.used_count || 0),
    0
  );

  const totalRevenueImpact = coupons.reduce(
    (acc, c) =>
      acc +
      (c.used_count || 0) *
        (c.discount_value || 0),
    0
  );

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-cyan-50 to-blue-100 p-6">

        {/* HEADER */}

        <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">

          <div className="flex flex-col lg:flex-row justify-between gap-5">

            <div className="flex items-center gap-4">

              <div className="w-16 h-16 rounded-3xl bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center">

                <Megaphone
                  className="text-white"
                  size={28}
                />

              </div>

              <div>

                <h1 className="text-3xl font-black text-gray-800">
                  Promotions Dashboard
                </h1>

                <p className="text-gray-500 mt-1">
                  Campaigns, Coupons & Revenue Analytics
                </p>

              </div>

            </div>

          </div>

        </div>

        {/* STATS */}

        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">

          <div className="bg-white p-5 rounded-3xl shadow-lg">

            <div className="flex justify-between">

              <div>

                <p className="text-gray-500 text-sm">
                  Total Campaigns
                </p>

                <h2 className="text-3xl font-black mt-2">
                  {totalCoupons}
                </h2>

              </div>

              <Gift
                className="text-cyan-500"
                size={35}
              />

            </div>

          </div>

          <div className="bg-white p-5 rounded-3xl shadow-lg">

            <div className="flex justify-between">

              <div>

                <p className="text-gray-500 text-sm">
                  Active Campaigns
                </p>

                <h2 className="text-3xl font-black mt-2">
                  {activeCoupons}
                </h2>

              </div>

              <Activity
                className="text-green-500"
                size={35}
              />

            </div>

          </div>

          <div className="bg-white p-5 rounded-3xl shadow-lg">

            <div className="flex justify-between">

              <div>

                <p className="text-gray-500 text-sm">
                  Coupon Usage
                </p>

                <h2 className="text-3xl font-black mt-2">
                  {totalUsage}
                </h2>

              </div>

              <Ticket
                className="text-yellow-500"
                size={35}
              />

            </div>

          </div>

          <div className="bg-white p-5 rounded-3xl shadow-lg">

            <div className="flex justify-between">

              <div>

                <p className="text-gray-500 text-sm">
                  Revenue Impact
                </p>

                <h2 className="text-3xl font-black mt-2">
                  ₹{totalRevenueImpact}
                </h2>

              </div>

              <IndianRupee
                className="text-purple-500"
                size={35}
              />

            </div>

          </div>

        </div>

        {/* CREATE CAMPAIGN */}

        <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">

          <div className="flex items-center gap-3 mb-6">

            <Plus className="text-cyan-600" />

            <h2 className="text-2xl font-black">
              Create Promotion Campaign
            </h2>

          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">

            <input
              placeholder="Coupon Code"
              value={form.coupon_code}
              onChange={(e) =>
                setForm({
                  ...form,
                  coupon_code: e.target.value,
                })
              }
              className="border p-3 rounded-xl"
            />

            <select
              value={form.discount_type}
              onChange={(e) =>
                setForm({
                  ...form,
                  discount_type: e.target.value,
                })
              }
              className="border p-3 rounded-xl"
            >
              <option value="PERCENTAGE">
                Percentage
              </option>

              <option value="FIXED">
                Fixed Amount
              </option>
            </select>

            <input
              type="number"
              placeholder="Discount Value"
              value={form.discount_value}
              onChange={(e) =>
                setForm({
                  ...form,
                  discount_value: e.target.value,
                })
              }
              className="border p-3 rounded-xl"
            />

            <input
              type="number"
              placeholder="Minimum Order"
              value={form.minimum_order_amount}
              onChange={(e) =>
                setForm({
                  ...form,
                  minimum_order_amount:
                    e.target.value,
                })
              }
              className="border p-3 rounded-xl"
            />

            <input
              type="number"
              placeholder="Usage Limit"
              value={form.usage_limit}
              onChange={(e) =>
                setForm({
                  ...form,
                  usage_limit: e.target.value,
                })
              }
              className="border p-3 rounded-xl"
            />

            <input
              type="datetime-local"
              value={form.expiry_date}
              onChange={(e) =>
                setForm({
                  ...form,
                  expiry_date: e.target.value,
                })
              }
              className="border p-3 rounded-xl"
            />

          </div>

          <button
            onClick={createCoupon}
            className="mt-5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-6 py-3 rounded-xl font-bold"
          >
            Create Campaign
          </button>

        </div>

        {/* CAMPAIGN TABLE */}

        <div className="bg-white rounded-3xl shadow-xl p-6">

          <div className="flex items-center gap-3 mb-6">

            <BarChart3
              className="text-cyan-600"
            />

            <h2 className="text-2xl font-black">
              Campaign Analytics
            </h2>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full">

              <thead>

                <tr className="border-b">

                  <th className="text-left py-3">
                    Coupon
                  </th>

                  <th className="text-left py-3">
                    Type
                  </th>

                  <th className="text-left py-3">
                    Discount
                  </th>

                  <th className="text-left py-3">
                    Used
                  </th>

                  <th className="text-left py-3">
                    Limit
                  </th>

                  <th className="text-left py-3">
                    Status
                  </th>

                </tr>

              </thead>

              <tbody>

                {coupons.map((c) => (

                  <tr
                    key={c.id}
                    className="border-b hover:bg-slate-50"
                  >

                    <td className="py-4 font-bold">
                      {c.coupon_code}
                    </td>

                    <td>{c.discount_type}</td>

                    <td>
                      {c.discount_type ===
                      "PERCENTAGE"
                        ? `${c.discount_value}%`
                        : `₹${c.discount_value}`}
                    </td>

                    <td>{c.used_count}</td>

                    <td>{c.usage_limit}</td>

                    <td>

                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          c.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {c.is_active
                          ? "ACTIVE"
                          : "INACTIVE"}
                      </span>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>

      </div>
    </DashboardLayout>
  );
}