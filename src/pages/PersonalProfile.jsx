import React, { useState } from "react";
import { api } from "@/api/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowLeft, Star, Dumbbell, Shield, CalendarDays, Clock, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { format, parse } from "date-fns";
import { ptBR } from "date-fns/locale";

const LEVEL_LABELS = {
  trainee: { label: "Trainee", color: "text-white/50 bg-white/5" },
  certified: { label: "Certificado", color: "text-blue-400 bg-blue-500/10" },
  premium: { label: "Premium", color: "text-[#F5A623] bg-[#F5A623]/10" },
};

export default function PersonalProfile() {
  const urlParams = new URLSearchParams(window.location.search);
  const personalId = urlParams.get("personalId");
  const [showReview, setShowReview] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [user, setUser] = React.useState(null);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    api.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: personal } = useQuery({
    queryKey: ["personal", personalId],
    queryFn: async () => {
      const list = await api.entities.Personal.filter({ id: personalId });
      return list[0];
    },
    enabled: !!personalId,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["reviews", personalId],
    queryFn: () => api.entities.PersonalReview.filter({ personal_id: personalId }, "-created_date", 20),
    enabled: !!personalId,
  });

  const submitReview = useMutation({
    mutationFn: async () => {
      await api.entities.PersonalReview.create({
        personal_id: personalId,
        personal_name: personal.full_name,
        booking_id: "manual",
        user_email: user?.email,
        user_name: user?.full_name,
        rating,
        comment,
      });
      // Update personal average
      const newTotal = (personal.total_ratings || 0) + 1;
      const newAvg = ((personal.average_rating || 0) * (personal.total_ratings || 0) + rating) / newTotal;
      await api.entities.Personal.update(personalId, { total_ratings: newTotal, average_rating: newAvg });
    },
    onSuccess: () => {
      toast.success("Avaliação enviada!");
      setShowReview(false);
      setComment("");
      setRating(5);
      queryClient.invalidateQueries({ queryKey: ["reviews", personalId] });
    },
  });

  if (!personal) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-[#F5A623] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const level = LEVEL_LABELS[personal.level] || LEVEL_LABELS.trainee;

  return (
    <div className="min-h-screen pb-10">
      {/* Header */}
      <div className="relative h-48 bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a]">
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]" />
        <Link
          to={createPageUrl("Personais")}
          className="absolute top-4 left-4 w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center z-10"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
      </div>

      <div className="px-4 max-w-2xl mx-auto -mt-16 relative z-10 space-y-6">
        {/* Profile Header */}
        <div className="flex items-end gap-4">
          {personal.photo_url ? (
            <img src={personal.photo_url} alt={personal.full_name} className="w-24 h-24 rounded-2xl object-cover border-4 border-[#0a0a0a]" />
          ) : (
            <div className="w-24 h-24 rounded-2xl bg-[#1a1a1a] border-4 border-[#0a0a0a] flex items-center justify-center text-4xl font-bold">
              {personal.full_name?.[0]}
            </div>
          )}
          <div className="flex-1 pb-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold">{personal.full_name}</h1>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${level.color}`}>
                {level.label}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-1 text-sm text-white/40">
              <span className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-[#F5A623] fill-[#F5A623]" />
                {personal.average_rating?.toFixed(1) || "—"} ({personal.total_ratings || 0} avaliações)
              </span>
            </div>
            <p className="text-[#F5A623] font-bold mt-1">R$ {personal.price_per_session?.toFixed(2)}/sessão</p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Sessões", value: personal.total_sessions || 0, icon: Dumbbell },
            { label: "CREF", value: personal.cref, icon: Shield },
            { label: "Avaliação", value: personal.average_rating?.toFixed(1) || "—", icon: Star },
          ].map((s) => (
            <div key={s.label} className="bg-[#141414] border border-white/5 rounded-xl p-3 text-center">
              <s.icon className="w-4 h-4 text-white/30 mx-auto mb-1" />
              <p className="text-lg font-bold">{s.value}</p>
              <p className="text-[10px] text-white/40 uppercase tracking-wider">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Bio */}
        {personal.bio && (
          <div className="bg-[#141414] border border-white/5 rounded-2xl p-4">
            <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">Sobre</h3>
            <p className="text-sm text-white/70 leading-relaxed">{personal.bio}</p>
          </div>
        )}

        {/* Specialties */}
        {personal.specialties?.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">Especialidades</h3>
            <div className="flex flex-wrap gap-2">
              {personal.specialties.map((s, i) => (
                <span key={i} className="px-3 py-1.5 rounded-full bg-[#F5A623]/10 border border-[#F5A623]/20 text-xs text-[#F5A623] font-medium">
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Book CTA */}
        <Link to={createPageUrl("BookBox")}>
          <Button className="w-full bg-[#F5A623] text-black font-bold py-5 rounded-2xl text-base hover:bg-[#e09520]">
            <CalendarDays className="w-5 h-5 mr-2" />
            Agendar com {personal.full_name?.split(" ")[0]}
          </Button>
        </Link>

        {/* Reviews */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider">Avaliações</h3>
            <button
              onClick={() => setShowReview(!showReview)}
              className="text-xs text-[#F5A623] font-medium hover:underline"
            >
              + Avaliar
            </button>
          </div>

          {showReview && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="bg-[#141414] border border-white/5 rounded-2xl p-4 mb-4 space-y-3"
            >
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} onClick={() => setRating(n)}>
                    <Star className={`w-6 h-6 ${n <= rating ? "text-[#F5A623] fill-[#F5A623]" : "text-white/20"}`} />
                  </button>
                ))}
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Deixe um comentário (opcional)..."
                rows={3}
                className="w-full bg-white/5 border border-white/5 rounded-xl px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none resize-none"
              />
              <Button
                onClick={() => submitReview.mutate()}
                disabled={submitReview.isPending}
                className="bg-[#F5A623] text-black font-bold w-full hover:bg-[#e09520]"
              >
                {submitReview.isPending ? "Enviando..." : "Enviar Avaliação"}
              </Button>
            </motion.div>
          )}

          <div className="space-y-3">
            {reviews.length === 0 && (
              <p className="text-center text-white/30 text-sm py-6">Nenhuma avaliação ainda</p>
            )}
            {reviews.map((r) => (
              <div key={r.id} className="bg-[#141414] border border-white/5 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold">{r.user_name || "Usuário"}</span>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={`w-3.5 h-3.5 ${n <= r.rating ? "text-[#F5A623] fill-[#F5A623]" : "text-white/15"}`} />
                    ))}
                  </div>
                </div>
                {r.comment && <p className="text-sm text-white/50">{r.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}