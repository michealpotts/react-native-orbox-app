import React, { useState, useEffect } from "react";
import { api } from "@/api/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Star, DollarSign, CalendarDays, TrendingUp, Clock, Check, ChevronRight } from "lucide-react";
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

export default function PersonalDashboard() {
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    api.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: profiles = [] } = useQuery({
    queryKey: ["myPersonalProfile", user?.email],
    queryFn: () => api.entities.Personal.filter({ user_email: user.email }),
    enabled: !!user?.email,
  });

  const profile = profiles[0];

  const { data: plantoes = [] } = useQuery({
    queryKey: ["openPlantoes"],
    queryFn: () => api.entities.PlantaoShift.filter({ status: "open" }, "-date", 20),
    enabled: !!profile,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["myReviews", profile?.id],
    queryFn: () => api.entities.PersonalReview.filter({ personal_id: profile.id }, "-created_date", 10),
    enabled: !!profile?.id,
  });

  const applyPlantao = useMutation({
    mutationFn: async (plantao) => {
      const updated = [...(plantao.candidates || []), profile.id];
      await api.entities.PlantaoShift.update(plantao.id, { candidates: updated });
    },
    onSuccess: () => {
      toast.success("Candidatura enviada!");
      queryClient.invalidateQueries({ queryKey: ["openPlantoes"] });
    },
  });

  if (!user) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-[#F5A623] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!profile) {
    return (
      <div className="px-4 md:pl-64 py-12 max-w-xl mx-auto text-center space-y-4">
        <h2 className="text-xl font-bold">Você ainda não é um personal cadastrado</h2>
        <p className="text-white/40 text-sm">Cadastre-se para acessar seu dashboard</p>
        <Link to={createPageUrl("PersonalRegister")}>
          <Button className="bg-[#F5A623] text-black font-bold hover:bg-[#e09520]">Cadastrar como Personal</Button>
        </Link>
      </div>
    );
  }

  if (profile.status === "pending") {
    return (
      <div className="px-4 md:pl-64 py-12 max-w-xl mx-auto text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-yellow-500/10 flex items-center justify-center mx-auto">
          <Clock className="w-8 h-8 text-yellow-400" />
        </div>
        <h2 className="text-xl font-bold">Cadastro em análise</h2>
        <p className="text-white/50 text-sm">Seu perfil está sendo analisado pela equipe OrBox Fit. Você será notificado assim que aprovado.</p>
      </div>
    );
  }

  const level = LEVEL_LABELS[profile.level] || LEVEL_LABELS.trainee;
  const nextLevelSessions = profile.level === "trainee" ? 20 : profile.level === "certified" ? 50 : null;

  return (
    <div className="px-4 md:pl-64 py-6 space-y-6 max-w-2xl pb-12">
      {/* Header */}
      <div className="flex items-center gap-4">
        {profile.photo_url ? (
          <img src={profile.photo_url} alt={profile.full_name} className="w-14 h-14 rounded-2xl object-cover" />
        ) : (
          <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-xl font-bold">
            {profile.full_name?.[0]}
          </div>
        )}
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold">{profile.full_name}</h1>
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${level.color}`}>{level.label}</span>
          </div>
          <p className="text-white/40 text-sm">Dashboard do Personal</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Sessões", value: profile.total_sessions || 0, icon: CalendarDays, accent: false },
          { label: "Avaliação", value: profile.average_rating?.toFixed(1) || "—", icon: Star, accent: true },
          { label: "Avaliações", value: profile.total_ratings || 0, icon: TrendingUp, accent: false },
          { label: "Ganhos", value: `R$${(profile.total_earnings || 0).toFixed(0)}`, icon: DollarSign, accent: false },
        ].map((s) => (
          <div key={s.label} className={`rounded-2xl border p-4 ${s.accent ? "bg-[#F5A623]/5 border-[#F5A623]/20" : "bg-[#141414] border-white/5"}`}>
            <s.icon className={`w-4 h-4 mb-2 ${s.accent ? "text-[#F5A623]" : "text-white/30"}`} />
            <p className={`text-2xl font-bold ${s.accent ? "text-[#F5A623]" : "text-white"}`}>{s.value}</p>
            <p className="text-xs text-white/40 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Level Progress */}
      {nextLevelSessions && (
        <div className="bg-[#141414] border border-white/5 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Progresso de nível</span>
            <span className="text-xs text-white/40">{profile.total_sessions || 0}/{nextLevelSessions} sessões</span>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#F5A623] rounded-full transition-all"
              style={{ width: `${Math.min(100, ((profile.total_sessions || 0) / nextLevelSessions) * 100)}%` }}
            />
          </div>
          <p className="text-xs text-white/30 mt-1.5">
            Próximo nível: {profile.level === "trainee" ? "Certificado" : "Premium"}
          </p>
        </div>
      )}

      {/* Plantões Disponíveis */}
      <div>
        <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">Plantões disponíveis</h2>
        {plantoes.length === 0 ? (
          <p className="text-center text-white/30 text-sm py-6">Nenhum plantão disponível no momento</p>
        ) : (
          <div className="space-y-3">
            {plantoes.map((p) => {
              const applied = p.candidates?.includes(profile.id);
              return (
                <div key={p.id} className="bg-[#141414] border border-white/5 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm">{p.box_name}</p>
                    <p className="text-xs text-white/40 mt-0.5">
                      {format(parse(p.date, "yyyy-MM-dd", new Date()), "dd/MM", { locale: ptBR })} · {p.start_time} — {p.end_time}
                    </p>
                    <p className="text-xs text-white/30 mt-0.5">{p.slots} vaga(s)</p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => !applied && applyPlantao.mutate(p)}
                    disabled={applied}
                    className={applied ? "bg-white/5 text-white/30 cursor-default" : "bg-[#F5A623] text-black hover:bg-[#e09520]"}
                  >
                    {applied ? <><Check className="w-3 h-3 mr-1" /> Candidatado</> : "Candidatar"}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Reviews */}
      <div>
        <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">Avaliações recentes</h2>
        {reviews.length === 0 ? (
          <p className="text-center text-white/30 text-sm py-6">Nenhuma avaliação ainda</p>
        ) : (
          <div className="space-y-3">
            {reviews.slice(0, 5).map((r) => (
              <div key={r.id} className="bg-[#141414] border border-white/5 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{r.user_name || "Usuário"}</span>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={`w-3 h-3 ${n <= r.rating ? "text-[#F5A623] fill-[#F5A623]" : "text-white/15"}`} />
                    ))}
                  </div>
                </div>
                {r.comment && <p className="text-xs text-white/50 mt-1">{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}