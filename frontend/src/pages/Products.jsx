import { useEffect, useState } from "react";
import API from "../api/api";
import DashboardLayout from "../layouts/DashboardLayout";

import {
  Plus,
  Search,
  ShoppingCart,
  Edit,
  Trash2,
  Package,
  X,
  Star,
  IndianRupee,
  Layers3,
  MessageCircle,
  Heart,
  Filter,
  SlidersHorizontal,
  ChevronDown,
  Tag,
} from "lucide-react";

export default function Products() {

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  // MODULE 18
const [selectedCategory, setSelectedCategory] = useState("");
const [selectedBrand, setSelectedBrand] = useState("");
const [priceRange, setPriceRange] = useState("");
const [ratingFilter, setRatingFilter] = useState("");
const [availability, setAvailability] = useState("");
const [discountOnly, setDiscountOnly] = useState(false);
const [sortBy, setSortBy] = useState("");
const [showSuggestions, setShowSuggestions] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(false);

  // REVIEW STATES
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedRating, setSelectedRating] = useState(0);
  const [comment, setComment] = useState("");

  const userRole = (localStorage.getItem("role") || "").toLowerCase();

  const isAdmin = userRole === "admin";
  const isCustomer = !isAdmin;

const [form, setForm] = useState({
  name: "",
  description: "",
  category_id: "",

  brand: "",
  discount_percentage: 0,

  price: "",
  stock_quantity: "",
  image: null
});

  // LOAD PRODUCTS
  const loadProducts = async () => {

    try {

      const res = await API.get("/products/");

      setProducts(res.data || []);

    } catch (err) {

      console.log(err);

    }
  };

  useEffect(() => {

    loadProducts();

  }, []);

  const categories = [
  ...new Set(
    products.map((p) => p.category_name).filter(Boolean)
  ),
];

const brands = [
  ...new Set(
    products.map((p) => p.brand).filter(Boolean)
  ),
];

const suggestions =
  search.length > 0
    ? products
        .filter((p) =>
          p.name.toLowerCase().includes(search.toLowerCase())
        )
        .slice(0, 5)
    : [];

  // FILTER PRODUCTS
