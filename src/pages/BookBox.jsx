import React, { useState, useEffect } from "react";
import { api } from "@/api/client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import {
  ArrowLeft, MapPin, Clock, Users, Dumbbell,
  CreditCard, QrCode, Zap, ChevronLeft, ChevronRight, Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { format, addDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function BookBox() {
  const urlParams = new URLSearchParams(window.location.search);
  const boxId = urlParams.get("boxId");

  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [duration, setDuration] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("credit_card");
  const [booking, setBooking] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    api.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: box } = useQuery({
    queryKey: ["box", boxId],
    queryFn: async () => {
      const boxes = await api.entities.Box.filter({ id: boxId });
      return boxes[0];
    },
    enabled: !!boxId,
  });

  const { data: existingBookings = [] } = useQuery({
    queryKey: ["boxBookings", boxId, selectedDate],
    queryFn: () =>
      api.entities.Booking.filter({
        box_id: boxId,
        date: selectedDate,
        status: "confirmed",
      }),
    enabled: !!boxId,
  });

  const generateTimeSlots = () => {
    if (!box) return [];
    const start = parseInt(box.operating_hours_start?.split(":")[0] || "6");
    const end = parseInt(box.operating_hours_end?.split(":")[0] || "23");
    const slots = [];
    for (let h = start; h < end; h++) {
      const time = `${h.toString().padStart(2, "0")}:00`;
      const booked = existingBookings.some((b) => {
        const bStart = parseInt(b.start_time?.split(":")[0]);
        const bEnd = parseInt(b.end_time?.split(":")[0]);
        return h >= bStart && h < bEnd;
      });
      const isPast = selectedDate === format(new Date(), "yyyy-MM-dd") && h <= new Date().getHours();
      slots.push({ time, hour: h, booked, isPast });
    }
    return slots;
  };

  const slots = generateTimeSlots();
  const totalPrice = (box?.price_per_hour || 0) * duration;

  const endTime = selectedSlot
    ? `${(parseInt(selectedSlot.split(":")[0]) + duration).toString().padStart(2, "0")}:00`
    : null;

  const handleBook = async () => {
    if (!selectedSlot || !user) return;
    setBooking(true);
    const accessCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    await api.entities.Booking.create({
      box_id: boxId,
      box_name: box.name,
      user_email: user.email,
      user_name: user.full_name,
      date: selectedDate,
      start_time: selectedSlot,
      end_time: endTime,
      total_price: totalPrice,
      payment_method: paymentMethod,
      access_code: accessCode,
      status: "confirmed",
    });
    toast.success("Reserva confirmada!");
    setBooking(false);
    // Small delay then get the newly created booking
    await new Promise((r) => setTimeout(r, 800));
    const allBookings = await api.entities.Booking.filter({ user_email: user.email, date: selectedDate });
    const newBooking = allBookings.find((b) => b.start_time === selectedSlot && b.box_id === boxId);
    window.location.href = createPageUrl("BookingConfirmed") + (newBooking ? `?bookingId=${newBooking.id}` : "");
  };

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(new Date(), i);
    return { date: format(d, "yyyy-MM-dd"), label: format(d, "EEE", { locale: ptBR }), day: format(d, "dd") };
  });

  if (!box) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-[#F5A623] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header Image */}
      <div className="relative h-56 bg-[#141414]">
        {box.image_url ? (
          <img src={box.image_url} alt={box.name} className="w-full h-full object-cover opacity-60" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Dumbbell className="w-16 h-16 text-white/10" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
        <Link
          to={createPageUrl("ExploreMap")}
          className="absolute top-4 left-4 w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
      </div>

      <div className="px-4 -mt-10 relative z-10 pb-8 max-w-2xl mx-auto space-y-6">
        {/* Box Info */}
        <div>
          <h1 className="text-2xl font-bold">{box.name}</h1>
          <p className="text-white/40 text-sm flex items-center gap-1 mt-1">
            <MapPin className="w-3.5 h-3.5" />
            {box.address}
          </p>
          <div className="flex items-center gap-4 mt-3 text-sm">
            <span className="flex items-center gap-1 text-white/50">
              <Clock className="w-4 h-4" />
              {box.operating_hours_start} - {box.operating_hours_end}
            </span>
            <span className="flex items-center gap-1 text-white/50">
              <Users className="w-4 h-4" />
              {box.capacity} pessoa(s)
            </span>
            <span className="text-[#F5A623] font-bold">
              R$ {box.price_per_hour?.toFixed(2)}/h
            </span>
          </div>
        </div>

        {/* Amenities */}
        {box.amenities?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {box.amenities.map((a, i) => (
              <span key={i} className="px-3 py-1 rounded-full bg-white/5 text-xs text-white/50 border border-white/5">
                {a}
              </span>
            ))}
          </div>
        )}

        {/* Date Selection */}
        <div>
          <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">Selecione a data</h3>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {dates.map((d) => (
              <button
                key={d.date}
                onClick={() => { setSelectedDate(d.date); setSelectedSlot(null); }}
                className={`flex-shrink-0 w-16 py-3 rounded-xl text-center transition-all ${
                  selectedDate === d.date
                    ? "bg-[#F5A623] text-black"
                    : "bg-[#141414] border border-white/5 text-white/60 hover:border-white/10"
                }`}
              >
                <p className="text-xs font-medium uppercase">{d.label}</p>
                <p className="text-lg font-bold">{d.day}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Time Slots */}
        <div>
          <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">Horários disponíveis</h3>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {slots.map((slot) => (
              <button
                key={slot.time}
                disabled={slot.booked || slot.isPast}
                onClick={() => setSelectedSlot(slot.time)}
                className={`py-2.5 rounded-xl text-sm font-medium transition-all ${
                  selectedSlot === slot.time
                    ? "bg-[#F5A623] text-black"
                    : slot.booked || slot.isPast
                    ? "bg-white/5 text-white/15 cursor-not-allowed"
                    : "bg-[#141414] border border-white/5 text-white/60 hover:border-[#F5A623]/30"
                }`}
              >
                {slot.time}
              </button>
            ))}
          </div>
        </div>

        {/* Duration */}
        <div>
          <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">Duração</h3>
          <div className="flex gap-2">
            {[1, 2, 3].map((d) => (
              <button
                key={d}
                onClick={() => setDuration(d)}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
                  duration === d
                    ? "bg-[#F5A623]/15 border border-[#F5A623]/30 text-[#F5A623]"
                    : "bg-[#141414] border border-white/5 text-white/50"
                }`}
              >
                {d}h
              </button>
            ))}
          </div>
        </div>

        {/* Payment Method */}
        <div>
          <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">Pagamento</h3>
          <div className="space-y-2">
            {[
              { key: "credit_card", label: "Cartão de Crédito", icon: CreditCard },
              { key: "pix", label: "PIX", icon: QrCode },
              { key: "credits", label: "Créditos OrBox", icon: Zap },
            ].map((m) => (
              <button
                key={m.key}
                onClick={() => setPaymentMethod(m.key)}
                className={`w-full flex items-center gap-3 p-4 rounded-xl border transition-all ${
                  paymentMethod === m.key
                    ? "border-[#F5A623]/30 bg-[#F5A623]/5"
                    : "border-white/5 bg-[#141414] hover:border-white/10"
                }`}
              >
                <m.icon className={`w-5 h-5 ${paymentMethod === m.key ? "text-[#F5A623]" : "text-white/40"}`} />
                <span className={`text-sm font-medium ${paymentMethod === m.key ? "text-white" : "text-white/60"}`}>
                  {m.label}
                </span>
                {paymentMethod === m.key && <Check className="w-4 h-4 text-[#F5A623] ml-auto" />}
              </button>
            ))}
          </div>
        </div>

        {/* Summary & Book */}
        <div className="bg-[#141414] border border-white/5 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-white/50">Data</span>
            <span className="font-medium">
              {format(new Date(selectedDate), "dd/MM/yyyy")}
            </span>
          </div>
          {selectedSlot && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-white/50">Horário</span>
              <span className="font-medium">{selectedSlot} — {endTime}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-sm">
            <span className="text-white/50">Duração</span>
            <span className="font-medium">{duration}h</span>
          </div>
          <hr className="border-white/5" />
          <div className="flex items-center justify-between">
            <span className="text-white/50 font-medium">Total</span>
            <span className="text-[#F5A623] font-bold text-xl">R$ {totalPrice.toFixed(2)}</span>
          </div>
        </div>

        <Button
          onClick={handleBook}
          disabled={!selectedSlot || booking}
          className="w-full bg-[#F5A623] text-black font-bold py-6 rounded-2xl text-base hover:bg-[#e09520] disabled:opacity-30 disabled:cursor-not-allowed"
        >
          {booking ? "Confirmando..." : "Confirmar Reserva"}
        </Button>
      </div>
    </div>
  );
}