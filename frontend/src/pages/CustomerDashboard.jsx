import { useEffect, useState } from "react";
import API from "../api/api";
import DashboardLayout from "../layouts/DashboardLayout";

import {
  ShoppingBag,
  Package,
  Truck,
  Heart,
  Clock3,
  Star,
  TrendingUp,
  IndianRupee,
  CheckCircle2,
  Sparkles,
  ShoppingCart,
  Gift,
  Flame
} from "lucide-react";

export default function CustomerDashboard() {

  const [stats, setStats] = useState({
    orders: 0,
    deliveries: 0,
    wishlist: 0,
    pending: 0,
    spent: 0
  });

  const [recentOrders, setRecentOrders] = useState([]);

  const [recommendations, setRecommendations] = useState({
    recommended_products: [],
    frequently_bought: [],
    popular_products: []
  });

  const loadDashboard = async () => {
    try {

      const ordersRes = await API.get("/orders/my");
      const orders = ordersRes.data || [];

      // ================= RECOMMENDATIONS =================
      try {
        const recRes = await API.get("/recommendations/");
        setRecommendations(recRes.data || {
          recommended_products: [],
          frequently_bought: [],
          popular_products: []
        });
      } catch (err) {
        console.log("Recommendation Error", err);
      }

      // ================= WISHLIST =================
      let wishlistCount = 0;
      try {
        const wishRes = await API.get("/wishlist/");
        wishlistCount = wishRes.data?.length || 0;
      } catch {
        wishlistCount = 0;
      }

      // ================= STATUS CALC =================
    const delivered = orders.filter(
  o => o.status === "DELIVERED"
).length;

const pending = orders.filter(
  o => o.status === "PENDING"
).length;

      const totalSpent = orders.reduce(
        (sum, order) => sum + Number(order.total_amount || 0),
        0
      );

      setStats({
        orders: orders.length,
        deliveries: delivered,
        wishlist: wishlistCount,
        pending,
        spent: totalSpent
      });

      setRecentOrders([...orders].reverse().slice(0, 5));

    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const statCards = [
    {
      title: "Total Orders",
      value: stats.orders,
      icon: Package,
      bg: "from-cyan-500 to-blue-600"
    },
    {
      title: "Delivered",
      value: stats.deliveries,
      icon: Truck,
      bg: "from-green-500 to-emerald-600"
    },
    {
      title: "Wishlist",
      value: stats.wishlist,
      icon: Heart,
      bg: "from-pink-500 to-rose-600"
    },
    {
      title: "Pending",
      value: stats.pending,
      icon: Clock3,
      bg: "from-yellow-500 to-orange-500"
    }
  ];

  return (
    <DashboardLayout>

      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-cyan-50 to-blue-100 p-6">

        {/* HERO */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-700 p-10 text-white shadow-2xl mb-8">

          <div className="absolute top-0 right-0 opacity-10">
            <ShoppingBag size={250} />
          </div>

          <div className="relative z-10">

            <div className="flex items-center gap-3 mb-4">
              <Sparkles />
              <span className="uppercase tracking-widest text-sm font-bold">
                FreshMart Customer Portal
              </span>
            </div>

            <h1 className="text-5xl font-black">
              Welcome Back 👋
            </h1>

            <p className="mt-4 text-cyan-100 text-lg max-w-2xl">
              Manage orders, track deliveries, save favorites,
              and enjoy a premium grocery shopping experience.
            </p>

          </div>

        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">

          {statCards.map((card, index) => {

            const Icon = card.icon;

            return (
              <div
                key={index}
                className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 p-6"
              >
                <div className="flex justify-between items-center">

                  <div>
                    <p className="text-gray-500 font-medium">
                      {card.title}
                    </p>

                    <h2 className="text-4xl font-black mt-3">
                      {card.value}
                    </h2>
                  </div>

                  <div
                    className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${card.bg} flex items-center justify-center text-white shadow-lg`}
                  >
                    <Icon size={30} />
                  </div>

                </div>
              </div>
            );
          })}

        </div>

        {/* SUMMARY */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">

          <div className="bg-white rounded-3xl p-6 shadow-xl">
            <div className="flex justify-between">
              <h2 className="font-black text-xl">Total Spending</h2>
              <IndianRupee className="text-green-600" />
            </div>

            <h1 className="text-5xl font-black text-green-600 mt-4">
              ₹{stats.spent}
            </h1>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-xl">
            <div className="flex justify-between">
              <h2 className="font-black text-xl">Success Rate</h2>
              <CheckCircle2 className="text-blue-600" />
            </div>

            <h1 className="text-5xl font-black text-blue-600 mt-4">
              {stats.orders > 0
                ? Math.round((stats.deliveries / stats.orders) * 100)
                : 0}%
            </h1>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-xl">
            <div className="flex justify-between">
              <h2 className="font-black text-xl">Growth Activity</h2>
              <TrendingUp className="text-purple-600" />
            </div>

            <h1 className="text-5xl font-black text-purple-600 mt-4">
              {stats.orders}
            </h1>
          </div>

        </div>

        {/* LOWER */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

          {/* RECENT ORDERS */}
          <div className="bg-white rounded-3xl shadow-xl p-6">

            <h2 className="text-2xl font-black mb-4">
              Recent Orders
            </h2>

            {recentOrders.length === 0 ? (
              <p className="text-gray-400 text-center py-10">
                No orders available
              </p>
            ) : (
              recentOrders.map((order, index) => (
  <div
    key={order.id}
    className="border rounded-2xl p-4 mb-3 hover:bg-gray-50"
  >
    <div className="flex justify-between">
      <div>
        <h3 className="font-bold">
          Order #{recentOrders.length - index}
        </h3>

        <p className="text-sm text-gray-500">
          {order.status}
        </p>
      </div>

      <span className="font-black text-cyan-600">
        ₹{order.total_amount}
      </span>
    </div>
  </div>
))
            )}
          </div>

          {/* EXPERIENCE */}
          <div className="bg-white rounded-3xl shadow-xl p-6">
            <h2 className="text-2xl font-black mb-4">
              Customer Experience
            </h2>

            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-6 rounded-3xl">
              <h3 className="text-2xl font-black">
                Premium Grocery Service ⭐
              </h3>

              <p className="mt-3 text-gray-600">
                Fast delivery, secure checkout, wishlist, rewards and more.
              </p>
            </div>
          </div>

        </div>

        {/* ================= MODULE 17 ================= */}
        <div className="mt-10">

          <h2 className="text-3xl font-black mb-2">
            Personalized Recommendations
          </h2>

          <p className="text-gray-500 mb-6">
            Products based on your shopping behavior
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Recommended */}
            <Section title="Recommended For You" icon={<ShoppingCart className="text-cyan-600" />} color="cyan" data={recommendations.recommended_products} />

            {/* Frequently */}
            <Section title="Frequently Bought Together" icon={<Gift className="text-green-600" />} color="green" data={recommendations.frequently_bought} />

            {/* Trending */}
            <Section title="Trending Products" icon={<Flame className="text-orange-600" />} color="orange" data={recommendations.popular_products} />

          </div>

        </div>

      </div>
    </DashboardLayout>
  );
}

/* ================= SECTION COMPONENT ================= */
function Section({ title, icon, color, data }) {
  const colors = {
    cyan: "hover:bg-cyan-50 text-cyan-600",
    green: "hover:bg-green-50 text-green-600",
    orange: "hover:bg-orange-50 text-orange-600"
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl p-6">

      <div className="flex items-center gap-3 mb-4">
        {icon}
        <h3 className="font-black text-lg">{title}</h3>
      </div>

      {data?.slice(0, 4).map(product => (
        <div
          key={product.id}
          className={`flex gap-3 p-3 border rounded-2xl mb-3 transition ${colors[color]}`}
        >
          <img
            src={`http://127.0.0.1:8000/${product.image}`}
            className="w-14 h-14 rounded-xl object-cover"
          />
          <div>
            <p className="font-bold">{product.name}</p>
            <p className="font-bold">₹ {product.price}</p>
          </div>
        </div>
      ))}
    </div>
  );
}