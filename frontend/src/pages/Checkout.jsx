import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../api/api";
import Sidebar from "../components/Sidebar";

import {
  ShoppingCart,
  Clock3,
  CreditCard,
  Package,
  Truck,
} from "lucide-react";

export default function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();

  const amount = location.state?.amount || 0;
  const coupon = location.state?.coupon;
  const discount = location.state?.discount || 0;

  const [cartItems, setCartItems] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(false);
  const [subtotal, setSubtotal] = useState(0);

  // ================= LOAD CART =================
const loadCart = async () => {
  try {

    const res = await API.get("/cart/");

    console.log("========== CART RESPONSE ==========");
    console.log(res.data);
    console.log("ITEM COUNT:", res.data.item_count);
    console.log("ITEMS:", res.data.items);
    console.log("===================================");

    setCartItems(res.data.items || []);
    setSubtotal(res.data.grand_total || 0);

  } catch (err) {

    console.log("CART ERROR:", err.response?.data || err);

  }
};

  // ================= LOAD DELIVERY SLOTS =================
  const loadSlots = async () => {
    try {
      const res = await API.get("/delivery-slots/all");

      setSlots(res.data || []);

      console.log("SLOTS:", res.data);
    } catch (err) {
      console.log(err.response?.data || err);
    }
  };

  useEffect(() => {
    loadCart();
    loadSlots();
  }, []);

  // ================= PLACE ORDER =================
  const placeOrder = async () => {
    if (loading) return;

    try {
      if (!selectedSlot) {
        alert("Please select a delivery slot");
        return;
      }

      if (cartItems.length === 0) {
        alert("Cart is empty");
        return;
      }

      setLoading(true);

      const payload = {
        delivery_slot_id: Number(selectedSlot),
        payment_method: "COD",
        redeem_points: 0,
      };

      console.log("ORDER PAYLOAD:", payload);

      const res = await API.post(
        "/orders/place",
        payload
      );

      console.log("ORDER SUCCESS:", res.data);

      alert("Order placed successfully");

      navigate("/payment", {
        state: {
          order_id: res.data.order_id,
          amount: amount || subtotal,
        },
      });
    } catch (err) {
      console.log(
        "ORDER ERROR:",
        err.response?.data || err
      );

      alert(
        err.response?.data?.detail ||
          "Failed to place order"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
  <div className="flex min-h-screen bg-gradient-to-br from-slate-100 via-cyan-50 to-blue-100">
    <Sidebar />

    <div className="flex-1 p-8">

      {/* HERO SECTION */}
      <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-700 p-10 text-white shadow-2xl mb-8">

        <div className="absolute right-0 top-0 opacity-10">
          <ShoppingCart size={250} />
        </div>

        <div className="relative z-10">
          <h1 className="text-5xl font-black flex items-center gap-4">
            <ShoppingCart size={42} />
            Checkout
          </h1>

          <p className="mt-4 text-cyan-100 text-lg">
            Complete your order and select a delivery slot.
          </p>
        </div>
      </div>

      <div className="grid xl:grid-cols-3 gap-8">

        {/* LEFT SECTION */}
        <div className="xl:col-span-2 space-y-8">

          {/* CART ITEMS */}
          <div className="bg-white rounded-[30px] shadow-xl p-8">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-black">
                Cart Items
              </h2>

              <span className="bg-cyan-100 text-cyan-700 px-4 py-2 rounded-full font-bold">
                {cartItems.length} Items
              </span>
            </div>

            {cartItems.length === 0 ? (
              <div className="text-center py-16">

                <ShoppingCart
                  size={80}
                  className="mx-auto text-gray-300"
                />

                <h3 className="text-2xl font-bold mt-5 text-gray-500">
                  Cart is Empty
                </h3>

              </div>
            ) : (
              <div className="space-y-4">

                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-gradient-to-r from-slate-50 to-white border rounded-3xl p-5 hover:shadow-lg transition-all"
                  >

                    <div className="flex justify-between items-center">

                      <div>
                        <h3 className="text-xl font-bold text-slate-800">
                          {item.name}
                        </h3>

                        <p className="text-gray-500 mt-1">
                          Quantity : {item.quantity}
                        </p>
                      </div>

                      <div className="text-right">

                        <div className="text-2xl font-black text-cyan-600">
                          ₹ {item.total}
                        </div>

                      </div>

                    </div>

                  </div>
                ))}

              </div>
            )}
          </div>

          {/* DELIVERY SLOT */}
          <div className="bg-white rounded-[30px] shadow-xl p-8">

            <h2 className="text-3xl font-black flex items-center gap-3 mb-6">
              <Truck className="text-cyan-600" />
              Delivery Slots
            </h2>

            <div className="grid md:grid-cols-2 gap-5">

              {slots.map((slot) => (
                <div
                  key={slot.id}
                  onClick={() => setSelectedSlot(Number(slot.id))}
                  className={`cursor-pointer rounded-3xl border-2 p-5 transition-all duration-300 ${
                    selectedSlot === Number(slot.id)
                      ? "border-cyan-500 bg-cyan-50 shadow-lg scale-[1.02]"
                      : "border-gray-200 hover:border-cyan-300 hover:shadow-md"
                  }`}
                >

                  <div className="flex items-center gap-3 mb-3">

                    <div className="w-10 h-10 rounded-xl bg-cyan-100 flex items-center justify-center">
                      <Clock3
                        size={18}
                        className="text-cyan-600"
                      />
                    </div>

                    <h3 className="font-bold text-lg">
                      {slot.slot_name}
                    </h3>

                  </div>

                  <p className="text-gray-600">
                    {slot.start_time} - {slot.end_time}
                  </p>

                </div>
              ))}

            </div>
          </div>

        </div>

        {/* RIGHT SECTION */}
        <div className="sticky top-6 h-fit">

          <div className="bg-white rounded-[30px] shadow-2xl overflow-hidden">

            <div className="bg-gradient-to-r from-cyan-600 to-blue-700 p-6 text-white">

              <h2 className="text-3xl font-black">
                Order Summary
              </h2>

              <p className="text-cyan-100 mt-2">
                Review before placing order
              </p>

            </div>

            <div className="p-8">

              <div className="space-y-5">

                <div className="flex justify-between text-lg">
                  <span>Subtotal</span>
                  <span className="font-bold">
                    ₹ {subtotal}
                  </span>
                </div>

                <div className="flex justify-between text-green-600 text-lg">
                  <span>Discount</span>
                  <span>
                    - ₹ {discount}
                  </span>
                </div>

                {coupon && (
                  <div className="flex justify-between text-blue-600 text-lg">
                    <span>Coupon</span>
                    <span>{coupon}</span>
                  </div>
                )}

                <div className="border-t pt-5">

                  <div className="flex justify-between">

                    <span className="text-xl font-black">
                      Total Amount
                    </span>

                    <span className="text-3xl font-black text-cyan-600">
                      ₹ {amount || subtotal}
                    </span>

                  </div>

                </div>

              </div>

              <button
                onClick={placeOrder}
                disabled={loading}
                className={`w-full mt-8 py-5 rounded-2xl text-lg font-bold transition-all ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed text-white"
                    : "bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-700 text-white hover:scale-[1.02] shadow-lg"
                }`}
              >
                {loading ? (
                  "Placing Order..."
                ) : (
                  <div className="flex justify-center items-center gap-3">
                    <CreditCard size={20} />
                    Place Order
                  </div>
                )}
              </button>

            </div>

          </div>

        </div>

      </div>
    </div>
  </div>
);}