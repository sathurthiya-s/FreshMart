import { useSearchParams, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import API from "../api/api";

export default function PaymentSuccess() {

  const [params] = useSearchParams();
  const navigate = useNavigate();

  const order_id = params.get("order_id");

  useEffect(() => {
    const updateOrder = async () => {
      try {
        await API.post("/payments/confirm", {
          order_id
        });
      } catch (err) {
        console.log(err);
      }
    };

    if (order_id) {
      updateOrder();
    }
  }, [order_id]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50">
      <div className="bg-white p-10 rounded-2xl shadow-xl text-center">
        
        <h1 className="text-3xl font-bold text-green-600">
          Payment Successful 🎉
        </h1>

        <p className="mt-2 text-gray-500">
          Order ID: {order_id}
        </p>

        <button
          onClick={() => navigate("/orders")}
          className="mt-6 bg-green-600 text-white px-6 py-2 rounded-xl"
        >
          Go to Orders
        </button>

      </div>
    </div>
  );
}