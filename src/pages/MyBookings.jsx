import React, { useState, useEffect } from "react";
import { api } from "@/api/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import {
  CalendarDays, Clock, MapPin, QrCode, ArrowRight,
  ChevronDown, X, Gamepad2
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import StatusBadge from "../components/shared/StatusBadge";
import EmptyState from "../components/shared/EmptyState";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function MyBookings() {
  const [user, setUser] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState("upcoming");
  const queryClient = useQueryClient();

  useEffect(() => {
    api.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ["myBookings", user?.email],
    queryFn: () => api.entities.Booking.filter({ user_email: user.email }, "-date", 100),
    enabled: !!user,
  });

  const cancelMutation = useMutation({
    mutationFn: (id) => api.entities.Booking.update(id, { status: "cancelled" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myBookings"] });
      toast.success("Reserva cancelada");
    },
  });

  const today = format(new Date(), "yyyy-MM-dd");
  const filtered = bookings.filter((b) => {
    if (filter === "upcoming") return (b.status === "confirmed" || b.status === "active") && b.date >= today;
    if (filter === "past") return b.status === "completed" || b.date < today;
    if (filter === "cancelled") return b.status === "cancelled";
    return true;
  });

  return (
    <div className="px-4 md:pl-64 py-6 space-y-6">
      <h1 className="text-xl font-bold">Minhas Reservas</h1>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { key: "upcoming", label: "Próximas" },
          { key: "past", label: "Concluídas" },
          { key: "cancelled", label: "Canceladas" },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              filter === f.key
                ? "bg-[#F5A623] text-black"
                : "bg-white/5 text-white/50 hover:bg-white/10"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="Nenhuma reserva"
          description="Você ainda não tem reservas nesta categoria"
          action={
            <Link
              to={createPageUrl("ExploreMap")}
              className="inline-flex items-center gap-2 bg-[#F5A623] text-black px-5 py-2.5 rounded-xl text-sm font-bold"
            >
              Encontrar Box <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.map((booking) => (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-[#141414] border border-white/5 rounded-2xl overflow-hidden"
              >
                <button
                  onClick={() => setExpandedId(expandedId === booking.id ? null : booking.id)}
                  className="w-full p-4 text-left"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h3 className="font-bold text-sm">{booking.box_name}</h3>
                      <p className="text-xs text-white/40 flex items-center gap-1">
                        <CalendarDays className="w-3 h-3" />
                        {format(new Date(booking.date), "dd MMM yyyy", { locale: ptBR })}
                        <span className="mx-1">·</span>
                        <Clock className="w-3 h-3" />
                        {booking.start_time} — {booking.end_time}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={booking.status} />
                      <ChevronDown
                        className={`w-4 h-4 text-white/30 transition-transform ${
                          expandedId === booking.id ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                  </div>
                </button>

                <AnimatePresence>
                  {expandedId === booking.id && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 space-y-4 border-t border-white/5 pt-4">
                        {/* Access Code */}
                        {booking.access_code && booking.status !== "cancelled" && (
                          <div className="bg-[#F5A623]/5 border border-[#F5A623]/20 rounded-xl p-4 text-center">
                            <p className="text-xs text-white/40 mb-1">Código de Acesso</p>
                            <p className="text-2xl font-mono font-bold text-[#F5A623] tracking-widest">
                              {booking.access_code}
                            </p>
                          </div>
                        )}

                        {/* Details */}
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <p className="text-white/30 text-xs">Valor</p>
                            <p className="font-bold text-[#F5A623]">R$ {booking.total_price?.toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="text-white/30 text-xs">Pagamento</p>
                            <p className="font-medium text-white/70">
                              {booking.payment_method === "credit_card" ? "Cartão" : booking.payment_method === "pix" ? "PIX" : "Créditos"}
                            </p>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                          {booking.status === "active" && (
                            <Link
                              to={createPageUrl("BoxSession") + `?bookingId=${booking.id}`}
                              className="flex-1 bg-[#F5A623] text-black text-center py-2.5 rounded-xl text-sm font-bold hover:bg-[#d4ff33]"
                            >
                              Controlar Box
                            </Link>
                          )}
                          {booking.status === "confirmed" && (
                            <>
                              <Button
                                variant="ghost"
                                className="flex-1 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                                onClick={() => cancelMutation.mutate(booking.id)}
                              >
                                Cancelar
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}