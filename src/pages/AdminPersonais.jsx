import React, { useState } from "react";
import { api } from "@/api/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Check, X, Star, Users, Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { format, parse } from "date-fns";
import { ptBR } from "date-fns/locale";

const STATUS_CONFIG = {
  pending: { label: "Em análise", color: "text-yellow-400 bg-yellow-500/10" },
  active: { label: "Ativo", color: "text-green-400 bg-green-500/10" },
  suspended: { label: "Suspenso", color: "text-red-400 bg-red-500/10" },
};

const LEVEL_CONFIG = {
  trainee: { label: "Trainee", color: "text-white/50 bg-white/5" },
  certified: { label: "Certificado", color: "text-blue-400 bg-blue-500/10" },
  premium: { label: "Premium", color: "text-[#F5A623] bg-[#F5A623]/10" },
};

export default function AdminPersonais() {
  const [tab, setTab] = useState("pending");
  const [expanded, setExpanded] = useState(null);
  const [showPlantaoForm, setShowPlantaoForm] = useState(false);
  const [plantaoForm, setPlantaoForm] = useState({ box_id: "", box_name: "", date: "", start_time: "", end_time: "", slots: 1 });
  const queryClient = useQueryClient();

  const { data: personais = [] } = useQuery({
    queryKey: ["allPersonais"],
    queryFn: () => api.entities.Personal.list("-created_date", 100),
  });

  const { data: boxes = [] } = useQuery({
    queryKey: ["allBoxes"],
    queryFn: () => api.entities.Box.list("-created_date", 50),
  });

  const { data: plantoes = [] } = useQuery({
    queryKey: ["allPlantoes"],
    queryFn: () => api.entities.PlantaoShift.list("-date", 30),
  });

  const updatePersonal = useMutation({
    mutationFn: ({ id, data }) => api.entities.Personal.update(id, data),
    onSuccess: () => {
      toast.success("Atualizado!");
      queryClient.invalidateQueries({ queryKey: ["allPersonais"] });
    },
  });

  const createPlantao = useMutation({
    mutationFn: () => api.entities.PlantaoShift.create({ ...plantaoForm, slots: parseInt(plantaoForm.slots) || 1, status: "open", candidates: [] }),
    onSuccess: () => {
      toast.success("Plantão criado!");
      setShowPlantaoForm(false);
      setPlantaoForm({ box_id: "", box_name: "", date: "", start_time: "", end_time: "", slots: 1 });
      queryClient.invalidateQueries({ queryKey: ["allPlantoes"] });
    },
  });

  const deletePlantao = useMutation({
    mutationFn: (id) => api.entities.PlantaoShift.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["allPlantoes"] }),
  });

  const confirmPlantaoCandidate = useMutation({
    mutationFn: async ({ plantao, personalId }) => {
      const personal = personais.find((p) => p.id === personalId);
      await api.entities.PlantaoShift.update(plantao.id, {
        status: "confirmed",
        confirmed_personal_id: personalId,
        confirmed_personal_name: personal?.full_name,
      });
    },
    onSuccess: () => {
      toast.success("Personal confirmado no plantão!");
      queryClient.invalidateQueries({ queryKey: ["allPlantoes"] });
    },
  });

  const filtered = personais.filter((p) => p.status === tab);

  return (
    <div className="px-4 md:pl-64 py-6 space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold">Gestão de Personais</h1>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {[
          { key: "pending", label: "Em análise" },
          { key: "active", label: "Ativos" },
          { key: "suspended", label: "Suspensos" },
          { key: "plantoes", label: "Plantões" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              tab === t.key ? "bg-[#F5A623] text-black" : "bg-[#141414] border border-white/5 text-white/50"
            }`}
          >
            {t.label}
            {t.key !== "plantoes" && <span className="ml-2 text-xs opacity-60">{personais.filter((p) => p.status === t.key).length}</span>}
          </button>
        ))}
      </div>

      {/* Personais List */}
      {tab !== "plantoes" && (
        <div className="space-y-3">
          {filtered.length === 0 && (
            <p className="text-center text-white/30 text-sm py-8">Nenhum personal nesta categoria</p>
          )}
          {filtered.map((p) => {
            const statusCfg = STATUS_CONFIG[p.status];
            const levelCfg = LEVEL_CONFIG[p.level] || LEVEL_CONFIG.trainee;
            const isExpanded = expanded === p.id;
            return (
              <div key={p.id} className="bg-[#141414] border border-white/5 rounded-2xl overflow-hidden">
                <button
                  className="w-full flex items-center gap-3 p-4 text-left"
                  onClick={() => setExpanded(isExpanded ? null : p.id)}
                >
                  {p.photo_url ? (
                    <img src={p.photo_url} alt={p.full_name} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center font-bold flex-shrink-0">
                      {p.full_name?.[0]}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm">{p.full_name}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${levelCfg.color}`}>{levelCfg.label}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusCfg.color}`}>{statusCfg.label}</span>
                    </div>
                    <p className="text-xs text-white/40 mt-0.5">{p.cref} · R$ {p.price_per_session?.toFixed(2)}/sessão</p>
                  </div>
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-white/30 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-white/30 flex-shrink-0" />}
                </button>

                {isExpanded && (
                  <div className="px-4 pb-4 space-y-3 border-t border-white/5 pt-3">
                    {p.bio && <p className="text-sm text-white/60">{p.bio}</p>}
                    {p.specialties?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {p.specialties.map((s, i) => (
                          <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-white/50">{s}</span>
                        ))}
                      </div>
                    )}
                    {p.document_url && (
                      <a href={p.document_url} target="_blank" rel="noopener noreferrer" className="text-xs text-[#F5A623] hover:underline">
                        Ver comprovante CREF →
                      </a>
                    )}
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Status Actions */}
                      {p.status === "pending" && (
                        <Button size="sm" onClick={() => updatePersonal.mutate({ id: p.id, data: { status: "active" } })} className="bg-green-500/20 text-green-400 hover:bg-green-500/30">
                          <Check className="w-3.5 h-3.5 mr-1" /> Aprovar
                        </Button>
                      )}
                      {p.status === "active" && (
                        <Button size="sm" onClick={() => updatePersonal.mutate({ id: p.id, data: { status: "suspended" } })} className="bg-red-500/10 text-red-400 hover:bg-red-500/20">
                          <X className="w-3.5 h-3.5 mr-1" /> Suspender
                        </Button>
                      )}
                      {p.status === "suspended" && (
                        <Button size="sm" onClick={() => updatePersonal.mutate({ id: p.id, data: { status: "active" } })} className="bg-green-500/20 text-green-400 hover:bg-green-500/30">
                          <Check className="w-3.5 h-3.5 mr-1" /> Reativar
                        </Button>
                      )}
                      {/* Level */}
                      <select
                        value={p.level}
                        onChange={(e) => updatePersonal.mutate({ id: p.id, data: { level: e.target.value } })}
                        className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                      >
                        <option value="trainee">Trainee</option>
                        <option value="certified">Certificado</option>
                        <option value="premium">Premium</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Plantões Tab */}
      {tab === "plantoes" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setShowPlantaoForm(!showPlantaoForm)} className="bg-[#F5A623] text-black font-bold hover:bg-[#e09520]">
              <Plus className="w-4 h-4 mr-2" /> Novo Plantão
            </Button>
          </div>

          {showPlantaoForm && (
            <div className="bg-[#141414] border border-white/5 rounded-2xl p-4 space-y-3">
              <h3 className="font-semibold text-sm">Criar Plantão</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Unidade</label>
                  <select
                    value={plantaoForm.box_id}
                    onChange={(e) => {
                      const box = boxes.find((b) => b.id === e.target.value);
                      setPlantaoForm((f) => ({ ...f, box_id: e.target.value, box_name: box?.name || "" }));
                    }}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none"
                  >
                    <option value="">Selecionar...</option>
                    {boxes.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Data</label>
                  <input type="date" value={plantaoForm.date} onChange={(e) => setPlantaoForm((f) => ({ ...f, date: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Início</label>
                  <input type="time" value={plantaoForm.start_time} onChange={(e) => setPlantaoForm((f) => ({ ...f, start_time: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Fim</label>
                  <input type="time" value={plantaoForm.end_time} onChange={(e) => setPlantaoForm((f) => ({ ...f, end_time: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Vagas</label>
                  <input type="number" min={1} value={plantaoForm.slots} onChange={(e) => setPlantaoForm((f) => ({ ...f, slots: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none" />
                </div>
              </div>
              <Button onClick={() => createPlantao.mutate()} disabled={!plantaoForm.box_id || !plantaoForm.date || createPlantao.isPending}
                className="bg-[#F5A623] text-black font-bold hover:bg-[#e09520]">
                {createPlantao.isPending ? "Criando..." : "Criar Plantão"}
              </Button>
            </div>
          )}

          <div className="space-y-3">
            {plantoes.length === 0 && <p className="text-center text-white/30 text-sm py-8">Nenhum plantão criado</p>}
            {plantoes.map((p) => (
              <div key={p.id} className="bg-[#141414] border border-white/5 rounded-2xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-sm">{p.box_name}</p>
                    <p className="text-xs text-white/40 mt-0.5">
                      {p.date ? format(parse(p.date, "yyyy-MM-dd", new Date()), "dd/MM/yyyy", { locale: ptBR }) : "—"} · {p.start_time} — {p.end_time}
                    </p>
                    <p className="text-xs text-white/30 mt-0.5">{p.slots} vaga(s) · {p.candidates?.length || 0} candidato(s)</p>
                    {p.confirmed_personal_name && (
                      <p className="text-xs text-green-400 mt-1">✓ {p.confirmed_personal_name}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      p.status === "open" ? "bg-blue-500/10 text-blue-400" :
                      p.status === "confirmed" ? "bg-green-500/10 text-green-400" :
                      "bg-white/5 text-white/40"
                    }`}>{p.status === "open" ? "Aberto" : p.status === "confirmed" ? "Confirmado" : "Encerrado"}</span>
                    <button onClick={() => deletePlantao.mutate(p.id)} className="text-white/20 hover:text-red-400 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {/* Candidates */}
                {p.candidates?.length > 0 && p.status === "open" && (
                  <div className="mt-3 pt-3 border-t border-white/5">
                    <p className="text-xs text-white/40 mb-2">Candidatos:</p>
                    <div className="space-y-2">
                      {p.candidates.map((candidateId) => {
                        const personal = personais.find((per) => per.id === candidateId);
                        return (
                          <div key={candidateId} className="flex items-center justify-between">
                            <span className="text-sm">{personal?.full_name || candidateId}</span>
                            <Button size="sm" onClick={() => confirmPlantaoCandidate.mutate({ plantao: p, personalId: candidateId })}
                              className="bg-green-500/20 text-green-400 hover:bg-green-500/30 h-7 text-xs">
                              Confirmar
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}