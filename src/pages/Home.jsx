import React, { useState, useEffect } from "react";
import { api } from "@/api/client";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Zap, MapPin, ArrowRight, Clock } from "lucide-react";
import { format, parse } from "date-fns";
import QuickStatCard from "../components/home/QuickStatCard";
import NextBookingCard from "../components/home/NextBookingCard";
import ActiveSessionCard from "../components/home/ActiveSessionCard";
import BoxCard from "../components/shared/BoxCard";
import WorkoutAlert from "../components/home/WorkoutAlert";
import { motion } from "framer-motion";

export default function Home() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    api.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: bookingsData } = useQuery({
    queryKey: ["myBookings"],
    queryFn: async () => {
      const u = await api.auth.me();
      return api.entities.Booking.filter({ user_email: u.email }, "-date", 50);
    },
  });
  const bookings = Array.isArray(bookingsData) ? bookingsData : [];

  const { data: boxesData } = useQuery({
    queryKey: ["boxes"],
    queryFn: () => api.entities.Box.filter({ status: "online" }, "-created_date", 6),
  });
  const boxes = Array.isArray(boxesData) ? boxesData : [];

  const today = format(new Date(), "yyyy-MM-dd");
  const now = new Date();
  const upcoming = bookings.filter(
    (b) => (b.status === "confirmed" || b.status === "active") && b.date >= today
  );

  // Find active session (current time between start and end)
  const activeSession = bookings.find((b) => {
    if ((b.status !== "confirmed" && b.status !== "active") || b.date !== today) return false;
    const startDt = parse(`${b.date} ${b.start_time}`, "yyyy-MM-dd HH:mm", new Date());
    const endDt = parse(`${b.date} ${b.end_time}`, "yyyy-MM-dd HH:mm", new Date());
    return now >= startDt && now <= endDt;
  });

  const nextBooking = upcoming
    .filter((b) => b.id !== activeSession?.id)
    .sort((a, b) => `${a.date}${a.start_time}`.localeCompare(`${b.date}${b.start_time}`))[0];
  const completedCount = bookings.filter((b) => b.status === "completed").length;

  const totalHours = bookings
    .filter((b) => b.status === "completed")
    .reduce((sum, b) => {
      const [sh, sm] = (b.start_time || "0:0").split(":").map(Number);
      const [eh, em] = (b.end_time || "0:0").split(":").map(Number);
      return sum + (eh + em / 60 - (sh + sm / 60));
    }, 0);

  return (
    <div className="px-4 md:pl-64 py-6 space-y-8">
      <WorkoutAlert bookings={bookings} />
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p className="text-white/40 text-sm">Bem-vindo de volta</p>
        <h1 className="text-2xl font-bold">
          Olá, <span className="text-[#F5A623]">{user?.full_name?.split(" ")[0] || "..."}</span>
        </h1>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <QuickStatCard icon={CalendarDays} label="Próximas" value={upcoming.length} accent />
        <QuickStatCard icon={Zap} label="Concluídas" value={completedCount} />
        <QuickStatCard icon={Clock} label="Horas Treino" value={`${totalHours.toFixed(0)}h`} />
        <QuickStatCard icon={MapPin} label="Boxes Ativos" value={boxes.length} />
      </div>

      {/* Active Session */}
      {activeSession && (
        <div>
          <ActiveSessionCard booking={activeSession} />
        </div>
      )}

      {/* Next Booking */}
      {!activeSession && (
        <div>
          <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">
            Próxima Sessão
          </h2>
          <NextBookingCard booking={nextBooking} />
        </div>
      )}

      {/* Available Boxes */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider">
            Boxes Disponíveis
          </h2>
          <Link
            to={createPageUrl("ExploreMap")}
            className="text-xs text-[#F5A623] font-medium hover:underline flex items-center gap-1"
          >
            Ver todos <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {boxes.slice(0, 6).map((box, i) => (
            <BoxCard key={box.id} box={box} index={i} />
          ))}
        </div>
        {boxes.length === 0 && (
          <div className="text-center py-12 text-white/30 text-sm">
            Nenhum box disponível no momento
          </div>
        )}
      </div>
    </div>
  );
}