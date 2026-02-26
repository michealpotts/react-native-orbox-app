import React, { useState, useEffect } from "react";
import { api } from "@/api/client";
import { useQuery } from "@tanstack/react-query";
import { Clock, CalendarDays, CreditCard, TrendingUp, Dumbbell } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import StatusBadge from "../components/shared/StatusBadge";
import QuickStatCard from "../components/home/QuickStatCard";
import EmptyState from "../components/shared/EmptyState";
import { motion } from "framer-motion";

export default function History() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    api.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: bookings = [] } = useQuery({
    queryKey: ["history", user?.email],
    queryFn: () => api.entities.Booking.filter({ user_email: user.email }, "-date", 200),
    enabled: !!user,
  });

  const completed = bookings.filter((b) => b.status === "completed");
  const totalSpent = completed.reduce((s, b) => s + (b.total_price || 0), 0);
  const totalHours = completed.reduce((sum, b) => {
    const [sh, sm] = (b.start_time || "0:0").split(":").map(Number);
    const [eh, em] = (b.end_time || "0:0").split(":").map(Number);
    return sum + (eh + em / 60 - (sh + sm / 60));
  }, 0);

  return (
    <div className="px-4 md:pl-64 py-6 space-y-6">
      <h1 className="text-xl font-bold">Histórico</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <QuickStatCard icon={Dumbbell} label="Sessões" value={completed.length} accent />
        <QuickStatCard icon={Clock} label="Horas" value={`${totalHours.toFixed(0)}h`} />
        <QuickStatCard icon={CreditCard} label="Total Gasto" value={`R$ ${totalSpent.toFixed(0)}`} />
        <QuickStatCard icon={TrendingUp} label="Média/Sessão" value={
          completed.length > 0 ? `R$ ${(totalSpent / completed.length).toFixed(0)}` : "R$ 0"
        } />
      </div>

      {/* All Bookings */}
      {bookings.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="Sem histórico"
          description="Suas reservas aparecerão aqui após concluídas"
        />
      ) : (
        <div className="space-y-2">
          {bookings.map((booking, i) => (
            <motion.div
              key={booking.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="bg-[#141414] border border-white/5 rounded-xl p-4 flex items-center justify-between"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-sm">{booking.box_name}</h3>
                  <StatusBadge status={booking.status} />
                </div>
                <p className="text-xs text-white/40 flex items-center gap-2">
                  <CalendarDays className="w-3 h-3" />
                  {format(new Date(booking.date), "dd MMM yyyy", { locale: ptBR })}
                  <span>·</span>
                  {booking.start_time} — {booking.end_time}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-[#F5A623]">
                  R$ {booking.total_price?.toFixed(2)}
                </p>
                <p className="text-xs text-white/30">
                  {booking.payment_method === "credit_card" ? "Cartão" : booking.payment_method === "pix" ? "PIX" : "Créditos"}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}