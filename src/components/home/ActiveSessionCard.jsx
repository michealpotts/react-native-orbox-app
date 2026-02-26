import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { motion } from "framer-motion";
import { Zap, Clock, ChevronRight, DoorOpen } from "lucide-react";
import { format, parse, differenceInSeconds } from "date-fns";

export default function ActiveSessionCard({ booking }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const endDt = parse(`${booking.date} ${booking.end_time}`, "yyyy-MM-dd HH:mm", new Date());
  const startDt = parse(`${booking.date} ${booking.start_time}`, "yyyy-MM-dd HH:mm", new Date());
  const total = differenceInSeconds(endDt, startDt);
  const remaining = Math.max(0, differenceInSeconds(endDt, now));
  const progress = Math.min(100, ((total - remaining) / total) * 100);
  const m = Math.floor(remaining / 60);
  const s = remaining % 60;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl border border-[#F5A623]/30 bg-[#F5A623]/5 p-5"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F5A623] animate-pulse" />
          <span className="text-xs font-bold text-[#F5A623] uppercase tracking-wider">Sessão Ativa</span>
        </div>
        <Link
          to={createPageUrl("BoxSession") + `?bookingId=${booking.id}`}
          className="flex items-center gap-1 text-xs text-[#F5A623] font-medium hover:underline"
        >
          Controlar <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      <p className="font-bold text-base mb-1">{booking.box_name}</p>
      <p className="text-white/40 text-xs mb-4">{booking.start_time} — {booking.end_time}</p>

      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-white/30 flex items-center gap-1">
          <Clock className="w-3 h-3" /> Restante
        </span>
        <span className="text-2xl font-bold font-mono text-[#F5A623]">
          {m.toString().padStart(2, "0")}:{s.toString().padStart(2, "0")}
        </span>
      </div>

      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full bg-[#F5A623] rounded-full transition-all duration-1000"
          style={{ width: `${progress}%` }}
        />
      </div>

      <Link
        to={createPageUrl("BoxSession") + `?bookingId=${booking.id}`}
        className="mt-4 flex items-center justify-center gap-2 bg-[#F5A623] text-black font-bold text-sm py-3 rounded-xl w-full hover:bg-[#e09520] transition-all"
      >
        <DoorOpen className="w-4 h-4" />
        Abrir Sessão
      </Link>
    </motion.div>
  );
}