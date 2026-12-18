import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import API from "../api/api";
import { CreditCard, CheckCircle } from "lucide-react";
import { load } from "@cashfreepayments/cashfree-js";

export default function Payment() {

  const location = useLocation();
  const navigate = useNavigate();

  const orderData = location.state || {};

  const order_id = orderData.order_id || null;
  const amount = orderData.amount || 0;

  const [loading, setLoading] = useState(false);

  // ================= PAY USING CASHFREE =================
  const payNow = async () => {

    try {

      setLoading(true);

      // 1️⃣ CALL BACKEND TO CREATE CASHFREE ORDER
      const res = await API.post("/payments/pay", {
        order_id: order_id,
        payment_method: "CASHFREE"
      });

      const data = res.data;

      const sessionId = data.cashfree_response.payment_session_id;

      if (!sessionId) {
        alert("Payment session not created");
        return;
      }

      // 2️⃣ LOAD CASHFREE SDK
      const cashfree = await load({
        mode: "sandbox"
      });

      // 3️⃣ OPEN CASHFREE PAYMENT UI
      cashfree.checkout({
        paymentSessionId: sessionId,
        redirectTarget: "_self"
      });

    } catch (err) {

      console.log(err.response?.data);

      alert(
        err.response?.data?.detail ||
        "Payment Failed"
      );

    } finally {
      setLoading(false);
    }
  };

  // ================= FALLBACK =================
  if (!order_id) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
        <div className="bg-white p-10 rounded-3xl shadow-xl text-center w-[420px]">

          <h1 className="text-2xl font-black text-red-500">
            No Payment Data Found
          </h1>

          <p className="text-gray-500 mt-2">
            Please go back and try again
          </p>

          <button
            onClick={() => navigate("/cart")}
            className="mt-6 w-full bg-cyan-500 hover:bg-cyan-600 text-white py-3 rounded-xl font-bold transition"
          >
            Go Back to Cart
          </button>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 via-gray-100 to-blue-50">

      <div className="bg-white p-10 rounded-3xl shadow-2xl w-[440px] text-center border border-gray-100">

        {/* ICON */}
        <div className="flex justify-center">
          <div className="bg-green-100 p-4 rounded-full">
            <CheckCircle className="text-green-500" size={60} />
          </div>
        </div>

        {/* TITLE */}
        <h1 className="text-3xl font-black mt-5 text-gray-800">
          Cashfree Sandbox Payment
        </h1>

        <p className="text-gray-500 mt-2">
          Secure payment powered by Cashfree
        </p>

        {/* ORDER INFO */}
        <div className="mt-6 bg-gray-50 p-5 rounded-2xl border">

          <p className="text-gray-500 text-sm">Order ID</p>
          <p className="font-bold text-lg text-gray-800">
            #{order_id}
          </p>

          <div className="mt-4 border-t pt-4">
            <p className="text-gray-500 text-sm">Total Amount</p>
            <p className="text-3xl font-black text-cyan-600">
              ₹ {amount}
            </p>
          </div>

        </div>

        {/* BUTTON */}
        <button
          onClick={payNow}
          disabled={loading}
          className="w-full mt-8 bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-90 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-lg transition"
        >
          <CreditCard size={20} />
          {loading ? "Opening Cashfree..." : "Pay With Cashfree"}
        </button>

      </div>
    </div>
  );
}