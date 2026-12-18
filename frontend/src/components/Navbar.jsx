import { useEffect, useRef, useState } from "react";
import API from "../api/api";

import {
  FaBell,
  FaCheckCircle,
  FaExclamationCircle,
  FaTruck,
  FaBoxOpen,
} from "react-icons/fa";

export default function Navbar() {

  const role = localStorage.getItem("role");

  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);

  const dropdownRef = useRef();

  // LOAD NOTIFICATIONS
  const loadNotifications = async () => {

    try {

      const res = await API.get("/notifications/");

      setNotifications(res.data || []);

    } catch (err) {

      console.log(err);

    }
  };

  useEffect(() => {

    loadNotifications();

  }, []);

  // CLOSE DROPDOWN OUTSIDE CLICK
  useEffect(() => {

    const handleClickOutside = (event) => {

      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {

        setOpen(false);

      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {

      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };

  }, []);

  // MARK AS READ
  const markAsRead = async (id) => {

    try {

      await API.put(`/notifications/${id}`);

      setNotifications((prev) =>
        prev.map((n) =>
          n.id === id
            ? { ...n, is_read: true }
            : n
        )
      );

    } catch (err) {

      console.log(err);

    }
  };

  // UNREAD COUNT
  const unreadCount = notifications.filter(
    (n) => !n.is_read
  ).length;

  // ICON BASED ON TYPE
  const getIcon = (type) => {

    switch (type) {

      case "success":
        return (
          <FaCheckCircle
            className="text-green-500"
            size={18}
          />
        );

      case "delivery":
        return (
          <FaTruck
            className="text-blue-500"
            size={18}
          />
        );

      case "stock":
        return (
          <FaBoxOpen
            className="text-yellow-500"
            size={18}
          />
        );

      default:
        return (
          <FaExclamationCircle
            className="text-red-500"
            size={18}
          />
        );
    }
  };

  return (

    <div className="h-24 bg-white border-b border-gray-200 flex items-center justify-between px-8 shadow-sm relative">

      {/* LEFT */}
      <div>

        <h1 className="text-3xl font-black text-gray-800">
          Dashboard
        </h1>

        <p className="text-gray-400 mt-1">
          Welcome back to FreshMart
        </p>

      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-5">

        {/* NOTIFICATION */}
        <div
          className="relative"
          ref={dropdownRef}
        >

          {/* BELL */}
          <button
            onClick={() => setOpen(!open)}
            className="relative w-14 h-14 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg hover:scale-105 transition"
          >

            <FaBell
              className="text-white"
              size={22}
            />

            {/* RED BADGE */}
            {unreadCount > 0 && (

              <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center border-2 border-white animate-pulse">

                {unreadCount}

              </div>

            )}

          </button>

          {/* DROPDOWN */}
          {open && (

            <div className="absolute right-0 mt-4 w-[380px] bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden z-50">

              {/* HEADER */}
              <div className="p-5 border-b bg-gradient-to-r from-cyan-500 to-blue-600">

                <div className="flex justify-between items-center">

                  <h2 className="text-white text-xl font-black">
                    Notifications
                  </h2>

                  <div className="bg-white text-cyan-600 px-3 py-1 rounded-full text-sm font-bold">

                    {unreadCount} New

                  </div>

                </div>

              </div>

              {/* BODY */}
              <div className="max-h-[450px] overflow-y-auto">

                {notifications.length === 0 ? (

                  <div className="p-10 text-center text-gray-400">

                    No Notifications

                  </div>

                ) : (

                  notifications.map((n) => (

                    <div
                      key={n.id}
                      onClick={() => markAsRead(n.id)}
                      className={`p-5 border-b cursor-pointer transition hover:bg-cyan-50 ${
                        !n.is_read
                          ? "bg-blue-50"
                          : "bg-white"
                      }`}
                    >

                      <div className="flex gap-4">

                        {/* ICON */}
                        <div className="mt-1">

                          {getIcon(n.type)}

                        </div>

                        {/* CONTENT */}
                        <div className="flex-1">

                          <div className="flex justify-between items-start">

                            <h3 className="font-bold text-gray-800 text-sm">

                              {n.title}

                            </h3>

                            {!n.is_read && (

                              <div className="w-3 h-3 rounded-full bg-red-500 mt-1"></div>

                            )}

                          </div>

                          <p className="text-sm text-gray-500 mt-1 leading-relaxed">

                            {n.message}

                          </p>

                          <p className="text-xs text-gray-400 mt-2">

                            {n.created_at}

                          </p>

                        </div>

                      </div>

                    </div>

                  ))

                )}

              </div>

            </div>

          )}

        </div>

        {/* ROLE */}
        <div className="bg-cyan-50 text-cyan-600 px-6 py-3 rounded-2xl font-bold shadow-sm">

          {role}

        </div>

      </div>

    </div>
  );
}