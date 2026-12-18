import { useEffect, useState } from "react";
import API from "../api/api";
import DashboardLayout from "../layouts/DashboardLayout";

import {
  TicketPercent,
  Plus,
  Calendar,
  IndianRupee,
} from "lucide-react";

export default function Coupons() {

  const [coupons, setCoupons] = useState([]);

  const [form, setForm] = useState({
    coupon_code: "",
    discount_type: "PERCENTAGE",
    discount_value: "",
    minimum_order_amount: "",
    expiry_date: "",
    usage_limit: ""
  });

  const loadCoupons = async () => {

    const res = await API.get("/coupons/");

    setCoupons(res.data);
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const createCoupon = async () => {

    try {

      await API.post("/coupons/", form);

      alert("Coupon Created");

      loadCoupons();

    } catch (err) {

      alert(err.response?.data?.detail);
    }
  };

  return (

    <DashboardLayout>

      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-cyan-50 to-blue-100 p-6">

        <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">

          <div className="flex items-center gap-4">

            <div className="bg-gradient-to-r from-cyan-500 to-blue-600 p-4 rounded-2xl text-white">
              <TicketPercent size={30} />
            </div>

            <div>

              <h1 className="text-4xl font-black text-gray-800">
                Coupon Management
              </h1>

              <p className="text-gray-500 mt-1">
                Create promotional discounts
              </p>

            </div>

          </div>

        </div>

        {/* FORM */}
        <div className="bg-white rounded-3xl shadow-xl p-6 mb-8">

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

            <input
              placeholder="Coupon Code"
              className="border p-4 rounded-2xl"
              onChange={(e) =>
                setForm({
                  ...form,
                  coupon_code: e.target.value
                })
              }
            />

            <select
              className="border p-4 rounded-2xl"
              onChange={(e) =>
                setForm({
                  ...form,
                  discount_type: e.target.value
                })
              }
            >

              <option value="PERCENTAGE">
                Percentage
              </option>

              <option value="FIXED">
                Fixed
              </option>

            </select>

            <input
              type="number"
              placeholder="Discount Value"
              className="border p-4 rounded-2xl"
              onChange={(e) =>
                setForm({
                  ...form,
                  discount_value: e.target.value
                })
              }
            />

            <input
              type="number"
              placeholder="Minimum Order"
              className="border p-4 rounded-2xl"
              onChange={(e) =>
                setForm({
                  ...form,
                  minimum_order_amount: e.target.value
                })
              }
            />

            <input
              type="datetime-local"
              className="border p-4 rounded-2xl"
              onChange={(e) =>
                setForm({
                  ...form,
                  expiry_date: e.target.value
                })
              }
            />

            <input
              type="number"
              placeholder="Usage Limit"
              className="border p-4 rounded-2xl"
              onChange={(e) =>
                setForm({
                  ...form,
                  usage_limit: e.target.value
                })
              }
            />

          </div>

          <button
            onClick={createCoupon}
            className="mt-6 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2"
          >

            <Plus size={18} />

            Create Coupon

          </button>

        </div>

        {/* COUPONS */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

          {coupons.map((c) => (

            <div
              key={c.id}
              className="bg-white rounded-3xl shadow-xl p-6"
            >

              <div className="flex justify-between items-center">

                <h2 className="text-2xl font-black text-cyan-600">
                  {c.coupon_code}
                </h2>

                <TicketPercent className="text-cyan-500" />

              </div>

              <div className="mt-5 space-y-3">

                <div className="flex items-center gap-2 text-gray-600">
                  <IndianRupee size={16} />
                  Discount: {c.discount_value}
                </div>

                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar size={16} />
                  Expiry: {c.expiry_date}
                </div>

                <div className="text-sm text-gray-500">
                  Minimum Order: ₹{c.minimum_order_amount}
                </div>

                <div className="text-sm text-gray-500">
                  Used: {c.used_count} / {c.usage_limit}
                </div>

              </div>

            </div>

          ))}

        </div>

      </div>

    </DashboardLayout>
  );
}