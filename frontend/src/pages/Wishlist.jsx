import { useEffect, useState } from "react";
import API from "../api/api";
import Sidebar from "../components/Sidebar";

import {
  Heart,
  ShoppingCart,
  Trash2
} from "lucide-react";

export default function Wishlist() {

  const [items, setItems] = useState([]);

  const loadWishlist = async () => {

    try {

      const res = await API.get("/wishlist");

      setItems(res.data);

    } catch (err) {

      console.log(err);

    }
  };

  useEffect(() => {

    loadWishlist();

  }, []);

  // ================= REMOVE =================
  const removeItem = async (id) => {

    try {

      await API.delete(`/wishlist/${id}`);

      loadWishlist();

    } catch (err) {

      console.log(err);

    }
  };

  // ================= MOVE TO CART =================
  const moveToCart = async (productId, wishlistId) => {

    try {

      await API.post("/cart/add", {
        product_id: productId,
        quantity: 1
      });

      await API.delete(`/wishlist/${wishlistId}`);

      alert("Moved to cart");

      loadWishlist();

    } catch (err) {

      console.log(err);

    }
  };

  return (

    <div className="flex min-h-screen bg-gradient-to-br from-pink-50 via-white to-cyan-50">

      <Sidebar />

      <div className="flex-1 p-8">

        {/* HEADER */}
        <div className="bg-gradient-to-r from-pink-500 to-red-500 rounded-3xl p-8 shadow-2xl flex justify-between items-center mb-10">

          <div>

            <h1 className="text-4xl font-black text-white">
              My Wishlist
            </h1>

            <p className="text-pink-100 mt-2 text-lg">
              Save products for future purchases
            </p>

          </div>

          <div className="bg-white/20 p-5 rounded-2xl">

            <Heart className="text-white" size={50} />

          </div>

        </div>

        {/* EMPTY */}
        {items.length === 0 && (

          <div className="bg-white rounded-3xl shadow-xl p-20 text-center">

            <Heart size={90} className="mx-auto text-pink-400" />

            <h2 className="text-4xl font-black mt-6 text-gray-800">
              Wishlist is Empty
            </h2>

          </div>

        )}

        {/* ITEMS */}
        {items.length > 0 && (

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">

            {items.map((item) => (

              <div
                key={item.id}
                className="group bg-white rounded-3xl shadow-lg hover:shadow-2xl overflow-hidden border border-gray-100 transition-all duration-300"
              >

                {/* IMAGE - FIXED UI */}
                <div className="relative w-full h-64 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center overflow-hidden">

                  <img
                    src={`http://127.0.0.1:8000/${item.image}`}
                    className="max-h-full max-w-full object-contain p-4 transition-transform duration-300 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent"></div>

                </div>

                <div className="p-6">

                  <h2 className="text-2xl font-black text-gray-800">
                    {item.name}
                  </h2>

                  <p className="text-gray-500 mt-2 line-clamp-2">
                    {item.description}
                  </p>

                  <div className="mt-4 text-3xl font-black text-cyan-600">
                    ₹ {item.price}
                  </div>

                  <div className="flex gap-3 mt-6 items-center">

                    <button
                      onClick={() =>
                        moveToCart(item.product_id, item.id)
                      }
                      className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] transition"
                    >

                      <ShoppingCart size={18} />

                      Add to Cart

                    </button>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="w-14 h-12 bg-red-50 hover:bg-red-100 text-red-500 rounded-2xl flex items-center justify-center transition"
                    >

                      <Trash2 size={18} />

                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}