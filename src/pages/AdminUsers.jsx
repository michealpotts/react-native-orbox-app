import React, { useState } from "react";
import { api } from "@/api/client";
import { useQuery } from "@tanstack/react-query";
import { Users, Search, Shield, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function AdminUsers() {
  const [search, setSearch] = useState("");

  const { data: users = [] } = useQuery({
    queryKey: ["adminUsers"],
    queryFn: () => api.entities.User.list("-created_date", 500),
  });

  const { data: bookings = [] } = useQuery({
    queryKey: ["adminAllBookingsForUsers"],
    queryFn: () => api.entities.Booking.list("-created_date", 1000),
  });

  const filtered = users.filter(
    (u) =>
      !search ||
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const getUserStats = (email) => {
    const userBookings = bookings.filter((b) => b.user_email === email);
    const total = userBookings.reduce((s, b) => s + (b.total_price || 0), 0);
    return { count: userBookings.length, total };
  };

  return (
    <div className="px-4 md:pl-64 py-6 space-y-6">
      <h1 className="text-xl font-bold flex items-center gap-2">
        <Users className="w-5 h-5 text-[#F5A623]" />
        Gestão de Usuários
      </h1>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <Input
          placeholder="Buscar por nome ou email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-[#141414] border-white/10 text-white"
        />
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((user, i) => {
          const stats = getUserStats(user.email);
          return (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="bg-[#141414] border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-all"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F5A623]/10 flex items-center justify-center flex-shrink-0">
                  {user.role === "admin" ? (
                    <Shield className="w-5 h-5 text-[#F5A623]" />
                  ) : (
                    <User className="w-5 h-5 text-[#F5A623]/60" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm truncate">{user.full_name || "Sem nome"}</h3>
                  <p className="text-xs text-white/30 truncate">{user.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 mt-4 pt-3 border-t border-white/5 text-xs text-white/40">
                <div>
                  <span className="text-white font-medium">{stats.count}</span> reservas
                </div>
                <div>
                  <span className="text-[#F5A623] font-medium">R$ {stats.total.toFixed(0)}</span> gasto
                </div>
                {user.role === "admin" && (
                  <span className="ml-auto px-2 py-0.5 rounded-full bg-[#F5A623]/10 text-[#F5A623] text-xs font-medium">
                    Admin
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <div className="text-center py-12 text-white/30 text-sm">Nenhum usuário encontrado</div>
      )}
    </div>
  );
}