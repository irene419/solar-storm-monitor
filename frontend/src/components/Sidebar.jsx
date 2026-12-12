import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Sparkles, Zap, History, Navigation, BookOpen,
  Bell, Eye, User, LogIn, UserPlus, LogOut, X,
} from "lucide-react";

const LOGO =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_IB83-HtXX4k6azAlMjPu-ehWNiLFPDOvV8AHz5YfOHYYLOHfF7XxWbQ&s=10";

const SIDEBAR_BG =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRfND32gOinGmvYyR0BFzeL8mUO2-Q30N-y7uPWMCXIew&s=10";

const MAIN = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/electric-grid-watch", label: "Electric Grid Watch", icon: Zap },
  { to: "/gps-navigation", label: "GPS & Navigation", icon: Navigation },
  { to: "/aurora-guide", label: "Aurora Guide", icon: Sparkles },
  { to: "/storm-history", label: "Storm History", icon: History },
  { to: "/learn", label: "Learn", icon: BookOpen },
];

const ACCOUNT = [
  { to: "/my-alerts", label: "My Alerts", icon: Bell },
  { to: "/my-sightings", label: "My Sightings", icon: Eye },
];

function Item({ to, label, icon: Icon, end, onClose }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClose}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-md px-3 py-3 text-sm transition-colors ${
          isActive
            ? "bg-accent/10 font-semibold text-white"
            : "text-slate-100 hover:bg-white/10 hover:text-white"
        }`
      }
    >
      <Icon size={20} strokeWidth={1.75} />
      <span className="truncate">{label}</span>
    </NavLink>
  );
}

export default function Sidebar({ mobileOpen, onClose }) {
  const navigate = useNavigate();
  useLocation(); // re-render on navigation so login state stays current
  const token = localStorage.getItem("token");
  const email = localStorage.getItem("userEmail");

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    onClose?.();
    navigate("/login");
  }

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex w-64 transform flex-col border-r border-line bg-cover bg-center transition-transform duration-200 md:translate-x-0 ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      }`}
      style={{
        backgroundImage: `linear-gradient(rgba(15,23,42,0.75), rgba(15,23,42,0.75)), url(${SIDEBAR_BG})`,
      }}
    >
      <div className="flex h-20 items-center justify-between px-5">
        <div className="flex items-center gap-2.5">
          <img
            src={LOGO}
            alt="Solar Storm Monitor logo"
            className="h-12 w-auto object-contain mix-blend-screen"
          />
          <span className="text-lg font-extrabold leading-tight tracking-wide text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
            Solar Storm
            <br />
            Monitor
          </span>
        </div>
        <button onClick={onClose} aria-label="Close menu" className="text-slate-200 hover:text-white md:hidden">
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        <div className="space-y-1">
          {MAIN.map((i) => <Item key={i.to} {...i} onClose={onClose} />)}
        </div>

        <p className="mb-1 mt-6 px-3 text-[11px] font-medium uppercase tracking-widest text-slate-300">
          Account
        </p>
        <div className="space-y-1">
          {token ? (
            <>
              {ACCOUNT.map((i) => <Item key={i.to} {...i} onClose={onClose} />)}
              <div className="flex items-center gap-3 px-3 py-3 text-sm text-slate-100">
                <User size={20} strokeWidth={1.75} />
                <span className="truncate" title={email || ""}>{email || "Profile"}</span>
              </div>
              <button
                onClick={logout}
                className="flex w-full items-center gap-3 rounded-md px-3 py-3 text-sm text-slate-100 transition-colors hover:bg-white/10 hover:text-white"
              >
                <LogOut size={20} strokeWidth={1.75} />
                Log out
              </button>
            </>
          ) : (
            <>
              <Item to="/login" label="Log in" icon={LogIn} onClose={onClose} />
              <Item to="/signup" label="Sign up" icon={UserPlus} onClose={onClose} />
            </>
          )}
        </div>
      </nav>
    </aside>
  );
}