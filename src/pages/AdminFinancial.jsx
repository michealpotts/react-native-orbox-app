import React, { useState } from "react";
import { api } from "@/api/client";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3, DollarSign, TrendingUp, Calendar, Percent, Download
} from "lucide-react";
import { format, subDays, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns";
import { ptBR } from "date-fns/locale";
import QuickStatCard from "../components/home/QuickStatCard";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function AdminFinancial() {
  const [period, setPeriod] = useState("30d");

  const { data: bookings = [] } = useQuery({
    queryKey: ["financialBookings"],
    queryFn: () => api.entities.Booking.list("-date", 1000),
  });

  const { data: boxes = [] } = useQuery({
    queryKey: ["financialBoxes"],
    queryFn: () => api.entities.Box.list("-created_date", 200),
  });

  const days = period === "7d" ? 7 : period === "30d" ? 30 : 90;
  const startDate = format(subDays(new Date(), days), "yyyy-MM-dd");

  const periodBookings = bookings.filter(
    (b) => b.date >= startDate && b.status !== "cancelled"
  );

  const totalRevenue = periodBookings.reduce((s, b) => s + (b.total_price || 0), 0);
  const completedBookings = periodBookings.filter((b) => b.status === "completed").length;
  const totalSlots = boxes.length * days * 17; // ~17 hours per day
  const occupancyRate = totalSlots > 0 ? ((periodBookings.length / totalSlots) * 100).toFixed(1) : 0;
  const avgTicket = periodBookings.length > 0 ? totalRevenue / periodBookings.length : 0;

  // Daily revenue data
  const dailyData = Array.from({ length: Math.min(days, 30) }, (_, i) => {
    const d = subDays(new Date(), Math.min(days, 30) - 1 - i);
    const dateStr = format(d, "yyyy-MM-dd");
    const dayBookings = periodBookings.filter((b) => b.date === dateStr);
    return {
      date: format(d, "dd/MM"),
      revenue: dayBookings.reduce((s, b) => s + (b.total_price || 0), 0),
      bookings: dayBookings.length,
    };
  });

  // Revenue by box
  const revenueByBox = boxes.map((box) => {
    const boxBookings = periodBookings.filter((b) => b.box_id === box.id);
    return {
      name: box.name?.substring(0, 15) || "—",
      revenue: boxBookings.reduce((s, b) => s + (b.total_price || 0), 0),
      bookings: boxBookings.length,
    };
  }).sort((a, b) => b.revenue - a.revenue);

  // Payment method breakdown
  const paymentBreakdown = periodBookings.reduce((acc, b) => {
    const method = b.payment_method || "other";
    acc[method] = (acc[method] || 0) + (b.total_price || 0);
    return acc;
  }, {});

  const methodLabels = { credit_card: "Cartão", pix: "PIX", credits: "Créditos", other: "Outro" };

  const handleExport = () => {
    const csv = [
      "Data,Box,Usuário,Valor,Status,Pagamento",
      ...periodBookings.map((b) =>
        `${b.date},${b.box_name},${b.user_name || b.user_email},${b.total_price},${b.status},${b.payment_method}`
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orbox_financeiro_${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
  };

  return (
    <div className="px-4 md:pl-64 py-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#F5A623]" />
          Financeiro
        </h1>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-white/5 rounded-xl p-1">
            {[
              { key: "7d", label: "7 dias" },
              { key: "30d", label: "30 dias" },
              { key: "90d", label: "90 dias" },
            ].map((p) => (
              <button
                key={p.key}
                onClick={() => setPeriod(p.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  period === p.key ? "bg-[#F5A623] text-black" : "text-white/50 hover:text-white"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <Button
            onClick={handleExport}
            variant="outline"
            className="text-white border-white/10 hover:bg-white/5 text-xs"
          >
            <Download className="w-3.5 h-3.5 mr-1" />
            Exportar CSV
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <QuickStatCard icon={DollarSign} label="Receita" value={`R$ ${totalRevenue.toFixed(0)}`} accent />
        <QuickStatCard icon={Calendar} label="Reservas" value={periodBookings.length} />
        <QuickStatCard icon={Percent} label="Ocupação" value={`${occupancyRate}%`} />
        <QuickStatCard icon={TrendingUp} label="Ticket Médio" value={`R$ ${avgTicket.toFixed(0)}`} />
      </div>

      {/* Revenue Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#141414] border border-white/5 rounded-2xl p-5"
      >
        <h3 className="text-sm font-semibold text-white/50 mb-4">Receita Diária</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={dailyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#222" />
            <XAxis dataKey="date" stroke="#555" fontSize={10} />
            <YAxis stroke="#555" fontSize={10} />
            <Tooltip
              contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 12, color: "#fff" }}
            />
            <Line type="monotone" dataKey="revenue" stroke="#F5A623" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Revenue by Box */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[#141414] border border-white/5 rounded-2xl p-5"
        >
          <h3 className="text-sm font-semibold text-white/50 mb-4">Receita por Box</h3>
          {revenueByBox.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={revenueByBox.slice(0, 8)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                <XAxis type="number" stroke="#555" fontSize={10} />
                <YAxis type="category" dataKey="name" stroke="#555" fontSize={10} width={100} />
                <Tooltip
                  contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 12, color: "#fff" }}
                />
                <Bar dataKey="revenue" fill="#F5A623" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-white/30 text-sm text-center py-8">Sem dados</p>
          )}
        </motion.div>

        {/* Payment Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[#141414] border border-white/5 rounded-2xl p-5"
        >
          <h3 className="text-sm font-semibold text-white/50 mb-4">Métodos de Pagamento</h3>
          <div className="space-y-3">
            {Object.entries(paymentBreakdown).map(([method, amount]) => {
              const pct = totalRevenue > 0 ? ((amount / totalRevenue) * 100).toFixed(0) : 0;
              return (
                <div key={method}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-white/60">{methodLabels[method] || method}</span>
                    <span className="font-medium">R$ {amount.toFixed(0)} ({pct}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#F5A623]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {Object.keys(paymentBreakdown).length === 0 && (
              <p className="text-white/30 text-sm text-center py-8">Sem dados</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}