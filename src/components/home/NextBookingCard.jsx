import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { motion } from "framer-motion";
import { MapPin, Clock, ArrowRight, Zap } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function NextBookingCard({ booking }) {
  if (!booking) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl border border-white/5 bg-[#141414] p-6"
      >
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-white/5 flex items-center justify-center mb-4">
            <Zap className="w-7 h-7 text-white/20" />
          </div>
          <h3 className="text-white/40 text-sm font-medium mb-2">Nenhuma reserva próxima</h3>
          <Link
            to={createPageUrl("ExploreMap")}
            className="inline-flex items-center gap-2 text-[#F5A623] text-sm font-medium hover:underline"
          >
            Encontrar um box <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </motion.div>
    );
  }

  const bookingDate = new Date(booking.date);
  const isToday = format(new Date(), "yyyy-MM-dd") === booking.date;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl border border-[#F5A623]/20 bg-gradient-to-br from-[#F5A623]/5 to-transparent p-6"
    >
      <div className="absolute top-0 right-0 w-40 h-40 bg-[#F5A623]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
            isToday ? "bg-[#F5A623] text-black" : "bg-white/10 text-white"
          }`}>
            {isToday ? "Hoje" : format(bookingDate, "dd MMM", { locale: ptBR })}
          </span>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            booking.status === "active" ? "bg-green-500/20 text-green-400" : "bg-blue-500/20 text-blue-400"
          }`}>
            {booking.status === "active" ? "Em andamento" : "Confirmada"}
          </span>
        </div>

        <h3 className="text-lg font-bold mb-3">{booking.box_name}</h3>

        <div className="flex items-center gap-4 text-sm text-white/50 mb-4">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            {booking.start_time} — {booking.end_time}
          </div>
        </div>

        <Link
          to={createPageUrl(booking.status === "active" ? "BoxSession" : "MyBookings") + 
              (booking.status === "active" ? `?bookingId=${booking.id}` : "")}
          className="inline-flex items-center gap-2 bg-[#F5A623] text-black px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-[#d4ff33] transition-colors"
        >
          {booking.status === "active" ? "Controlar Box" : "Ver Detalhes"}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.div>
  );
}