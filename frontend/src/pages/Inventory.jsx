import { useEffect, useState } from "react";
import API from "../api/api";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function Inventory() {

  const [products, setProducts] = useState([]);
  const [stock, setStock] = useState({});

  useEffect(() => {
    API.get("/products").then(res => setProducts(res.data));
  }, []);

  const updateStock = async (productId) => {
    await API.post(
      `/inventory/set?product_id=${productId}&stock=${stock[productId] || 0}`
    );
    alert("Stock updated");
  };

  return (

    <div className="flex bg-gray-50 min-h-screen">

      {/* ================= SIDEBAR ================= */}
      <Sidebar />

      {/* ================= MAIN AREA ================= */}
      <div className="flex-1 flex flex-col">

        {/* ================= NAVBAR ================= */}
        <Navbar />

        {/* ================= CONTENT ================= */}
        <div className="p-6">

          {/* HEADER */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-800">
              Inventory Management
            </h1>
            <p className="text-gray-500">
              Manage product stock levels efficiently
            </p>
          </div>

          {/* GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

            {products.map((p) => (

              <div
                key={p.id}
                className="bg-white rounded-2xl shadow-md p-5 hover:shadow-xl transition"
              >

                {/* PRODUCT INFO */}
                <div className="mb-4">
                  <h2 className="text-xl font-semibold text-gray-800">
                    {p.name}
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    Product ID: {p.id}
                  </p>

                  <p className="mt-2">
                    <span className="font-semibold">Current Stock: </span>

                    <span
                      className={`font-bold ${
                        p.stock_quantity > 5
                          ? "text-green-600"
                          : "text-red-500"
                      }`}
                    >
                      {p.stock_quantity}
                    </span>
                  </p>
                </div>

                {/* INPUT */}
                <div className="flex gap-2 items-center">

                  <input
                    type="number"
                    placeholder="Set stock"
                    className="w-full border rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-400"
                    onChange={(e) =>
                      setStock({
                        ...stock,
                        [p.id]: e.target.value,
                      })
                    }
                  />

                  <button
                    onClick={() => updateStock(p.id)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold"
                  >
                    Update
                  </button>

                </div>

              </div>

            ))}

          </div>

        </div>

      </div>

    </div>
  );
}