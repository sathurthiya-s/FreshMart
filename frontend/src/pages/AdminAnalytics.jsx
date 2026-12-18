import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import API from "../api/api";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import {
  IndianRupee,
  ShoppingCart,
  Users,
  TrendingUp,
  Package,
  Activity,
} from "lucide-react";

export default function AdminAnalytics() {
  const [dashboard, setDashboard] = useState({});
  const [topProducts, setTopProducts] = useState([]);
  const [customerTrends, setCustomerTrends] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);

  const loadData = async () => {
    try {
      const [
        dash,
        products,
        customers,
        stocks,
        revenue,
      ] = await Promise.all([
        API.get("/analytics/dashboard"),
        API.get("/analytics/top-products"),
        API.get("/analytics/customer-trends"),
        API.get("/analytics/inventory-report"),
        API.get("/analytics/monthly-revenue"),
      ]);

      setDashboard(dash.data);
      setTopProducts(products.data);
      setCustomerTrends(customers.data);
      setInventory(stocks.data);
      setMonthlyRevenue(revenue.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-slate-100 p-6">

        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-4xl font-black text-slate-800">
            Sales Analytics
          </h1>

          <p className="text-gray-500 mt-2">
            Business Reports & Revenue Insights
          </p>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-6">

          <div className="bg-white rounded-3xl p-6 shadow-xl">
            <IndianRupee className="text-green-600" size={35} />

            <p className="text-gray-500 mt-4">
              Today's Sales
            </p>

            <h2 className="text-3xl font-black mt-2">
              ₹{dashboard.today_sales || 0}
            </h2>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-xl">
            <TrendingUp className="text-blue-600" size={35} />

            <p className="text-gray-500 mt-4">
              Revenue
            </p>

            <h2 className="text-3xl font-black mt-2">
              ₹{dashboard.monthly_revenue || 0}
            </h2>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-xl">
            <ShoppingCart className="text-orange-600" size={35} />

            <p className="text-gray-500 mt-4">
              Orders
            </p>

            <h2 className="text-3xl font-black mt-2">
              {dashboard.total_orders || 0}
            </h2>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-xl">
            <Users className="text-purple-600" size={35} />

            <p className="text-gray-500 mt-4">
              Customers
            </p>

            <h2 className="text-3xl font-black mt-2">
              {dashboard.total_customers || 0}
            </h2>
          </div>

        </div>

        {/* CHART */}
        <div className="bg-white rounded-3xl shadow-xl p-6 mt-8">

          <div className="flex items-center gap-3 mb-5">
            <Activity size={28} />
            <h2 className="text-2xl font-black">
              Monthly Revenue
            </h2>
          </div>

          <div className="h-[380px]">

            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar
  dataKey="revenue"
  fill="#06B6D4"
  radius={[8, 8, 0, 0]}
/>
              </BarChart>
            </ResponsiveContainer>

          </div>

        </div>

        {/* REPORT SECTIONS */}
        <div className="grid lg:grid-cols-3 gap-6 mt-8">

          {/* TOP PRODUCTS */}
          <div className="bg-white rounded-3xl shadow-xl p-6">

            <div className="flex items-center gap-3 mb-5">
              <TrendingUp size={24} />
              <h2 className="text-xl font-black">
                Top Selling Products
              </h2>
            </div>

            {topProducts.length > 0 ? (
              topProducts.map((p, i) => (
                <div
                  key={i}
                  className="flex justify-between py-3 border-b"
                >
                  <span className="font-medium">
                    {p.product_name}
                  </span>

                  <span className="font-bold text-green-600">
                    {p.sold_quantity}
                  </span>
                </div>
              ))
            ) : (
              <p>No Data</p>
            )}

          </div>

          {/* CUSTOMER TRENDS */}
          <div className="bg-white rounded-3xl shadow-xl p-6">

            <div className="flex items-center gap-3 mb-5">
              <Users size={24} />
              <h2 className="text-xl font-black">
                Customer Trends
              </h2>
            </div>

            {customerTrends.length > 0 ? (
              customerTrends.map((c, i) => (
                <div
                  key={i}
                  className="border-b py-4"
                >
                  <div className="font-semibold">
                    {c.customer}
                  </div>

                  <div className="text-sm text-gray-500">
                    Orders: {c.orders}
                  </div>

                  <div className="text-green-600 font-bold">
                    ₹{c.amount}
                  </div>
                </div>
              ))
            ) : (
              <p>No Data</p>
            )}

          </div>

          {/* INVENTORY */}
          <div className="bg-white rounded-3xl shadow-xl p-6">

            <div className="flex items-center gap-3 mb-5">
              <Package size={24} />
              <h2 className="text-xl font-black">
                Inventory Movement
              </h2>
            </div>

            {inventory.length > 0 ? (
              inventory.map((item, i) => (
                <div
                  key={i}
                  className="flex justify-between py-3 border-b"
                >
                  <span>{item.product}</span>

                  <span
                    className={`font-bold ${
                      item.stock < 10
                        ? "text-red-500"
                        : "text-green-600"
                    }`}
                  >
                    {item.stock}
                  </span>
                </div>
              ))
            ) : (
              <p>No Data</p>
            )}

          </div>

        </div>

      </div>
    </DashboardLayout>
  );
}