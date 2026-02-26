import React from "react";
import { api } from "@/api/client";
import { useQuery } from "@tanstack/react-query";
import { LayoutDashboard, Box, Users, CalendarDays, DollarSign, TrendingUp, Activity } from "lucide-react";
import QuickStatCard from "../components/home/QuickStatCard";
import StatusBadge from "../components/shared/StatusBadge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

export default function AdminDashboard() {
  const { data: boxes = [] } = useQuery({
    queryKey: ["adminBoxes"],
    queryFn: () => api.entities.Box.list("-created_date", 200),
  });

  const { data: bookings = [] } = useQuery({
    queryKey: ["adminBookings"],
    queryFn: () => api.entities.Booking.list("-created_date", 500),
  });

  const { data: users = [] } = useQuery({
    queryKey: ["adminUsers"],
    queryFn: () => api.entities.User.list("-created_date", 500),
  });

  const totalRevenue = bookings
    .filter((b) => b.status === "completed" || b.status === "confirmed" || b.status === "active")
    .reduce((s, b) => s + (b.total_price || 0), 0);

  const activeBookings = bookings.filter((b) => b.status === "active" || b.status === "confirmed").length;
  const onlineBoxes = boxes.filter((b) => b.status === "online").length;

  // Revenue by day (last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = format(d, "yyyy-MM-dd");
    const dayBookings = bookings.filter((b) => b.date === dateStr && b.status !== "cancelled");
    const revenue = dayBookings.reduce((s, b) => s + (b.total_price || 0), 0);
    return {
      day: format(d, "EEE", { locale: ptBR }),
      revenue,
      bookings: dayBookings.length,
    };
  });

  // Status distribution
  const statusData = [
    { name: "Online", value: boxes.filter((b) => b.status === "online").length, color: "#F5A623" },
    { name: "Offline", value: boxes.filter((b) => b.status === "offline").length, color: "#ef4444" },
    { name: "Manutenção", value: boxes.filter((b) => b.status === "maintenance").length, color: "#eab308" },
  ].filter((d) => d.value > 0);

  // Recent bookings
  const recentBookings = bookings.slice(0, 8);

  return (
    <div className="px-4 md:pl-64 py-6 space-y-6">
      <h1 className="text-xl font-bold flex items-center gap-2">
        <LayoutDashboard className="w-5 h-5 text-[#F5A623]" />
        Dashboard Admin
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <QuickStatCard icon={DollarSign} label="Receita Total" value={`R$ ${totalRevenue.toFixed(0)}`} accent />
        <QuickStatCard icon={CalendarDays} label="Reservas Ativas" value={activeBookings} />
        <QuickStatCard icon={Box} label="Boxes Online" value={`${onlineBoxes}/${boxes.length}`} />
        <QuickStatCard icon={Users} label="Usuários" value={users.length} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:col-span-2 bg-[#141414] border border-white/5 rounded-2xl p-5"
        >
          <h3 className="text-sm font-semibold text-white/50 mb-4">Receita - Últimos 7 dias</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={last7Days}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="day" stroke="#555" fontSize={12} />
              <YAxis stroke="#555" fontSize={12} />
              <Tooltip
                contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 12, color: "#fff" }}
              />
              <Bar dataKey="revenue" fill="#F5A623" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Box Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[#141414] border border-white/5 rounded-2xl p-5"
        >
          <h3 className="text-sm font-semibold text-white/50 mb-4">Status dos Boxes</h3>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={statusData} innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                  {statusData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 12, color: "#fff" }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-white/30 text-sm text-center py-8">Sem dados</p>
          )}
          <div className="flex justify-center gap-4 mt-2">
            {statusData.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5 text-xs text-white/50">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                {d.name} ({d.value})
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Bookings */}
      <div className="bg-[#141414] border border-white/5 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-white/5">
          <h3 className="text-sm font-semibold text-white/50">Reservas Recentes</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-white/30 text-xs border-b border-white/5">
                <th className="text-left p-4 font-medium">Usuário</th>
                <th className="text-left p-4 font-medium">Box</th>
                <th className="text-left p-4 font-medium">Data</th>
                <th className="text-left p-4 font-medium">Horário</th>
                <th className="text-left p-4 font-medium">Valor</th>
                <th className="text-left p-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentBookings.map((b) => (
                <tr key={b.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="p-4 font-medium">{b.user_name || b.user_email}</td>
                  <td className="p-4 text-white/60">{b.box_name}</td>
                  <td className="p-4 text-white/60">
                    {b.date ? format(new Date(b.date), "dd/MM", { locale: ptBR }) : "—"}
                  </td>
                  <td className="p-4 text-white/60">{b.start_time} - {b.end_time}</td>
                  <td className="p-4 text-[#F5A623] font-medium">R$ {b.total_price?.toFixed(2)}</td>
                  <td className="p-4"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}