const filtered = products
  .filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  .filter((p) =>
    selectedCategory
      ? p.category_name === selectedCategory
      : true
  )

  .filter((p) =>
    selectedBrand
      ? p.brand === selectedBrand
      : true
  )

  .filter((p) => {
    if (!priceRange) return true;

    const price = Number(p.price);

    if (priceRange === "0-100")
      return price <= 100;

    if (priceRange === "100-500")
      return price > 100 && price <= 500;

    if (priceRange === "500+")
      return price > 500;

    return true;
  })

  .filter((p) =>
    ratingFilter
      ? Number(p.average_rating || 0) >=
        Number(ratingFilter)
      : true
  )

  .filter((p) => {
    if (availability === "instock")
      return p.stock_quantity > 0;

    if (availability === "outstock")
      return p.stock_quantity === 0;

    return true;
  })

  .filter((p) => {
    if (!discountOnly) return true;

    return (
      p.discount_percentage &&
      p.discount_percentage > 0
    );
  })

  .sort((a, b) => {
    if (sortBy === "price_low")
      return a.price - b.price;

    if (sortBy === "price_high")
      return b.price - a.price;

    if (sortBy === "rating")
      return (
        (b.average_rating || 0) -
        (a.average_rating || 0)
      );

    if (sortBy === "name")
      return a.name.localeCompare(b.name);

    return 0;
  });

  // OPEN ADD
  const openAdd = () => {

    setForm({
      name: "",
      description: "",
      category_id: "",
      price: "",
      stock_quantity: "",
      image: null
    });

    setEditMode(false);
    setSelectedId(null);
    setShowModal(true);
  };

  // OPEN EDIT
  const openEdit = (p) => {

    setForm({
      name: p.name || "",
      description: p.description || "",
      category_id: p.category_id || "",
      price: p.price || "",
      stock_quantity: p.stock_quantity || "",
      image: null
    });

    setSelectedId(p.id);

    setEditMode(true);

    setShowModal(true);
  };

  // SAVE PRODUCT
  const handleSave = async () => {

    try {

      setLoading(true);

      const formData = new FormData();

      formData.append("name", form.name);
      formData.append("description", form.description);
      formData.append("category_id", form.category_id);
      formData.append("price", form.price);
      formData.append("stock_quantity", form.stock_quantity);

      if (form.image) {
        formData.append("image", form.image);
      }

      if (editMode) {

        await API.put(
          `/products/${selectedId}`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data"
            }
          }
        );

        alert("Product Updated Successfully");

      } else {

        if (!form.image) {
          alert("Please select image");
          return;
        }

        await API.post(
          "/products/",
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data"
            }
          }
        );

        alert("Product Added Successfully");
      }

      setShowModal(false);

      loadProducts();

    } catch (err) {

      console.log(err.response?.data || err);

      alert(
        err.response?.data?.detail ||
        "Something went wrong"
      );

    } finally {

      setLoading(false);

    }
  };

  // DELETE PRODUCT
  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure want to delete this product?"
    );

    if (!confirmDelete) return;

    try {

      await API.delete(`/products/${id}`);

      alert("Deleted Successfully");

      loadProducts();

    } catch (err) {

      console.log(err);

    }
  };

  // ADD TO CART
  const addToCart = async (productId) => {

    try {

      await API.post("/cart/add", {
        product_id: productId,
        quantity: 1
      });

      alert("Added To Cart");

    } catch (err) {

      console.log(err.response?.data || err);

      alert("Failed To Add Cart");

    }
  };

  // ⭐⭐⭐ ADDED: ADD TO WISHLIST (MODULE 13)
  const addToWishlist = async (productId) => {

    try {

      await API.post(`/wishlist/add/${productId}`);

      alert("Added To Wishlist ❤️");

    } catch (err) {

      console.log(err.response?.data || err);

      alert("Failed To Add Wishlist");

    }
  };

  // SUBMIT REVIEW
  const submitReview = async () => {

    if (!selectedRating) {
      return alert("Please select rating");
    }

    try {

      const payload = {
        product_id: selectedProduct.id,
        rating: selectedRating,
        review_text: comment
      };

      await API.post("/reviews/", payload);

      alert("Review Submitted Successfully");

      setShowReviewModal(false);

      setSelectedRating(0);

      setComment("");

      loadProducts();

    } catch (err) {

      console.log(err.response?.data || err);

      alert(
        err.response?.data?.detail ||
        "Failed to submit review"
      );
    }
  };

  // STOCK BADGE
  const getStockBadge = (qty) => {

    if (qty === 0) {
      return (
        <span className="bg-red-500 text-white text-[10px] px-2 py-1 rounded-full font-semibold">
          Out of Stock
        </span>
      );
    }

    if (qty <= 5) {
      return (
        <span className="bg-yellow-500 text-white text-[10px] px-2 py-1 rounded-full font-semibold">
          Low Stock
        </span>
      );
    }

    return (
      <span className="bg-green-500 text-white text-[10px] px-2 py-1 rounded-full font-semibold">
        In Stock
      </span>
    );
  };

  const totalStock = products.reduce(
    (acc, item) => acc + Number(item.stock_quantity || 0),
    0
  );

  return (

    <DashboardLayout>

      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-cyan-50 to-blue-100 p-4">

        {/* HEADER */}
        <div className="bg-white rounded-[24px] shadow-xl p-5 mb-6">

          <div className="flex flex-col xl:flex-row justify-between gap-5">

            <div className="flex items-center gap-4">

              <div className="w-14 h-14 rounded-[18px] bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg">

                <Package className="text-white" size={26} />

              </div>

              <div>

                <h1 className="text-3xl font-black text-gray-800">
                  FreshMart Products
                </h1>

                <p className="text-sm text-gray-500 mt-1">
                  Premium Grocery Management
                </p>

              </div>

            </div>

            <div className="flex gap-3 flex-wrap">

              <div className="bg-cyan-50 px-4 py-3 rounded-xl">

                <div className="flex items-center gap-2 text-cyan-600 text-sm">

                  <Layers3 size={16} />

                  <span>Total Products</span>

                </div>

                <h2 className="text-2xl font-black mt-1">
                  {products.length}
                </h2>

              </div>

              <div className="bg-green-50 px-4 py-3 rounded-xl">

                <div className="flex items-center gap-2 text-green-600 text-sm">

                  <Package size={16} />

                  <span>Total Stock</span>

                </div>

                <h2 className="text-2xl font-black mt-1">
                  {totalStock}
                </h2>

              </div>

              {isAdmin && (

                <button
                  onClick={openAdd}
                  className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-5 py-3 rounded-xl font-bold shadow-lg hover:scale-105 transition"
                >

                  <div className="flex items-center gap-2">

                    <Plus size={18} />

                    Add Product

                  </div>

                </button>

              )}

            </div>

          </div>

        </div>

        {/* SEARCH */}
      {/* MODULE 18 - ADVANCED SEARCH */}

<div className="bg-white rounded-3xl shadow-xl p-6 mb-6">

  <div className="flex items-center gap-3 mb-6">

    <div className="p-3 bg-cyan-100 rounded-2xl">
      <Filter className="text-cyan-600" />
    </div>

    <div>
      <h2 className="font-black text-2xl">
        Smart Search & Filters
      </h2>

      <p className="text-gray-500 text-sm">
        Find products faster using advanced filters
      </p>
    </div>

  </div>

  <div className="grid xl:grid-cols-6 md:grid-cols-3 gap-4">

    {/* SEARCH */}

    <div className="relative">

      <div className="flex items-center gap-3 border rounded-xl px-4 py-3">

        <Search size={18} />

        <input
          type="text"
          placeholder="Search Product"
          className="w-full outline-none"
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          onFocus={() =>
            setShowSuggestions(true)
          }
        />

      </div>

      {showSuggestions &&
        suggestions.length > 0 && (

        <div className="absolute z-20 bg-white border shadow-xl rounded-xl w-full mt-2">

          {suggestions.map((item) => (

            <div
              key={item.id}
              onClick={() => {
                setSearch(item.name);
                setShowSuggestions(false);
              }}
              className="p-3 hover:bg-cyan-50 cursor-pointer"
            >
              {item.name}
            </div>

          ))}

        </div>

      )}

    </div>

    <select
      value={selectedCategory}
      onChange={(e) =>
        setSelectedCategory(e.target.value)
      }
      className="border rounded-xl p-3"
    >
      <option value="">
        All Categories
      </option>

      {categories.map((c) => (
        <option key={c}>{c}</option>
      ))}
    </select>

    <select
      value={selectedBrand}
      onChange={(e) =>
        setSelectedBrand(e.target.value)
      }
      className="border rounded-xl p-3"
    >
      <option value="">
        All Brands
      </option>

      {brands.map((b) => (
        <option key={b}>{b}</option>
      ))}
    </select>

    <select
      value={priceRange}
      onChange={(e) =>
        setPriceRange(e.target.value)
      }
      className="border rounded-xl p-3"
    >
      <option value="">
        Price Range
      </option>

      <option value="0-100">
        ₹0 - ₹100
      </option>

      <option value="100-500">
        ₹100 - ₹500
      </option>

      <option value="500+">
        ₹500+
      </option>
    </select>

    <select
      value={ratingFilter}
      onChange={(e) =>
        setRatingFilter(e.target.value)
      }
      className="border rounded-xl p-3"
    >
      <option value="">
        Ratings
      </option>

      <option value="4">4★ & Above</option>
      <option value="3">3★ & Above</option>
      <option value="2">2★ & Above</option>
    </select>

    <select
      value={sortBy}
      onChange={(e) =>
        setSortBy(e.target.value)
      }
      className="border rounded-xl p-3"
    >
      <option value="">
        Sort By
      </option>

      <option value="price_low">
        Price Low-High
      </option>

      <option value="price_high">
        Price High-Low
      </option>

      <option value="rating">
        Highest Rating
      </option>

      <option value="name">
        Product Name
      </option>
    </select>

  </div>

  <div className="flex gap-6 mt-5 flex-wrap">

    <label className="flex items-center gap-2">

      <input
        type="checkbox"
        checked={discountOnly}
        onChange={() =>
          setDiscountOnly(!discountOnly)
        }
      />

      Discount Products

    </label>

    <label className="flex items-center gap-2">

      <input
        type="radio"
        checked={availability === "instock"}
        onChange={() =>
          setAvailability("instock")
        }
      />

      In Stock

    </label>

    <label className="flex items-center gap-2">

      <input
        type="radio"
        checked={availability === "outstock"}
        onChange={() =>
          setAvailability("outstock")
        }
      />

      Out Of Stock

    </label>

    <button
      onClick={() => {
        setSelectedCategory("");
        setSelectedBrand("");
        setPriceRange("");
        setRatingFilter("");
        setAvailability("");
        setDiscountOnly(false);
        setSortBy("");
        setSearch("");
      }}
      className="bg-red-500 text-white px-4 py-2 rounded-xl font-bold"
    >
      Reset Filters
    </button>

  </div>

</div>

        {/* PRODUCTS */}
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-5">

          {filtered.map((p) => (

            <div
              key={p.id}
              className="bg-white rounded-[24px] overflow-hidden shadow-lg hover:shadow-2xl transition"
            >

              {/* IMAGE */}
              <div className="relative h-52 bg-slate-50 flex items-center justify-center">

                <img
                  src={`http://localhost:8000/${p.image}`}
                  alt={p.name}
                  className="h-40 w-40 object-contain"
                />

                <div className="absolute top-3 right-3">

                  {getStockBadge(p.stock_quantity)}

                </div>

              </div>

              {/* BODY */}
              <div className="p-5">

                <h2 className="text-2xl font-black text-gray-800">
                  {p.name}
                </h2>

                <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                  {p.description}
                </p>

                {/* STATS */}
                <div className="grid grid-cols-3 gap-2 mt-5">

                  <div className="bg-cyan-50 rounded-xl p-3">

                    <div className="flex items-center gap-1 text-cyan-600 text-xs font-bold">

                      <IndianRupee size={12} />

                      Price

                    </div>

                    <h3 className="text-lg font-black mt-2">
                      ₹{p.price}
                    </h3>

                  </div>

                  <div className="bg-blue-50 rounded-xl p-3">

                    <div className="flex items-center gap-1 text-blue-600 text-xs font-bold">

                      <Package size={12} />

                      Stock

                    </div>

                    <h3 className="text-lg font-black mt-2">
                      {p.stock_quantity}
                    </h3>

                  </div>

                  <div className="bg-yellow-50 rounded-xl p-3">

                    <div className="flex items-center gap-1 text-yellow-600 text-xs font-bold">

                      <Star size={12} />

                      Rating

                    </div>

                    <h3 className="text-lg font-black mt-2">
                      {p.average_rating || 0}
                    </h3>

                  </div>

                </div>

                {/* REVIEWS */}
                {p.reviews && p.reviews.length > 0 && (

                  <div className="mt-4">

                    <h3 className="text-sm font-bold text-gray-700 mb-3">
                      Customer Reviews
                    </h3>

                    <div className="space-y-3">

                      {p.reviews.map((r, index) => (

                        <div
                          key={index}
                          className="bg-gray-50 border rounded-2xl p-3"
                        >

                          <div className="flex gap-1 mb-2">

                            {[1,2,3,4,5].map((star) => (

                              <Star
                                key={star}
                                size={14}
                                className={
                                  star <= r.rating
                                    ? "fill-yellow-400 text-yellow-400"
                                    : "text-gray-300"
                                }
                              />

                            ))}

                          </div>

                          <p className="text-sm text-gray-600">
                            {r.comment}
                          </p>

                        </div>

                      ))}

                    </div>

                  </div>

                )}

                {/* BUTTONS */}
                <div className="mt-5 flex flex-wrap gap-2">

                  {isAdmin && (

                    <>
                      <button
                        onClick={() => openEdit(p)}
                        className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-600 px-4 py-2 rounded-xl font-bold text-sm"
                      >

                        <Edit size={15} />

                        Edit

                      </button>

                      <button
                        onClick={() => handleDelete(p.id)}
                        className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-xl font-bold text-sm"
                      >

                        <Trash2 size={15} />

                        Delete

                      </button>
                    </>

                  )}

                  {isCustomer && (

                    <>
                      <button
                        onClick={() => addToCart(p.id)}
                        className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-cyan-500 text-white px-4 py-2 rounded-xl font-bold text-sm"
                      >

                        <ShoppingCart size={15} />

                        Add To Cart

                      </button>

                      {/* ⭐⭐⭐ WISHLIST BUTTON ADDED (MODULE 13) */}
                      <button
                        onClick={() => addToWishlist(p.id)}
                        className="flex items-center gap-2 bg-pink-500 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-pink-600 transition"
                      >

                        <Heart size={15} />

                        Wishlist

                      </button>

                      <button
                        onClick={() => {
                          setSelectedProduct(p);
                          setShowReviewModal(true);
                        }}
                        className="flex items-center gap-2 bg-yellow-400 text-white px-4 py-2 rounded-xl font-bold text-sm"
                      >

                        <MessageCircle size={15} />

                        Review

                      </button>
                    </>

                  )}

                </div>

              </div>

            </div>

          ))}

        </div>

        {/* ADD / EDIT MODAL */}
        {showModal && (

          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">

            <div className="bg-white rounded-3xl w-full max-w-lg p-6">

              <div className="flex justify-between items-center mb-5">

                <h2 className="text-2xl font-black">
                  {editMode ? "Edit Product" : "Add Product"}
                </h2>

                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-500 hover:text-black"
                >
                  <X />
                </button>

              </div>

              <div className="space-y-4">

                <input
                  type="text"
                  placeholder="Product Name"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className="w-full border p-3 rounded-xl"
                />

                <textarea
                  placeholder="Description"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full border p-3 rounded-xl"
                />

                <input
                  type="number"
                  placeholder="Category ID"
                  value={form.category_id}
                  onChange={(e) =>
                    setForm({ ...form, category_id: e.target.value })
                  }
                  className="w-full border p-3 rounded-xl"
                />

                <input
                  type="number"
                  placeholder="Price"
                  value={form.price}
                  onChange={(e) =>
                    setForm({ ...form, price: e.target.value })
                  }
                  className="w-full border p-3 rounded-xl"
                />

                <input
                  type="number"
                  placeholder="Stock Quantity"
                  value={form.stock_quantity}
                  onChange={(e) =>
                    setForm({ ...form, stock_quantity: e.target.value })
                  }
                  className="w-full border p-3 rounded-xl"
                />

                <input
                  type="file"
                  onChange={(e) =>
                    setForm({
                      ...form,
                      image: e.target.files[0]
                    })
                  }
                  className="w-full border p-3 rounded-xl"
                />

                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-3 rounded-xl font-bold"
                >
                  {loading
                    ? "Please Wait..."
                    : editMode
                    ? "Update Product"
                    : "Add Product"}
                </button>

              </div>

            </div>

          </div>

        )}

        {/* REVIEW MODAL */}
        {showReviewModal && (

          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">

            <div className="bg-white rounded-[24px] shadow-2xl w-full max-w-md p-6">

              <div className="flex justify-between items-center">

                <h2 className="text-2xl font-black">
                  Rate Product
                </h2>

                <button
                  onClick={() => setShowReviewModal(false)}
                  className="text-gray-500 hover:text-black"
                >
                  <X size={22} />
                </button>

              </div>

              <p className="text-sm text-gray-500 mt-2">
                {selectedProduct?.name}
              </p>

              <div className="flex justify-center gap-3 mt-6">

                {[1,2,3,4,5].map((star) => (

                  <button
                    key={star}
                    onClick={() => setSelectedRating(star)}
                  >

                    <Star
                      size={30}
                      className={
                        star <= selectedRating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }
                    />

                  </button>

                ))}

              </div>

              <textarea
                rows={4}
                placeholder="Write your review..."
                className="w-full border p-3 rounded-xl mt-6 outline-none text-sm"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />

              <button
                onClick={submitReview}
                className="w-full mt-5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-3 rounded-xl font-bold"
              >
                Submit Review
              </button>

            </div>

          </div>

        )}

      </div>

    </DashboardLayout>
  );
}