import React, { useState } from "react";
import { api } from "@/api/client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Search, Star, ChevronRight, UserCheck, Dumbbell, Shield } from "lucide-react";
import { motion } from "framer-motion";

const LEVEL_LABELS = {
  trainee: { label: "Trainee", color: "text-white/50", bg: "bg-white/5" },
  certified: { label: "Certificado", color: "text-blue-400", bg: "bg-blue-500/10" },
  premium: { label: "Premium", color: "text-[#F5A623]", bg: "bg-[#F5A623]/10" },
};

const SPECIALTY_COLORS = [
  "bg-purple-500/10 text-purple-400",
  "bg-green-500/10 text-green-400",
  "bg-pink-500/10 text-pink-400",
  "bg-cyan-500/10 text-cyan-400",
];

export default function Personais() {
  const [search, setSearch] = useState("");
  const [filterLevel, setFilterLevel] = useState("all");

  const { data: personais = [], isLoading } = useQuery({
    queryKey: ["activePersonais"],
    queryFn: () => api.entities.Personal.filter({ status: "active" }, "-average_rating", 50),
  });

  const filtered = personais.filter((p) => {
    const matchSearch =
      p.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      p.specialties?.some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchLevel = filterLevel === "all" || p.level === filterLevel;
    return matchSearch && matchLevel;
  });

  return (
    <div className="px-4 md:pl-64 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Personais</h1>
          <p className="text-white/40 text-sm mt-0.5">Treinos assistidos por profissionais certificados</p>
        </div>
        <Link
          to={createPageUrl("PersonalRegister")}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F5A623]/10 border border-[#F5A623]/20 text-[#F5A623] text-sm font-medium hover:bg-[#F5A623]/20 transition-all"
        >
          <UserCheck className="w-4 h-4" />
          Quero ser Personal
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <input
          type="text"
          placeholder="Buscar por nome ou especialidade..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[#141414] border border-white/5 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#F5A623]/30"
        />
      </div>

      {/* Level Filter */}
      <div className="flex gap-2">
        {[
          { key: "all", label: "Todos" },
          { key: "trainee", label: "Trainee" },
          { key: "certified", label: "Certificado" },
          { key: "premium", label: "Premium" },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilterLevel(f.key)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              filterLevel === f.key
                ? "bg-[#F5A623] text-black"
                : "bg-[#141414] border border-white/5 text-white/50 hover:border-white/10"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-[#F5A623] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30 text-sm">
          <Dumbbell className="w-10 h-10 mx-auto mb-3 opacity-20" />
          Nenhum personal encontrado
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p, i) => {
            const level = LEVEL_LABELS[p.level] || LEVEL_LABELS.trainee;
            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={createPageUrl("PersonalProfile") + `?personalId=${p.id}`}>
                  <div className="bg-[#141414] border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-all group">
                    <div className="flex items-start gap-3">
                      {p.photo_url ? (
                        <img src={p.photo_url} alt={p.full_name} className="w-14 h-14 rounded-xl object-cover" />
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-white/5 flex items-center justify-center text-2xl">
                          {p.full_name?.[0] || "P"}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-white text-sm">{p.full_name}</h3>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${level.bg} ${level.color}`}>
                            {level.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="w-3 h-3 text-[#F5A623] fill-[#F5A623]" />
                          <span className="text-xs text-white/60">
                            {p.average_rating?.toFixed(1) || "—"} ({p.total_ratings || 0})
                          </span>
                        </div>
                        <p className="text-xs text-[#F5A623] font-bold mt-1">
                          R$ {p.price_per_session?.toFixed(2)}/sessão
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/50 transition-colors mt-1" />
                    </div>

                    {p.specialties?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {p.specialties.slice(0, 3).map((s, idx) => (
                          <span key={idx} className={`text-[10px] px-2 py-0.5 rounded-full ${SPECIALTY_COLORS[idx % SPECIALTY_COLORS.length]}`}>
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}