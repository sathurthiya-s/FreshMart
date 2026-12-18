import {
  BrowserRouter,
  Routes,
  Route,
  useLocation
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./routes/ProtectedRoute";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import AdminOrders from "./pages/AdminOrders";
import Payment from "./pages/Payment";
import Inventory from "./pages/Inventory";
import Delivery from "./pages/Delivery";
import CustomerDashboard from "./pages/CustomerDashboard";
import AdminDashboard from "./pages/AdminDashboard";

import AiChatWidget from "./components/AiChatWidget";
import Coupons from "./pages/Coupons";
import Wishlist from "./pages/Wishlist";
import Rewards from "./pages/Rewards";
import AdminPromotions from "./pages/AdminPromotions";
import AdminAnalytics from "./pages/AdminAnalytics";
import AuthCallback from "./pages/AuthCallback";
import PaymentSuccess from "./pages/PaymentSuccess";

function AppContent() {

  const location = useLocation();

  const hideChat =
    location.pathname === "/" ||
    location.pathname === "/register";

  return (
    <>
      {/* CHATBOT ONLY ON DASHBOARD PAGES */}
      {!hideChat && <AiChatWidget />}

      <Routes>

        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route path="/products" element={<Products />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />

        <Route path="/orders" element={<Orders />} />
        <Route path="/admin/orders" element={<AdminOrders />} />

        <Route path="/payment" element={<Payment />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/admin/delivery" element={<Delivery />} />
        <Route path="/delivery" element={<Delivery />} />

        <Route path="/customer-dashboard" element={<CustomerDashboard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/coupons" element={<Coupons />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/rewards" element={<Rewards/>} />
        <Route path="/orders/delivery/:id" element={<Delivery />} />
        <Route
  path="/admin-promotions"
  element={
    <ProtectedRoute>
      <AdminPromotions />
    </ProtectedRoute>
  }
  
/>
<Route
  path="/admin/analytics"
  element={<AdminAnalytics />}
/>
<Route path="/dashboard" element={<AuthCallback />} />
<Route path="/auth/callback" element={<AuthCallback />} />
<Route path="/payment-success" element={<PaymentSuccess />} />

      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}