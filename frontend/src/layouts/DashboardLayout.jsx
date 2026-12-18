import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function DashboardLayout({ children }) {

  return (
    <div className="flex h-screen overflow-hidden bg-white">

      {/* SIDEBAR */}
      <Sidebar />

      {/* MAIN AREA */}
      <div className="flex flex-col flex-1 h-screen">

        {/* NAVBAR */}
        <div className="sticky top-0 z-50 bg-white shadow-sm">
          <Navbar />
        </div>

        {/* CONTENT */}
        <main className="flex-1 overflow-y-auto p-8 bg-white">
          {children}
        </main>

      </div>

    </div>
  );
}