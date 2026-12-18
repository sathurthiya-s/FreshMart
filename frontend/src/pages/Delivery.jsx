import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import API from "../api/api";
import DashboardLayout from "../layouts/DashboardLayout";

import {
  Truck,
  PackageCheck,
  Package,
  MapPin,
  Clock3,
  Search,
  CheckCircle2,
  ClipboardList,
  RotateCcw
} from "lucide-react";

export default function Delivery() {

  const [searchParams] = useSearchParams();

  const [orderId, setOrderId] = useState("");
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(false);

  // ================= RETURN STATUS (MODULE 15 ADDED ONLY) =================
  const [returns, setReturns] = useState([]);

  const loadReturns = async () => {
    try {
      const res = await API.get("/returns/");
      setReturns(res.data || []);
    } catch (err) {
      console.log("Return API not ready:", err.response?.data);
      setReturns([]);
    }
  };

  const getReturnStatus = (orderId) => {
    const r = returns.find(x => x.order_id === orderId);
    return r ? r.status : null;
  };

  // ================= GET DELIVERY =================
  const getDelivery = async (customId = null) => {

    const finalOrderId = customId || orderId;

    if (!finalOrderId) {
      alert("Please enter order ID");
      return;
    }

    try {
      setLoading(true);

      const res = await API.get(`/delivery/${finalOrderId}`);

      setDelivery(res.data);

    } catch (err) {

      console.log(err);

      setDelivery(null);

      alert("Delivery not found");

    } finally {
      setLoading(false);
    }
  };

  // ================= AUTO LOAD =================
  useEffect(() => {

    const order = searchParams.get("order");

    if (order) {
      setOrderId(order);
      getDelivery(order);
    }

    loadReturns(); // ✅ ONLY ADDED

  }, []);

  // ================= AUTO REFRESH =================
  useEffect(() => {

    if (!orderId || !delivery) return;

    const interval = setInterval(async () => {

      try {
        const res = await API.get(`/delivery/${orderId}`);
        setDelivery(res.data);
      } catch (err) {
        console.log(err);
      }

    }, 5000);

    return () => clearInterval(interval);

  }, [orderId, delivery]);

  // ================= DELIVERY STEPS =================
  const steps = [
    "PENDING",
    "PACKED",
    "SHIPPED",
    "OUT FOR DELIVERY",
    "DELIVERED"
  ];

  const getStepIndex = (status) => {
    return steps.indexOf(status);
  };

  return (

    <DashboardLayout>

      <div className="min-h-screen bg-gradient-to-br from-gray-100 via-cyan-50 to-blue-100 p-6">

        {/* HEADER */}
        <div className="bg-gradient-to-r from-cyan-600 to-blue-700 rounded-3xl p-8 text-white shadow-2xl mb-8">

          <div className="flex justify-between items-center">

            <div>

              <h1 className="text-5xl font-black">
                Delivery Tracking
              </h1>

              <p className="mt-3 text-cyan-100 text-lg">
                Track your grocery delivery in real time.
              </p>

            </div>

            <div className="hidden md:flex w-28 h-28 rounded-3xl bg-white/10 items-center justify-center">
              <Truck size={60} />
            </div>

          </div>

        </div>

        {/* SEARCH */}
        <div className="bg-white rounded-3xl shadow-xl p-6 mb-8">

          <div className="flex flex-col md:flex-row gap-4">

            <div className="flex items-center flex-1 bg-gray-100 rounded-2xl px-4">

              <Search className="text-gray-400" size={20} />

              <input
                type="number"
                placeholder="Enter Order ID"
                className="w-full bg-transparent p-4 outline-none"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
              />

            </div>

            <button
              onClick={() => getDelivery()}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-4 rounded-2xl font-bold shadow-lg hover:scale-105 transition"
            >
              {loading ? "Tracking..." : "Track Order"}
            </button>

          </div>

        </div>

        {/* DELIVERY DETAILS */}
        {delivery ? (

          <div className="bg-white rounded-3xl shadow-2xl p-8">

            {/* TOP */}
            <div className="flex flex-col xl:flex-row justify-between gap-8">

              {/* LEFT */}
              <div className="space-y-5">

                <div>

                  <h2 className="text-4xl font-black text-gray-800">
                    Order #{delivery.order_id}
                  </h2>

                  <p className="text-gray-500 mt-2">
                    Real-time delivery updates
                  </p>

                </div>

                {/* ADDRESS */}
                <div className="flex items-start gap-4 bg-gray-50 p-5 rounded-2xl">

                  <div className="bg-cyan-100 p-3 rounded-xl">
                    <MapPin className="text-cyan-600" />
                  </div>

                  <div>

                    <h3 className="font-bold text-gray-800">
                      Delivery Address
                    </h3>

                    <p className="text-gray-600 mt-1">
                      {delivery.delivery_address}
                    </p>

                  </div>

                </div>

                {/* ESTIMATED */}
                <div className="flex items-start gap-4 bg-gray-50 p-5 rounded-2xl">

                  <div className="bg-yellow-100 p-3 rounded-xl">
                    <Clock3 className="text-yellow-600" />
                  </div>

                  <div>

                    <h3 className="font-bold text-gray-800">
                      Estimated Delivery
                    </h3>

                    <p className="text-gray-600 mt-1">
                      {delivery.estimated_time}
                    </p>

                  </div>

                </div>

              </div>

              {/* STATUS */}
              <div className="bg-gradient-to-br from-cyan-500 to-blue-600 rounded-3xl p-8 text-white min-w-[320px] shadow-xl">

                <div className="flex items-center gap-4">

                  <div className="bg-white/20 p-4 rounded-2xl">
                    <PackageCheck size={40} />
                  </div>

                  <div>

                    <p className="text-cyan-100">
                      Current Status
                    </p>

                    <h2 className="text-3xl font-black mt-1">
                      {delivery.delivery_status}
                    </h2>

                  </div>

                </div>

              </div>

            </div>

            {/* ================= RETURN STATUS TRACKING (ONLY ADDED PART) ================= */}
            <div className="mt-8 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-2xl p-5">

              <div className="flex items-center gap-3 mb-3">
                <RotateCcw className="text-purple-600" />
                <h3 className="text-lg font-black text-purple-700">
                  Return Status Tracking
                </h3>
              </div>

              {(() => {
                const status = getReturnStatus(delivery.order_id);

                if (!status) {
                  return (
                    <p className="text-gray-500 font-medium">
                      No return request for this order
                    </p>
                  );
                }

                return (
                  <div className="flex items-center gap-3">
                    <ClipboardList className="text-purple-600" />
                    <span className="px-4 py-2 bg-purple-600 text-white rounded-full text-sm font-bold">
                      {status}
                    </span>
                  </div>
                );
              })()}

            </div>

            {/* TRACKER */}
            <div className="mt-12">

              <h2 className="text-2xl font-black text-gray-800 mb-8">
                Delivery Progress
              </h2>

              <div className="flex flex-col md:flex-row justify-between gap-8">

                {steps.map((step, index) => {

                  const active =
                    index <= getStepIndex(delivery.delivery_status);

                  return (

                    <div
                      key={step}
                      className="flex-1 flex flex-col items-center relative"
                    >

                      {index !== steps.length - 1 && (
                        <div className={`hidden md:block absolute top-5 left-[55%] w-full h-1
                          ${active ? "bg-green-500" : "bg-gray-300"}
                        `} />
                      )}

                      <div className={`z-10 w-12 h-12 rounded-full flex items-center justify-center shadow-lg
                        ${active ? "bg-green-500 text-white" : "bg-gray-300 text-white"}
                      `}>

                        {active ? (
                          <CheckCircle2 size={22} />
                        ) : (
                          <Package size={22} />
                        )}

                      </div>

                      <p className={`mt-3 text-center text-sm font-bold
                        ${active ? "text-green-600" : "text-gray-400"}
                      `}>
                        {step}
                      </p>

                    </div>

                  );

                })}

              </div>

            </div>

          </div>

        ) : (

          <div className="bg-white rounded-3xl p-10 shadow-xl text-center">

            <Truck className="mx-auto text-gray-300 mb-4" size={70} />

            <h2 className="text-2xl font-black text-gray-700">
              No Delivery Found
            </h2>

            <p className="text-gray-500 mt-2">
              Enter your order ID to track delivery.
            </p>

          </div>

        )}

      </div>

    </DashboardLayout>

  );
}