import React, { useEffect, useState } from "react";
import { api } from "@/api/client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import {
  CheckCircle2, MapPin, Clock, QrCode, Navigation,
  Shield, ChevronRight, CalendarDays, Zap
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import confetti from "canvas-confetti";

export default function BookingConfirmed() {
  const urlParams = new URLSearchParams(window.location.search);
  const bookingId = urlParams.get("bookingId");

  useEffect(() => {
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 }, colors: ["#F5A623", "#ffffff", "#ff6b00"] });
  }, []);

  const { data: booking } = useQuery({
    queryKey: ["confirmedBooking", bookingId],
    queryFn: async () => {
      const results = await api.entities.Booking.list("-created_date", 200);
      return results.find((b) => b.id === bookingId) || null;
    },
    enabled: !!bookingId,
  });

  const { data: box } = useQuery({
    queryKey: ["confirmedBox", booking?.box_id],
    queryFn: async () => {
      const results = await api.entities.Box.list("-created_date", 100);
      return results.find((b) => b.id === booking.box_id) || null;
    },
    enabled: !!booking?.box_id,
  });

  const checklist = [
    "Traga sua garrafa de água",
    "Use roupas confortáveis para treino",
    "Chegue 5 min antes para acessar com facilidade",
    "Seu código de acesso estará disponível em Reservas",
    "Ao sair, encerre a sessão pelo app",
  ];

  if (!booking) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0a0a0a]">
        <div className="w-8 h-8 border-2 border-[#F5A623] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] pb-10">
      <div className="max-w-md mx-auto px-4 py-10 space-y-6">

        {/* Success hero */}
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.4 }}
          className="text-center py-6"
        >
          <div className="w-20 h-20 rounded-full bg-[#F5A623]/15 border border-[#F5A623]/30 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-10 h-10 text-[#F5A623]" />
          </div>
          <h1 className="text-2xl font-bold">Reserva Confirmada!</h1>
          <p className="text-white/40 text-sm mt-1">Tudo pronto para o seu treino</p>
        </motion.div>

        {/* Booking summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[#141414] border border-white/5 rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F5A623]/10 flex items-center justify-center">
              <Zap className="w-5 h-5 text-[#F5A623]" />
            </div>
            <div>
              <p className="font-bold">{booking.box_name}</p>
              <p className="text-xs text-white/40">{box?.address}</p>
            </div>
          </div>
          <hr className="border-white/5" />
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-white/30 text-xs mb-1">Data</p>
              <p className="font-medium flex items-center gap-1">
                <CalendarDays className="w-3.5 h-3.5 text-[#F5A623]" />
                {format(new Date(booking.date), "dd MMM yyyy", { locale: ptBR })}
              </p>
            </div>
            <div>
              <p className="text-white/30 text-xs mb-1">Horário</p>
              <p className="font-medium flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#F5A623]" />
                {booking.start_time} — {booking.end_time}
              </p>
            </div>
          </div>

          {/* Access code */}
          {booking.access_code && (
            <div className="bg-[#F5A623]/5 border border-[#F5A623]/20 rounded-xl p-4 text-center">
              <p className="text-xs text-white/40 mb-1 flex items-center justify-center gap-1">
                <QrCode className="w-3.5 h-3.5" /> Código de Acesso
              </p>
              <p className="text-3xl font-mono font-bold text-[#F5A623] tracking-[0.3em]">
                {booking.access_code}
              </p>
              <p className="text-xs text-white/30 mt-1">Use este código para acessar o box</p>
            </div>
          )}
        </motion.div>

        {/* Map button */}
        {box?.address && (
          <motion.a
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            href={`https://maps.google.com/?q=${encodeURIComponent(box.address)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 bg-[#141414] border border-white/5 rounded-2xl p-4 hover:border-white/10 transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <Navigation className="w-5 h-5 text-blue-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">Como chegar</p>
              <p className="text-xs text-white/40 truncate">{box.address}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-white/20" />
          </motion.a>
        )}

        {/* Checklist */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-[#141414] border border-white/5 rounded-2xl p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-4 h-4 text-[#F5A623]" />
            <h3 className="text-sm font-semibold">Checklist antes da sessão</h3>
          </div>
          <ul className="space-y-3">
            {checklist.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-white/60">
                <CheckCircle2 className="w-4 h-4 text-[#F5A623]/50 flex-shrink-0 mt-0.5" />
                {item}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="space-y-3"
        >
          <Link
            to={createPageUrl("MyBookings")}
            className="block w-full bg-[#F5A623] text-black text-center py-4 rounded-2xl font-bold text-sm hover:bg-[#e09520] transition-all"
          >
            Ver Minhas Reservas
          </Link>
          <Link
            to={createPageUrl("Home")}
            className="block w-full bg-white/5 text-white/60 text-center py-4 rounded-2xl font-medium text-sm hover:bg-white/8 transition-all"
          >
            Voltar ao Início
          </Link>
        </motion.div>
      </div>
    </div>
  );
}