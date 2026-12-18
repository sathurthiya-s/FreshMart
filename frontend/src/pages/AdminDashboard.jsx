import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import API from "../api/api";

import {
  Package,
  ShoppingCart,
  IndianRupee,
  Truck,
  AlertTriangle,
  RefreshCw,
  Users,
  BarChart3,
  TrendingUp,
} from "lucide-react";

export default function AdminDashboard() {

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);

  // ================= LOAD DATA =================
  const loadDashboard = async () => {
    try {
      setLoading(true);

      const productRes = await API.get("/products/");
      const orderRes = await API.get("/orders/admin/all");

      const productData = productRes?.data?.data || productRes?.data || [];
      const orderData = orderRes?.data?.data || orderRes?.data || [];

      setProducts(Array.isArray(productData) ? productData : []);
      setOrders(Array.isArray(orderData) ? orderData : []);

      try {
        const deliveryRes = await API.get("/delivery/all");
        const deliveryData = deliveryRes?.data?.data || deliveryRes?.data || [];
        setDeliveries(Array.isArray(deliveryData) ? deliveryData : []);
      } catch {
        setDeliveries([]);
      }

    } catch (err) {
      console.log(err);
      setProducts([]);
      setOrders([]);
      setDeliveries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const safeProducts = Array.isArray(products) ? products : [];
  const safeOrders = Array.isArray(orders) ? orders : [];
  const safeDeliveries = Array.isArray(deliveries) ? deliveries : [];

  const totalProducts = safeProducts.length;
  const totalOrders = safeOrders.length;

  const revenue = safeOrders.reduce(
    (acc, o) => acc + Number(o?.total_amount || 0),
    0
  );

  const deliveredOrders = safeOrders.filter(o => o?.status === "DELIVERED").length;
  const pendingOrders = safeOrders.filter(o => o?.status === "PENDING").length;
  const cancelledOrders = safeOrders.filter(o => o?.status === "CANCELLED").length;

  const totalUsers = new Set(safeOrders.map(o => o?.user_id)).size;

  const lowStock = safeProducts.filter(
    p => Number(p?.stock_quantity || 0) <= 5
  );

  // ================= STATUS COLORS =================
  const getStatus = (status) => {
    switch (status) {
      case "DELIVERED":
        return "bg-green-100 text-green-700";
      case "PENDING":
        return "bg-yellow-100 text-yellow-700";
      case "CANCELLED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <DashboardLayout>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-blue-50 p-6">

        {/* BACKGROUND GLOW */}
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-10 left-10 w-72 h-72 bg-cyan-300/20 blur-3xl rounded-full"></div>
          <div className="absolute bottom-10 right-10 w-72 h-72 bg-blue-300/20 blur-3xl rounded-full"></div>
        </div>

        {/* HEADER */}
        <div className="relative bg-gradient-to-r from-slate-900 via-cyan-900 to-blue-800 text-white rounded-3xl p-8 shadow-2xl overflow-hidden">

          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_left,white,transparent)]"></div>

          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 relative">

            <div>
              <h1 className="text-4xl font-bold tracking-tight">
                Admin Dashboard
              </h1>
              <p className="text-cyan-100 mt-1 text-sm">
                Real-time analytics & system performance
              </p>
            </div>

            <button
              onClick={loadDashboard}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-5 py-2 rounded-xl transition backdrop-blur"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

          </div>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="bg-white rounded-3xl p-10 text-center shadow mt-6 border">
            <div className="animate-spin w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full mx-auto"></div>
            <p className="mt-3 text-gray-500 font-medium">
              Loading dashboard data...
            </p>
          </div>
        )}

        {!loading && (
          <>

            {/* KPI GRID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mt-6">

              <KPI icon={<Package />} label="Products" value={totalProducts} color="cyan" />
              <KPI icon={<ShoppingCart />} label="Orders" value={totalOrders} color="green" />
              <KPI icon={<IndianRupee />} label="Revenue" value={`₹${revenue}`} color="yellow" />
              <KPI icon={<Truck />} label="Deliveries" value={safeDeliveries.length} color="blue" />

            </div>

            {/* SECOND KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 mt-6">

              <KPI icon={<Users />} label="Customers" value={totalUsers} color="purple" />
              <KPI icon={<AlertTriangle />} label="Low Stock" value={lowStock.length} color="red" />
              <KPI icon={<TrendingUp />} label="Delivered" value={deliveredOrders} color="green" />

            </div>

            {/* STATUS + STOCK */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-6">

              {/* ORDER STATUS */}
              <div className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100">

                <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
                  <BarChart3 /> Order Status
                </h2>

                <Status label="Pending" value={pendingOrders} color="yellow" />
                <Status label="Delivered" value={deliveredOrders} color="green" />
                <Status label="Cancelled" value={cancelledOrders} color="red" />

              </div>

              {/* LOW STOCK */}
              <div className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100">

                <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
                  <AlertTriangle /> Low Stock Alerts
                </h2>

                {lowStock.length === 0 ? (
                  <div className="text-center py-8 text-green-600 font-semibold">
                    All stock levels are healthy ✅
                  </div>
                ) : (
                  lowStock.map(p => (
                    <div
                      key={p.id}
                      className="flex justify-between items-center bg-red-50 p-3 rounded-xl mb-2 border border-red-100 hover:bg-red-100 transition"
                    >
                      <span className="font-medium">{p.name}</span>
                      <span className="text-red-600 font-bold">
                        {p.stock_quantity}
                      </span>
                    </div>
                  ))
                )}

              </div>

            </div>

            {/* ================= RECENT ORDERS (FULLY PROFESSIONAL UI) ================= */}
            <div className="bg-white rounded-3xl p-6 shadow-xl mt-6 border border-gray-100">

              <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
                <ShoppingCart className="text-cyan-600" />
                Recent Orders
              </h2>

              <div className="overflow-x-auto rounded-2xl border">

                <table className="w-full text-sm">

                  <thead className="bg-gray-100 text-gray-600 text-xs uppercase">
                    <tr>
                      <th className="p-4 text-left">Order ID</th>
                      <th className="text-left">User</th>
                      <th className="text-left">Amount</th>
                      <th className="text-left">Status</th>
                    </tr>
                  </thead>

                  <tbody>

                    {safeOrders.slice(0, 8).map((o, index) => (
                      <tr
                        key={o.id}
                        className={`border-b hover:bg-gray-50 transition ${
                          index % 2 === 0 ? "bg-white" : "bg-gray-50/40"
                        }`}
                      >

                        <td className="p-4 font-semibold text-gray-800">
                          #{o.id}
                        </td>

                        <td className="text-gray-600">
                          User {o.user_id}
                        </td>

                        <td className="font-semibold text-gray-800">
                          ₹{Number(o.total_amount || 0).toLocaleString("en-IN")}
                        </td>

                        <td>
                          <span className={`px-3 py-1 text-xs rounded-full font-semibold ${getStatus(o.status)}`}>
                            {o.status}
                          </span>
                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>

              </div>

              {/* FOOTER */}
              <div className="flex justify-between text-sm text-gray-500 mt-4">
                <span>Showing latest orders</span>
                <span>Total: {safeOrders.length}</span>
              </div>

            </div>

          </>
        )}

      </div>

    </DashboardLayout>
  );
}

/* ================= KPI ================= */
function KPI({ icon, label, value, color }) {

  const colors = {
    cyan: "text-cyan-700 bg-cyan-100 ring-1 ring-cyan-200",
    green: "text-green-700 bg-green-100 ring-1 ring-green-200",
    yellow: "text-yellow-700 bg-yellow-100 ring-1 ring-yellow-200",
    blue: "text-blue-700 bg-blue-100 ring-1 ring-blue-200",
    red: "text-red-700 bg-red-100 ring-1 ring-red-200",
    purple: "text-purple-700 bg-purple-100 ring-1 ring-purple-200",
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl hover:-translate-y-1 transition border">

      <div className="flex justify-between items-center">

        <div>
          <p className="text-gray-500 text-sm">{label}</p>
          <h2 className="text-3xl font-bold mt-1">{value}</h2>
        </div>

        <div className={`p-3 rounded-xl ${colors[color]}`}>
          {icon}
        </div>

      </div>

    </div>
  );
}

/* ================= STATUS ================= */
function Status({ label, value, color }) {

  const colors = {
    yellow: "bg-yellow-50 text-yellow-700",
    green: "bg-green-50 text-green-700",
    red: "bg-red-50 text-red-700",
  };

  return (
    <div className={`flex justify-between p-3 rounded-xl mb-2 border ${colors[color]}`}>
      <span className="font-medium">{label}</span>
      <b>{value}</b>
    </div>
  );
}