import React, { useState, useEffect } from "react";
import { api } from "@/api/client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowLeft, Upload, Plus, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const SPECIALTIES_OPTIONS = [
  "Musculação", "Funcional", "HIIT", "Yoga", "Pilates",
  "Crossfit", "Corrida", "Emagrecimento", "Hipertrofia", "Reabilitação", "Idosos",
];

export default function PersonalRegister() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({
    full_name: "", cref: "", bio: "", price_per_session: "",
    specialties: [], interested_in_plantao: false,
    photo_url: "", document_url: "",
  });
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    api.auth.me().then((u) => {
      setUser(u);
      setForm((f) => ({ ...f, full_name: u.full_name || "" }));
    }).catch(() => {});
  }, []);

  const { data: existing } = useQuery({
    queryKey: ["myPersonalProfile", user?.email],
    queryFn: () => api.entities.Personal.filter({ user_email: user.email }),
    enabled: !!user?.email,
  });

  const alreadyRegistered = existing?.[0];

  const handleFile = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    if (field === "photo_url") setUploadingPhoto(true);
    else setUploadingDoc(true);
    const { file_url } = await api.integrations.Core.UploadFile({ file });
    setForm((f) => ({ ...f, [field]: file_url }));
    if (field === "photo_url") setUploadingPhoto(false);
    else setUploadingDoc(false);
  };

  const toggleSpecialty = (s) => {
    setForm((f) => ({
      ...f,
      specialties: f.specialties.includes(s)
        ? f.specialties.filter((x) => x !== s)
        : [...f.specialties, s],
    }));
  };

  const submit = useMutation({
    mutationFn: () =>
      api.entities.Personal.create({
        ...form,
        user_email: user.email,
        price_per_session: parseFloat(form.price_per_session) || 0,
        status: "pending",
        level: "trainee",
      }),
    onSuccess: () => {
      setSubmitted(true);
      toast.success("Cadastro enviado! Aguarde aprovação.");
    },
  });

  if (alreadyRegistered) {
    return (
      <div className="px-4 md:pl-64 py-12 max-w-xl mx-auto text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-[#F5A623]/10 flex items-center justify-center mx-auto">
          <Check className="w-8 h-8 text-[#F5A623]" />
        </div>
        <h2 className="text-xl font-bold">Cadastro já realizado</h2>
        <p className="text-white/50 text-sm">
          Status: <span className="font-semibold text-white capitalize">{alreadyRegistered.status === "pending" ? "Em análise" : alreadyRegistered.status === "active" ? "Ativo" : "Suspenso"}</span>
        </p>
        <Link to={createPageUrl("PersonalDashboard")}>
          <Button className="bg-[#F5A623] text-black font-bold hover:bg-[#e09520]">Meu Dashboard</Button>
        </Link>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="px-4 md:pl-64 py-12 max-w-xl mx-auto text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-green-500/10 flex items-center justify-center mx-auto">
          <Check className="w-8 h-8 text-green-400" />
        </div>
        <h2 className="text-xl font-bold">Cadastro enviado!</h2>
        <p className="text-white/50 text-sm">Seu cadastro está em análise. Você receberá uma notificação quando for aprovado.</p>
        <Link to={createPageUrl("Home")}>
          <Button className="bg-[#F5A623] text-black font-bold hover:bg-[#e09520]">Voltar ao início</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="px-4 md:pl-64 py-6 max-w-xl mx-auto space-y-6 pb-12">
      <div className="flex items-center gap-3">
        <Link to={createPageUrl("Personais")} className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center hover:bg-white/10">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold">Cadastro de Personal</h1>
          <p className="text-white/40 text-xs">Faça parte da rede OrBox Fit</p>
        </div>
      </div>

      {/* Photo */}
      <div className="flex items-center gap-4">
        {form.photo_url ? (
          <img src={form.photo_url} alt="Foto" className="w-20 h-20 rounded-2xl object-cover" />
        ) : (
          <div className="w-20 h-20 rounded-2xl bg-[#141414] border border-white/5 flex items-center justify-center text-white/20">
            <Upload className="w-6 h-6" />
          </div>
        )}
        <label className="cursor-pointer">
          <span className="text-sm text-[#F5A623] font-medium hover:underline">
            {uploadingPhoto ? "Enviando..." : "Upload de foto"}
          </span>
          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(e, "photo_url")} />
        </label>
      </div>

      {/* Fields */}
      <div className="space-y-3">
        {[
          { key: "full_name", label: "Nome completo", placeholder: "Seu nome" },
          { key: "cref", label: "CREF", placeholder: "000000-G/UF" },
          { key: "price_per_session", label: "Valor por sessão (R$)", placeholder: "Ex: 80.00", type: "number" },
        ].map((f) => (
          <div key={f.key}>
            <label className="block text-xs text-white/40 mb-1">{f.label}</label>
            <input
              type={f.type || "text"}
              value={form[f.key]}
              onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
              placeholder={f.placeholder}
              className="w-full bg-[#141414] border border-white/5 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#F5A623]/30"
            />
          </div>
        ))}

        <div>
          <label className="block text-xs text-white/40 mb-1">Bio / Apresentação</label>
          <textarea
            value={form.bio}
            onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
            placeholder="Fale sobre sua experiência e método de trabalho..."
            rows={4}
            className="w-full bg-[#141414] border border-white/5 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#F5A623]/30 resize-none"
          />
        </div>
      </div>

      {/* Specialties */}
      <div>
        <label className="block text-xs text-white/40 mb-2">Especialidades</label>
        <div className="flex flex-wrap gap-2">
          {SPECIALTIES_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => toggleSpecialty(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                form.specialties.includes(s)
                  ? "bg-[#F5A623] text-black"
                  : "bg-[#141414] border border-white/5 text-white/50 hover:border-white/10"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Plantão */}
      <div className="flex items-center justify-between p-4 bg-[#141414] border border-white/5 rounded-xl">
        <div>
          <p className="text-sm font-medium">Interesse em plantões</p>
          <p className="text-xs text-white/40 mt-0.5">Atender clientes que chegam sem personal</p>
        </div>
        <button
          onClick={() => setForm((f) => ({ ...f, interested_in_plantao: !f.interested_in_plantao }))}
          className={`w-12 h-6 rounded-full transition-all relative ${form.interested_in_plantao ? "bg-[#F5A623]" : "bg-white/10"}`}
        >
          <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all ${form.interested_in_plantao ? "left-6" : "left-0.5"}`} />
        </button>
      </div>

      {/* Document Upload */}
      <div className="p-4 bg-[#141414] border border-white/5 rounded-xl flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">Comprovante CREF</p>
          <p className="text-xs text-white/40 mt-0.5">{form.document_url ? "✓ Enviado" : "PDF ou imagem"}</p>
        </div>
        <label className="cursor-pointer">
          <span className={`text-xs font-semibold px-3 py-2 rounded-lg transition-all ${form.document_url ? "text-green-400 bg-green-500/10" : "text-[#F5A623] bg-[#F5A623]/10 hover:bg-[#F5A623]/20"}`}>
            {uploadingDoc ? "Enviando..." : form.document_url ? "Substituir" : "Upload"}
          </span>
          <input type="file" accept=".pdf,image/*" className="hidden" onChange={(e) => handleFile(e, "document_url")} />
        </label>
      </div>

      <Button
        onClick={() => submit.mutate()}
        disabled={!form.full_name || !form.cref || submit.isPending}
        className="w-full bg-[#F5A623] text-black font-bold py-5 rounded-2xl text-base hover:bg-[#e09520] disabled:opacity-30"
      >
        {submit.isPending ? "Enviando..." : "Enviar Cadastro"}
      </Button>
    </div>
  );
}