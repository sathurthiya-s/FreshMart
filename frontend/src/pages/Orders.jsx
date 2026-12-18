import { useEffect, useState } from "react";
import API from "../api/api";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import {
  Package,
  ShoppingBag,
  RotateCcw,
  XCircle,
  Truck,
  Calendar,
  IndianRupee,
  ClipboardList
} from "lucide-react";

export default function Orders() {

  const [orders, setOrders] = useState([]);
  const [returns, setReturns] = useState([]);
  const navigate = useNavigate();

  // MODULE 15 STATES
  const [returnForm, setReturnForm] = useState({
    order_id: null,
    reason: ""
  });

  const [showReturn, setShowReturn] = useState(false);

  // ================= LOAD ORDERS =================
  const loadOrders = async () => {
    try {
      const res = await API.get("/orders/my");
      setOrders(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  // ================= LOAD RETURNS (NEW) =================
  const loadReturns = async () => {
    try {
      const res = await API.get("/returns/my");
      setReturns(res.data || []);
    } catch (err) {
      console.log("Returns API not ready yet:", err.response?.data);
      setReturns([]);
    }
  };

  useEffect(() => {
    loadOrders();
    loadReturns();
  }, []);

  // ================= CANCEL ORDER =================
  const cancelOrder = async (id) => {
    try {
      await API.post(`/orders/cancel/${id}`);
      loadOrders();
    } catch (err) {
      console.log(err.response?.data);
    }
  };

  // ================= RETURN REQUEST =================
  const submitReturn = async () => {
    try {
      await API.post("/returns/request", returnForm);
      setShowReturn(false);
      setReturnForm({ order_id: null, reason: "" });
      loadReturns();
    } catch (err) {
      console.log(err.response?.data);
    }
  };

  // ================= GET RETURN STATUS =================
  const getReturnStatus = (orderId) => {
    const r = returns.find(x => x.order_id === orderId);
    return r ? r.status : null;
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-100 via-gray-50 to-gray-100">

      <Sidebar />

      <div className="flex-1 flex flex-col">

        <Navbar />

        <div className="p-8">

          {/* HEADER */}
          <div className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white p-8 rounded-3xl shadow-xl flex items-center justify-between mb-8">

            <div>
              <h1 className="text-4xl font-black flex items-center gap-3">
                <ShoppingBag size={34} />
                My Orders
              </h1>

              <p className="text-cyan-100 mt-2">
                Track, cancel & return your grocery orders
              </p>
            </div>

            <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center">
              <Package size={40} />
            </div>

          </div>

          {/* EMPTY */}
          {orders.length === 0 && (
            <div className="bg-white p-16 rounded-3xl shadow text-center">
              <ShoppingBag size={60} className="mx-auto text-cyan-500" />
              <h2 className="text-2xl font-bold mt-4">
                No Orders Yet
              </h2>
            </div>
          )}

          {/* ORDERS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {orders.map((o) => {

              const returnStatus = getReturnStatus(o.id);

              return (
                <div
                  key={o.id}
                  className="bg-white rounded-3xl shadow-md p-6 border border-gray-100"
                >

                  {/* TOP */}
                  <div className="flex justify-between">

                    <h2 className="text-xl font-black">
                      Order #{o.id}
                    </h2>

                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100">
                      {o.status}
                    </span>

                  </div>

                  {/* AMOUNT */}
                  <div className="mt-4 flex justify-between bg-gray-50 p-4 rounded-xl">
                    <span className="flex items-center gap-2">
                      <IndianRupee size={16} />
                      Amount
                    </span>
                    <span className="font-black text-cyan-600">
                      ₹ {o.total_amount}
                    </span>
                  </div>

                  {/* RETURN STATUS TRACKING (NEW) */}
                  {returnStatus && (
                    <div className="mt-4 p-3 rounded-xl bg-purple-50 border border-purple-200">
                      <div className="flex items-center gap-2">
                        <ClipboardList size={16} className="text-purple-600" />
                        <span className="font-bold text-purple-700">
                          Return Status: {returnStatus}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* ACTIONS */}
                  <div className="mt-5 flex justify-end gap-3">

                    <button
                      onClick={() => navigate(`/delivery?order=${o.id}`)}
                      className="px-4 py-2 bg-cyan-500 text-white rounded-xl"
                    >
                      <Truck size={14} />
                    </button>

                    {o.status === "PENDING" && (
                      <button
                        onClick={() => cancelOrder(o.id)}
                        className="px-4 py-2 bg-black text-white rounded-xl"
                      >
                        <XCircle size={14} />
                      </button>
                    )}

                    {o.status === "DELIVERED" && (
                      <button
                        onClick={() => {
                          setReturnForm({ order_id: o.id, reason: "" });
                          setShowReturn(true);
                        }}
                        className="px-4 py-2 bg-red-500 text-white rounded-xl"
                      >
                        <RotateCcw size={14} />
                      </button>
                    )}

                  </div>

                </div>
              );
            })}

          </div>

        </div>
      </div>

      {/* RETURN MODAL */}
      {showReturn && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">

          <div className="bg-white w-[420px] p-6 rounded-2xl">

            <h2 className="text-xl font-black mb-3">
              Return Request
            </h2>

            <textarea
              value={returnForm.reason}
              onChange={(e) =>
                setReturnForm({ ...returnForm, reason: e.target.value })
              }
              className="w-full border p-3 rounded-xl h-28"
              placeholder="Reason"
            />

            <div className="flex justify-between mt-4">

              <button
                onClick={() => setShowReturn(false)}
                className="px-4 py-2 bg-gray-200 rounded-xl"
              >
                Cancel
              </button>

              <button
                onClick={submitReturn}
                className="px-4 py-2 bg-red-500 text-white rounded-xl"
              >
                Submit
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}