import { useState } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "../Sidebar";

export default function DashboardLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <div className="relative isolate flex min-h-screen bg-space-950 text-slate-200">
      {/* Atmosphere: kept behind the content and low in contrast so data stays dominant */}
      <div className="fixed inset-0 -z-10 bg-space-950" aria-hidden="true">
        <div className="starfield absolute inset-0" />
        <div className="aurora-glow absolute inset-0" />
      </div>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-space-900/90 backdrop-blur border-b border-line text-white flex items-center px-4 z-30">
        <button onClick={() => setMobileOpen(true)} aria-label="Open menu">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>
        <span className="ml-3 font-semibold tracking-tight">Solar Storm Monitor</span>
      </div>

      {/* Overlay behind sidebar on mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        ></div>
      )}

      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <main className="flex-1 min-w-0 p-4 pt-20 md:p-8 md:pt-8 md:ml-64">
        {/* key restarts the fade whenever the route changes */}
        <div key={pathname} className="page-enter">
          {children}
        </div>
      </main>
    </div>
  );
}