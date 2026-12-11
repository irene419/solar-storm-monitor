import { useState } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "../Sidebar";

const BACKGROUNDS = {
  "/": "/images/overview-bg.jpg",
  "/electric-grid-watch": "/images/grid-bg.jpg",
  "/aurora-guide": "/images/aurora-bg.jpg",
  "/storm-history": "/images/history-bg.jpg",
  "/learn": "/images/learn-bg.jpg",
  "/gps-navigation": "/images/gps-bg.jpg",
};

// Used for any page not listed above (login, my-alerts, etc.)
const DEFAULT_BG = "https://cdn.mos.cms.futurecdn.net/ecAJ5nfpHLWxUC2Xd7RGbW.jpg";

export default function DashboardLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const bg = BACKGROUNDS[pathname] || DEFAULT_BG;

  return (
    <div className="relative isolate flex min-h-screen">
      {/* Full-screen background, pinned to all four edges */}
      <div
        className="fixed inset-0 -z-10 bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.55)), url(${bg})`,
        }}
      />

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-black/40 backdrop-blur-md border-b border-white/10 text-white flex items-center px-4 z-30">
        <button onClick={() => setMobileOpen(true)} aria-label="Open menu">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>
        <span className="ml-3 font-bold">Solar Storm Monitor</span>
      </div>

      {/* Overlay behind sidebar on mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        ></div>
      )}

      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <main className="flex-1 p-4 pt-20 md:p-8 md:pt-8 md:ml-64">{children}</main>
    </div>
  );
}