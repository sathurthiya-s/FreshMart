import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  LogOut,
  Store,
  Truck,
  Boxes,Heart,Gift,Megaphone, BarChart3 
} from "lucide-react";

import { Link, useNavigate, useLocation } from "react-router-dom";

export default function Sidebar() {

  const navigate = useNavigate();
  const location = useLocation();

  const role = localStorage.getItem("role");

  // ================= ACTIVE MENU =================
  const isActive = (path) => {
    return location.pathname === path;
  };

  // ================= LOGOUT =================
  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  // ================= MENU STYLE =================
  const menuClass = (path) =>
    `w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 font-semibold text-[15px]
    ${
      isActive(path)
        ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg"
        : "text-gray-700 hover:bg-cyan-50 hover:text-cyan-600"
    }`;

  return (

    <div className="w-[290px] min-h-screen bg-white border-r border-gray-200 flex flex-col justify-between shadow-2xl">

      {/* ================= TOP ================= */}
      <div>

        {/* ================= LOGO ================= */}
        <div className="h-24 flex items-center px-6 border-b border-gray-100 bg-gradient-to-r from-cyan-500 to-blue-600">

          <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center shadow-md">
            <Store className="text-cyan-600" size={28} />
          </div>

          <div className="ml-4">
            <h1 className="text-2xl font-black text-white tracking-wide">
              FreshMart
            </h1>

            <p className="text-cyan-100 text-sm">
              Grocery Management
            </p>
          </div>

        </div>

        {/* ================= ROLE CARD ================= */}
        <div className="mx-4 mt-5 bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-4 text-white shadow-lg">

          <p className="text-gray-300 text-sm">
            Logged in as
          </p>

          <h2 className="text-xl font-black mt-1">
            {role}
          </h2>

        </div>

        {/* ================= MENU ================= */}
        <div className="p-4 space-y-2 mt-4">

          {/* DASHBOARD */}
          <button
            onClick={() =>
              navigate(role === "ADMIN"
                ? "/admin-dashboard"
                : "/customer-dashboard")
            }
            className={menuClass(
              role === "ADMIN"
                ? "/admin-dashboard"
                : "/customer-dashboard"
            )}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </button>

          {/* PRODUCTS */}
          <button
            onClick={() => navigate("/products")}
            className={menuClass("/products")}
          >
            <Package size={20} />
            <span>Products</span>
          </button>

          {/* ================= CUSTOMER MENUS ================= */}
          {role === "CUSTOMER" && (
            <>
              {/* CART */}
              <button
                onClick={() => navigate("/cart")}
                className={menuClass("/cart")}
              >
                <ShoppingCart size={20} />
                <span>Cart</span>
              </button>

              {/* ORDERS */}
              <button
                onClick={() => navigate("/orders")}
                className={menuClass("/orders")}
              >
                <Package size={20} />
                <span>My Orders</span>
              </button>
              <button
  onClick={() => navigate("/wishlist")}
  className={menuClass("/wishlist")}
>
  <Heart size={20} />
  <span>My Wishlist</span>
</button>
<button
  onClick={() => navigate("/rewards")}
  className={menuClass("/rewards")}
>
  <Gift size={20} />
  <span>Rewards</span>
</button>

 

              {/* DELIVERY */}
              <button
                onClick={() => navigate("/delivery")}
                className={menuClass("/delivery")}
              >
                <Truck size={20} />
                <span>Track Delivery</span>
              </button>
            </>
          )}

          {/* ================= ADMIN MENUS ================= */}
          {role === "ADMIN" && (
            <>
              {/* ADMIN ORDERS */}
              <button
                onClick={() => navigate("/admin/orders")}
                className={menuClass("/admin/orders")}
              >
                <Package size={20} />
                <span>Admin Orders</span>
              </button>

              {/* INVENTORY */}
              <button
                onClick={() => navigate("/inventory")}
                className={menuClass("/inventory")}
              >
                <Boxes size={20} />
                <span>Inventory</span>
              </button>

              {/* DELIVERY MANAGEMENT */}
              <button
                onClick={() => navigate("/admin/delivery")}
                className={menuClass("/admin/delivery")}
              >
                <Truck size={20} />
                <span>Delivery Management</span>
              </button>
              <button
  onClick={() => navigate("/admin-promotions")}
  className={menuClass("/admin-promotions")}
>
  <Megaphone size={20} />
  <span>Promotions & Campaigns</span>
</button>
<button
  onClick={() => navigate("/admin/analytics")}
  className={menuClass("/admin/analytics")}
>
  <BarChart3 size={20} />
  <span>Sales Analytics</span>
</button>
            </>
          )}

        </div>

      </div>

      {/* ================= BOTTOM ================= */}
      <div className="p-5 border-t border-gray-100 bg-gray-50">

        <button
          onClick={logout}
          className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:scale-[1.02] text-white py-3 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all duration-300 shadow-lg"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>

      </div>

    </div>
  );
}