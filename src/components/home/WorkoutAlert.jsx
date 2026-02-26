import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, Dumbbell, Clock, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { parse, format } from "date-fns";
import { ptBR } from "date-fns/locale";

const ALERT_MINUTES = 20;
const STORAGE_KEY = "orbox_alerted_bookings";

export default function WorkoutAlert({ bookings = [] }) {
  const [alert, setAlert] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const intervalRef = useRef(null);

  const getAlertedIds = () => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } 
    catch { return []; }
  };

  const markAlerted = (id) => {
    const ids = getAlertedIds();
    if (!ids.includes(id)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids, id]));
    }
  };

  const requestNotificationPermission = async () => {
    if ("Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission();
    }
  };

  const sendPushNotification = (booking) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("🏋️ Treino em 20 minutos!", {
        body: `Seu treino no ${booking.box_name} começa às ${booking.start_time}. Prepare-se!`,
        icon: "/favicon.ico",
        badge: "/favicon.ico",
      });
    }
  };

  const checkUpcoming = () => {
    const now = new Date();
    const today = format(now, "yyyy-MM-dd");
    const alertedIds = getAlertedIds();

    const match = bookings.find((b) => {
      if (b.status !== "confirmed") return false;
      if (b.date !== today) return false;
      if (alertedIds.includes(b.id)) return false;

      const startDt = parse(`${b.date} ${b.start_time}`, "yyyy-MM-dd HH:mm", new Date());
      const diffMs = startDt - now;
      const diffMin = diffMs / 60000;

      return diffMin > 0 && diffMin <= ALERT_MINUTES;
    });

    if (match) {
      markAlerted(match.id);
      setDismissed(false);
      setAlert(match);
      sendPushNotification(match);
    }
  };

  useEffect(() => {
    requestNotificationPermission();
    checkUpcoming();
    intervalRef.current = setInterval(checkUpcoming, 60000);
    return () => clearInterval(intervalRef.current);
  }, [bookings]);

  return (
    <AnimatePresence>
      {alert && !dismissed && (
        <motion.div
          initial={{ opacity: 0, y: -60, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -40, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="fixed top-16 left-0 right-0 z-[999] mx-3"
        >
          <div className="relative rounded-2xl border border-[#BFFF00]/30 bg-[#0f1a00]/95 backdrop-blur-xl shadow-2xl shadow-black/60 overflow-hidden">
            {/* glow bar */}
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#BFFF00] to-transparent" />

            <div className="flex items-start gap-3 p-4">
              {/* icon */}
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-[#BFFF00]/15 flex items-center justify-center mt-0.5">
                <Dumbbell className="w-5 h-5 text-[#BFFF00]" />
              </div>

              {/* content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-semibold text-[#BFFF00] uppercase tracking-wider">
                    Treino em {ALERT_MINUTES} minutos!
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] text-white/40">
                    <Clock className="w-3 h-3" />
                    {alert.start_time}
                  </span>
                </div>
                <p className="text-sm font-semibold text-white truncate">{alert.box_name}</p>
                <p className="text-xs text-white/50 mt-0.5">
                  {format(parse(alert.date, "yyyy-MM-dd", new Date()), "EEEE, d 'de' MMMM", { locale: ptBR })}
                </p>

                <Link
                  to={createPageUrl("MyBookings")}
                  onClick={() => setDismissed(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#BFFF00] mt-2 hover:underline"
                >
                  Ver detalhes <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {/* dismiss */}
              <button
                onClick={() => setDismissed(true)}
                className="flex-shrink-0 p-1 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}