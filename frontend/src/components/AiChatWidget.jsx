import { useState } from "react";
import API from "../api/api";
import { MessageCircle, X, Send } from "lucide-react";

export default function AiChatWidget() {

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "bot", text: "Hi 👋 I am your FreshMart AI Assistant. How can I help you?" }
  ]);
  const [input, setInput] = useState("");

  const suggestions = [
    "Track my order",
    "Show products",
    "Payment issue",
    "Delivery status"
  ];

  const sendMessage = async (text) => {

    if (!text) return;

    const newMessages = [
      ...messages,
      { role: "user", text }
    ];

    setMessages(newMessages);
    setInput("");

    try {

      const res = await API.post("/ai/chat", {
        message: text
      });

      setMessages([
        ...newMessages,
        { role: "bot", text: res.data.response }
      ]);

    } catch (err) {

      setMessages([
        ...newMessages,
        { role: "bot", text: "Something went wrong. Try again." }
      ]);

    }
  };

  return (

    <>
      {/* FLOATING BUTTON */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-cyan-500 to-blue-600 text-white p-4 rounded-full shadow-2xl z-50"
      >
        {open ? <X /> : <MessageCircle />}
      </button>

      {/* CHAT WINDOW */}
      {open && (
        <div className="fixed bottom-20 right-6 w-[360px] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden z-50">

          {/* HEADER */}
          <div className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white p-4 font-bold">
            AI Support Assistant
          </div>

          {/* MESSAGES */}
          <div className="flex-1 p-4 space-y-3 max-h-[400px] overflow-y-auto">

            {messages.map((msg, i) => (
              <div
                key={i}
                className={`p-3 rounded-2xl text-sm max-w-[80%] ${
                  msg.role === "user"
                    ? "ml-auto bg-cyan-500 text-white"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {msg.text}
              </div>
            ))}

          </div>

          {/* SUGGESTIONS */}
          <div className="flex flex-wrap gap-2 p-3 border-t">

            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => sendMessage(s)}
                className="text-xs bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-full"
              >
                {s}
              </button>
            ))}

          </div>

          {/* INPUT */}
          <div className="flex items-center border-t p-3 gap-2">

            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask something..."
              className="flex-1 outline-none text-sm"
            />

            <button
              onClick={() => sendMessage(input)}
              className="bg-cyan-500 text-white p-2 rounded-xl"
            >
              <Send size={16} />
            </button>

          </div>

        </div>
      )}
    </>
  );
}