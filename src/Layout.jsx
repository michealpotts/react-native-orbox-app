import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "./utils";
import { api } from "@/api/client";
import {
  MapPin,
  CalendarDays,
  Home,
  Clock,
  Headphones,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Shield,
  Users,
  BarChart3,
  Box,
  Dumbbell
} from "lucide-react";
import { OrBoxIcon, OrBoxLogoFull } from "./components/shared/OrBoxLogo";

const userNavItems = [
  { name: "Home", icon: Home, page: "Home" },
  { name: "Mapa", icon: MapPin, page: "ExploreMap" },
  { name: "Reservas", icon: CalendarDays, page: "MyBookings" },
  { name: "Personais", icon: Dumbbell, page: "Personais" },
  { name: "Histórico", icon: Clock, page: "History" },
  { name: "Suporte", icon: Headphones, page: "Support" },
];

const adminNavItems = [
  { name: "Dashboard", icon: LayoutDashboard, page: "AdminDashboard" },
  { name: "Boxes", icon: Box, page: "AdminBoxes" },
  { name: "Reservas", icon: CalendarDays, page: "AdminBookings" },
  { name: "Usuários", icon: Users, page: "AdminUsers" },
  { name: "Personais", icon: Dumbbell, page: "AdminPersonais" },
  { name: "Financeiro", icon: BarChart3, page: "AdminFinancial" },
];

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    api.auth.me().then(setUser).catch(() => {});
  }, []);

  const isAdmin = currentPageName?.startsWith("Admin");
  const navItems = isAdmin ? adminNavItems : userNavItems;

  const isFullScreen = currentPageName === "BoxSession" || currentPageName === "BookBox" || currentPageName === "BookingConfirmed" || currentPageName === "PersonalProfile" || currentPageName === "PersonalRegister";

  if (isFullScreen) {
    return <div className="min-h-screen bg-[#0a0a0a] text-white">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <style>{`
        :root {
          --accent: #F5A623;
          --accent-dim: #d4881a;
          --bg-primary: #0a0a0a;
          --bg-card: #141414;
          --bg-card-hover: #1a1a1a;
          --border: #222222;
          --text-primary: #ffffff;
          --text-secondary: #888888;
        }
        * { scrollbar-width: thin; scrollbar-color: #333 transparent; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
      `}</style>

      {/* Top Bar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-white/5">
        <div className="flex items-center justify-between px-4 h-14 max-w-7xl mx-auto">
          <Link to={createPageUrl("Home")} className="flex items-center gap-2">
            <OrBoxLogoFull height={32} />
          </Link>

          <div className="flex items-center gap-3">
            {user?.role === "admin" && (
              <Link
                to={createPageUrl(isAdmin ? "Home" : "AdminDashboard")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[#F5A623]/10 hover:bg-[#F5A623]/20 text-[#F5A623] transition-colors"
              >
                <Shield className="w-3.5 h-3.5" />
                {isAdmin ? "App" : "Admin"}
              </Link>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-white/5"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`fixed top-14 right-0 bottom-0 z-40 w-64 bg-[#111] border-l border-white/5 transform transition-transform md:hidden ${
          sidebarOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            const active = currentPageName === item.page;
            return (
              <Link
                key={item.page}
                to={createPageUrl(item.page)}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-[#F5A623]/10 text-[#F5A623]"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
          <button
            onClick={() => api.auth.logout()}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 w-full"
          >
            <LogOut className="w-5 h-5" />
            Sair
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="pt-14 pb-20 md:pb-6">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>

      {/* Bottom Navigation (Mobile) */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#0a0a0a]/90 backdrop-blur-xl border-t border-white/5 md:hidden">
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.slice(0, 5).map((item) => {
            const active = currentPageName === item.page;
            return (
              <Link
                key={item.page}
                to={createPageUrl(item.page)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all ${
                  active ? "text-[#F5A623]" : "text-white/40"
                }`}
              >
                <item.icon className={`w-5 h-5 ${active ? "drop-shadow-[0_0_6px_#F5A623]" : ""}`} />
                <span className="text-[10px] font-medium">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Desktop Side Navigation */}
      <nav className="hidden md:flex fixed top-14 left-0 bottom-0 w-60 bg-[#0d0d0d] border-r border-white/5 flex-col p-4 z-30">
        <div className="flex-1 space-y-1 mt-2">
          {navItems.map((item) => {
            const active = currentPageName === item.page;
            return (
              <Link
                key={item.page}
                to={createPageUrl(item.page)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-[#F5A623]/10 text-[#F5A623]"
                    : "text-white/50 hover:bg-white/5 hover:text-white"
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
        </div>
        <button
          onClick={() => api.auth.logout()}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut className="w-5 h-5" />
          Sair
        </button>
      </nav>
    </div>
  );
}