import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import Sidebar from "../components/Sidebar";

import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  CreditCard,
  BadgeIndianRupee,
  TicketPercent,
  CheckCircle2,
  Gift
} from "lucide-react";

export default function Cart() {

  const navigate = useNavigate();

  const [items, setItems] = useState([]);

  const [summary, setSummary] = useState({
    grand_total: 0,
    item_count: 0
  });

  // COUPON
  const [couponCode, setCouponCode] = useState("");

  const [discountData, setDiscountData] = useState({
    discount: 0,
    final_total: 0,
    coupon: null
  });

  const [couponLoading, setCouponLoading] = useState(false);
  const [couponMessage, setCouponMessage] = useState("");

  // REDEMPTION
  const [redeemPoints, setRedeemPoints] = useState(0);

  const loadCart = async () => {
    try {
      const res = await API.get("/cart");

      setItems(res.data?.items || []);

      setSummary({
        grand_total: res.data?.grand_total || 0,
        item_count: res.data?.item_count || 0
      });

      setDiscountData({
        discount: 0,
        final_total: 0,
        coupon: null
      });

    } catch (error) {
      console.log(error.response?.data);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const updateQuantity = async (id, quantity) => {
    if (quantity < 1) return;

    try {
      await API.put(`/cart/${id}`, { quantity });
      loadCart();
    } catch (error) {
      console.log(error.response?.data);
    }
  };

  const removeItem = async (id) => {
    try {
      await API.delete(`/cart/${id}`);
      loadCart();
    } catch (error) {
      console.log(error.response?.data);
    }
  };

  const applyCoupon = async () => {
    if (!couponCode) return alert("Enter coupon code");

    try {
      setCouponLoading(true);

      const res = await API.post("/coupons/apply", {
        coupon_code: couponCode,
        cart_total: summary.grand_total
      });

      setDiscountData({
        discount: res.data.discount,
        final_total: res.data.final_total,
        coupon: res.data.coupon_code
      });

      setCouponMessage("Coupon Applied Successfully");

    } catch (err) {

      setDiscountData({
        discount: 0,
        final_total: 0,
        coupon: null
      });

      setCouponMessage(err.response?.data?.detail || "Invalid Coupon");

    } finally {
      setCouponLoading(false);
    }
  };

const handleCheckout = () => {

  if (items.length === 0) {
    alert("Cart is empty");
    return;
  }

  const amount =
    discountData.final_total > 0
      ? discountData.final_total
      : summary.grand_total;

  navigate("/checkout", {
    state: {
      amount,
      final_total: amount,
      coupon: discountData.coupon,
      discount: discountData.discount,
      redeem_points: redeemPoints
    }
  });
};
   

  const payable =
    (discountData.final_total > 0
      ? discountData.final_total
      : summary.grand_total) - redeemPoints;

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-100 via-white to-gray-100">

      <Sidebar />

      <div className="flex-1 p-8">

        {/* HEADER */}
        <div className="bg-gradient-to-r from-indigo-600 via-cyan-500 to-blue-600 rounded-3xl p-8 shadow-xl flex justify-between items-center mb-10 text-white">

          <div>
            <h1 className="text-4xl font-black flex items-center gap-3">
              <ShoppingCart size={34} />
              Shopping Cart
            </h1>
            <p className="text-white/80 mt-2">
              Review your items before checkout
            </p>
          </div>

          <div className="bg-white/20 p-5 rounded-2xl">
            <ShoppingCart size={50} />
          </div>

        </div>

        {/* EMPTY */}
        {items.length === 0 && (
          <div className="bg-white rounded-3xl shadow p-20 text-center">
            <ShoppingCart size={90} className="mx-auto text-cyan-500" />
            <h2 className="text-3xl font-black mt-6">Your Cart is Empty</h2>
          </div>
        )}

        {/* CART */}
        {items.length > 0 && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">

            {/* LEFT */}
            <div className="xl:col-span-2 space-y-6">

              {items.map((item) => (
                <div key={item.id}
                  className="bg-white rounded-2xl shadow-md hover:shadow-xl transition p-6 flex justify-between items-center">

                  <div className="flex items-center gap-5">

                    <img
                      src={`http://127.0.0.1:8000/${item.image}`}
                      className="w-24 h-24 rounded-2xl object-cover"
                    />

                    <div>
                      <h2 className="text-xl font-bold">{item.name}</h2>
                      <p className="text-cyan-600 font-bold flex items-center gap-1">
                        <BadgeIndianRupee size={16} /> {item.price}
                      </p>
                    </div>

                  </div>

                  <div className="flex items-center gap-4">

                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="p-2 bg-gray-100 rounded-xl hover:bg-cyan-500 hover:text-white">
                      <Minus size={16} />
                    </button>

                    <span className="font-bold">{item.quantity}</span>

                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="p-2 bg-gray-100 rounded-xl hover:bg-cyan-500 hover:text-white">
                      <Plus size={16} />
                    </button>

                    <button onClick={() => removeItem(item.id)}
                      className="p-2 bg-red-100 text-red-500 rounded-xl hover:bg-red-500 hover:text-white">
                      <Trash2 size={16} />
                    </button>

                  </div>

                </div>
              ))}

            </div>

            {/* RIGHT */}
            <div className="bg-white rounded-3xl shadow-xl p-8 h-fit sticky top-8">

              <h2 className="text-3xl font-black mb-6">Order Summary</h2>

              {/* COUPON */}
              <div className="mb-6 p-4 bg-cyan-50 rounded-2xl">
                <div className="flex items-center gap-2 mb-3">
                  <TicketPercent className="text-cyan-600" />
                  <h3 className="font-bold">Coupon</h3>
                </div>

                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="w-full p-3 border rounded-xl"
                  placeholder="Enter coupon"
                />

                <button
                  onClick={applyCoupon}
                  className="w-full mt-3 bg-cyan-600 text-white p-3 rounded-xl"
                >
                  Apply Coupon
                </button>

                {couponMessage && (
                  <p className="text-sm mt-2 text-green-600">{couponMessage}</p>
                )}
              </div>

              {/* REDEMPTION UI (PROFESSIONAL) */}
              <div className="mb-6 p-4 bg-purple-50 rounded-2xl border border-purple-200">

                <div className="flex items-center gap-2 mb-3">
                  <Gift className="text-purple-600" />
                  <h3 className="font-bold text-purple-700">Redeem Points</h3>
                </div>

                <input
                  type="number"
                  value={redeemPoints}
                  onChange={(e) => setRedeemPoints(Number(e.target.value))}
                  className="w-full p-3 border rounded-xl"
                  placeholder="Enter points"
                />

                <button
                  onClick={() => setRedeemPoints(0)}
                  className="w-full mt-3 bg-purple-600 text-white p-2 rounded-xl"
                >
                  Reset
                </button>
              </div>

              {/* SUMMARY */}
              <div className="space-y-3 text-gray-700">

                <div className="flex justify-between">
                  <span>Total</span>
                  <span>₹ {summary.grand_total}</span>
                </div>

                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>- ₹ {discountData.discount}</span>
                </div>

                <div className="flex justify-between text-purple-600">
                  <span>Redeem</span>
                  <span>- ₹ {redeemPoints}</span>
                </div>

                <div className="border-t pt-4 flex justify-between text-xl font-black">
                  <span>Payable</span>
                  <span className="text-cyan-600">₹ {payable}</span>
                </div>

              </div>

              {/* CHECKOUT */}
              <button
                onClick={handleCheckout}
                className="w-full mt-6 bg-gradient-to-r from-cyan-600 to-blue-600 text-white p-4 rounded-2xl font-bold flex items-center justify-center gap-2"
              >
                <CreditCard size={18} />
                Proceed To Checkout
              </button>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}