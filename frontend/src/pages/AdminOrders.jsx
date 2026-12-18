import { useEffect, useState } from "react";
import API from "../api/api";
import { useNavigate } from "react-router-dom";

import DashboardLayout from "../layouts/DashboardLayout";
import {
  Package,
  User,
  IndianRupee,
  RefreshCw,
  Truck,
  CheckCircle,
  Clock,
} from "lucide-react";

export default function AdminOrders() {

  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  // LOAD ALL ORDERS
  const loadOrders = async () => {
    try {
      const res = await API.get("/orders/admin/all");
      setOrders(res.data);
    } catch (err) {
      console.log(err.response?.data);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // UPDATE STATUS
  const updateStatus = async (id, status) => {
    try {
      await API.put(`/orders/status/${id}?status=${status}`);
      loadOrders();
    } catch (err) {
      console.log(err.response?.data);
    }
  };

  // STATUS COLOR UI
  const getStatusStyle = (status) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-700";
      case "CONFIRMED":
        return "bg-blue-100 text-blue-700";
      case "DELIVERED":
        return "bg-green-100 text-green-700";
      case "CANCELLED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <DashboardLayout>

      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">

        {/* HEADER */}
        <div className="flex items-center justify-between mb-8">

          <div>
            <h1 className="text-4xl font-black text-gray-800">
              Admin Order Management
            </h1>
            <p className="text-gray-500 mt-1">
              Manage customer orders and delivery status
            </p>
          </div>

          <button
            onClick={loadOrders}
            className="flex items-center gap-2 bg-cyan-500 text-white px-4 py-2 rounded-xl hover:scale-105 transition"
          >
            <RefreshCw size={18} />
            Refresh
          </button>

        </div>

        {/* ORDERS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

          {orders.map((o) => (

            <div
              key={o.id}
              className="bg-white rounded-2xl shadow-md hover:shadow-xl transition p-6 border"
            >

              {/* TOP */}
              <div className="flex justify-between items-start mb-4">

                <div className="flex items-center gap-2">
                  <Package className="text-cyan-500" />
                  <h2 className="text-lg font-bold">
                    Order #{o.id}
                  </h2>
                </div>

                <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusStyle(o.status)}`}>
                  {o.status}
                </span>

              </div>

              {/* INFO */}
              <div className="space-y-2 text-sm text-gray-600">

                <div className="flex items-center gap-2">
                  <User size={16} />
                  <span>User ID: {o.user_id}</span>
                </div>

                <div className="flex items-center gap-2">
                  <IndianRupee size={16} />
                  <span className="font-bold text-gray-800">
                    ₹ {o.total_amount}
                  </span>
                </div>

              </div>

              {/* STATUS UPDATE */}
              <div className="mt-5">

                <select
                  value={o.status}
                  onChange={(e) =>
                    updateStatus(o.id, e.target.value)
                  }
                  className="w-full border p-2 rounded-xl outline-none focus:ring-2 focus:ring-cyan-400"
                >
                  <option>PENDING</option>
                  <option>CONFIRMED</option>
                  <option>DELIVERED</option>
                  <option>CANCELLED</option>
                </select>

              </div>

              {/* ================= DELIVERY BUTTON ================= */}
              <div className="mt-4 flex justify-end">

                <button
                  onClick={() => navigate(`/delivery?order=${o.id}`)}
                  className="bg-blue-500 text-white px-3 py-2 rounded-lg hover:bg-blue-600 transition text-sm"
                >
                  View Delivery
                </button>

              </div>

              {/* STATUS ICONS */}
              <div className="flex justify-between mt-4 text-xs text-gray-500">

                <div className="flex items-center gap-1">
                  <Clock size={14} /> Pending
                </div>

                <div className="flex items-center gap-1">
                  <CheckCircle size={14} /> Done
                </div>

                <div className="flex items-center gap-1">
                  <Truck size={14} /> Delivery
                </div>

              </div>

            </div>

          ))}

        </div>

      </div>

    </DashboardLayout>
  );
}