import React, { useState, useEffect, useCallback } from "react";
import { api } from "@/api/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import {
  ArrowLeft, Lightbulb, Thermometer, Music, Tv,
  Power, ChevronUp, ChevronDown, DoorOpen, Headphones,
  Wifi, WifiOff, AlertTriangle, CheckCircle2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { format, parse, differenceInSeconds } from "date-fns";

export default function BoxSession() {
  const urlParams = new URLSearchParams(window.location.search);
  const bookingId = urlParams.get("bookingId");
  const queryClient = useQueryClient();
  const [doorOpening, setDoorOpening] = useState(false);
  const [doorOpen, setDoorOpen] = useState(false);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const { data: booking } = useQuery({
    queryKey: ["booking", bookingId],
    queryFn: async () => {
      const results = await api.entities.Booking.list("-created_date", 200);
      return results.find((b) => b.id === bookingId) || null;
    },
    enabled: !!bookingId,
    refetchInterval: 30000,
  });

  const { data: box, refetch: refetchBox } = useQuery({
    queryKey: ["sessionBox", booking?.box_id],
    queryFn: async () => {
      const results = await api.entities.Box.list("-created_date", 100);
      return results.find((b) => b.id === booking.box_id) || null;
    },
    enabled: !!booking?.box_id,
    refetchInterval: 10000,
  });

  // Calculate time remaining
  const getTimeInfo = useCallback(() => {
    if (!booking) return { remaining: 0, elapsed: 0, total: 0, progress: 0, warningClose: false };
    const today = format(now, "yyyy-MM-dd");
    const startDt = parse(`${booking.date} ${booking.start_time}`, "yyyy-MM-dd HH:mm", new Date());
    const endDt = parse(`${booking.date} ${booking.end_time}`, "yyyy-MM-dd HH:mm", new Date());
    const total = differenceInSeconds(endDt, startDt);
    const elapsed = Math.max(0, differenceInSeconds(now, startDt));
    const remaining = Math.max(0, total - elapsed);
    const progress = Math.min(100, (elapsed / total) * 100);
    const warningClose = remaining > 0 && remaining <= 300; // 5 min
    return { remaining, elapsed, total, progress, warningClose };
  }, [booking, now]);

  const { remaining, elapsed, total, progress, warningClose } = getTimeInfo();

  const formatCountdown = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h}:${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  const toggleDevice = useMutation({
    mutationFn: async ({ field, value }) => {
      await api.entities.Box.update(box.id, { [field]: value });
    },
    onSuccess: () => refetchBox(),
  });

  const adjustTemp = useMutation({
    mutationFn: async (delta) => {
      const newTemp = Math.min(30, Math.max(16, (box.ac_temp || 22) + delta));
      await api.entities.Box.update(box.id, { ac_temp: newTemp });
    },
    onSuccess: () => refetchBox(),
  });

  const handleOpenDoor = async () => {
    setDoorOpening(true);
    await new Promise((r) => setTimeout(r, 1800));
    setDoorOpening(false);
    setDoorOpen(true);
    toast.success("Porta aberta! Você tem 30 segundos para entrar.", { duration: 5000 });
    setTimeout(() => setDoorOpen(false), 30000);
  };

  const handleCheckOut = async () => {
    await api.entities.Booking.update(booking.id, {
      status: "completed",
      checked_out: true,
      check_out_time: format(new Date(), "HH:mm"),
    });
    if (box) {
      await api.entities.Box.update(box.id, {
        light_on: false, ac_on: false, sound_on: false, tv_on: false,
      });
    }
    toast.success("Sessão encerrada! Até a próxima.");
    window.location.href = createPageUrl("MyBookings");
  };

  if (!booking || !box) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0a0a0a]">
        <div className="w-8 h-8 border-2 border-[#F5A623] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const controls = [
    { label: "Iluminação", icon: Lightbulb, field: "light_on", active: box.light_on },
    { label: "Ar Condicionado", icon: Thermometer, field: "ac_on", active: box.ac_on, hasTemp: true },
    { label: "Som", icon: Music, field: "sound_on", active: box.sound_on },
    { label: "TV / Tela", icon: Tv, field: "tv_on", active: box.tv_on },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a] max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <Link to={createPageUrl("MyBookings")} className="p-2 rounded-xl bg-white/5">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="text-center">
          <div className="flex items-center gap-1.5 justify-center">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <p className="text-xs text-green-400 font-medium">Em andamento</p>
          </div>
          <p className="font-bold text-sm">{box.name}</p>
        </div>
        <div className="flex items-center gap-1 text-xs text-white/30">
          <Wifi className="w-4 h-4 text-green-400" />
        </div>
      </div>

      {/* Warning banner */}
      <AnimatePresence>
        {warningClose && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mx-4 mb-2 flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/30 rounded-xl px-4 py-2.5"
          >
            <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0" />
            <p className="text-xs text-yellow-300 font-medium">Sua sessão termina em breve! Prepare-se para encerrar.</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Timer central */}
      <div className="text-center py-6 px-4">
        <p className="text-xs text-white/30 uppercase tracking-widest mb-3">Tempo restante</p>
        <motion.p
          key={Math.floor(remaining / 60)}
          className={`text-6xl font-bold font-mono tracking-widest ${warningClose ? "text-yellow-400" : "text-[#F5A623]"}`}
        >
          {formatCountdown(remaining)}
        </motion.p>
        <p className="text-white/20 text-xs mt-2">{booking.start_time} — {booking.end_time}</p>

        {/* Progress bar */}
        <div className="mt-4 h-1.5 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${warningClose ? "bg-yellow-400" : "bg-[#F5A623]"}`}
            style={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-white/20 mt-1">
          <span>{booking.start_time}</span>
          <span>{booking.end_time}</span>
        </div>
      </div>

      {/* Main actions */}
      <div className="px-4 grid grid-cols-3 gap-3 mb-5">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleOpenDoor}
          disabled={doorOpening}
          className={`flex flex-col items-center gap-2 py-4 rounded-2xl border transition-all ${
            doorOpen
              ? "bg-green-500/10 border-green-500/30"
              : doorOpening
              ? "bg-white/5 border-white/10 opacity-60"
              : "bg-[#F5A623]/10 border-[#F5A623]/30 hover:bg-[#F5A623]/15"
          }`}
        >
          {doorOpening ? (
            <div className="w-5 h-5 border-2 border-[#F5A623] border-t-transparent rounded-full animate-spin" />
          ) : doorOpen ? (
            <CheckCircle2 className="w-5 h-5 text-green-400" />
          ) : (
            <DoorOpen className="w-5 h-5 text-[#F5A623]" />
          )}
          <span className={`text-xs font-medium ${doorOpen ? "text-green-400" : "text-[#F5A623]"}`}>
            {doorOpening ? "Abrindo..." : doorOpen ? "Aberta!" : "Abrir Porta"}
          </span>
        </motion.button>

        <Link
          to={createPageUrl("Support")}
          className="flex flex-col items-center gap-2 py-4 rounded-2xl border border-white/5 bg-white/3 hover:bg-white/5 transition-all"
        >
          <Headphones className="w-5 h-5 text-white/40" />
          <span className="text-xs font-medium text-white/40">Suporte</span>
        </Link>

        <button
          onClick={handleCheckOut}
          className="flex flex-col items-center gap-2 py-4 rounded-2xl border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 transition-all"
        >
          <Power className="w-5 h-5 text-red-400" />
          <span className="text-xs font-medium text-red-400">Encerrar</span>
        </button>
      </div>

      {/* Environment Controls */}
      <div className="px-4 flex-1">
        <h3 className="text-xs font-semibold text-white/30 uppercase tracking-widest mb-3">
          Controle do Ambiente
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {controls.map((ctrl) => (
            <motion.button
              key={ctrl.field}
              whileTap={{ scale: 0.97 }}
              onClick={() => toggleDevice.mutate({ field: ctrl.field, value: !ctrl.active })}
              className={`relative rounded-2xl p-5 border transition-all text-left ${
                ctrl.active
                  ? "bg-[#F5A623]/10 border-[#F5A623]/30"
                  : "bg-[#141414] border-white/5 hover:border-white/10"
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
                ctrl.active ? "bg-[#F5A623]/20" : "bg-white/5"
              }`}>
                <ctrl.icon className={`w-5 h-5 ${ctrl.active ? "text-[#F5A623]" : "text-white/30"}`} />
              </div>
              <p className={`text-sm font-medium ${ctrl.active ? "text-white" : "text-white/40"}`}>
                {ctrl.label}
              </p>
              <p className={`text-xs mt-0.5 ${ctrl.active ? "text-[#F5A623]" : "text-white/20"}`}>
                {ctrl.active ? "Ligado" : "Desligado"}
              </p>

              {ctrl.hasTemp && ctrl.active && (
                <div
                  className="absolute top-3 right-3 flex flex-col items-center gap-0.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={(e) => { e.stopPropagation(); adjustTemp.mutate(1); }}
                    className="w-6 h-6 rounded bg-white/10 flex items-center justify-center hover:bg-white/20"
                  >
                    <ChevronUp className="w-3 h-3" />
                  </button>
                  <span className="text-sm font-bold text-[#F5A623]">{box.ac_temp}°</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); adjustTemp.mutate(-1); }}
                    className="w-6 h-6 rounded bg-white/10 flex items-center justify-center hover:bg-white/20"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </div>
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Session info footer */}
      <div className="px-4 py-4 mt-4 border-t border-white/5 flex items-center justify-between text-xs text-white/30">
        <span>Sessão total: {booking.start_time} — {booking.end_time}</span>
        <span>R$ {booking.total_price?.toFixed(2)}</span>
      </div>
    </div>
  );
}