import React from "react";

const presets = {
  confirmed: { label: "Confirmada", bg: "bg-blue-500/15", text: "text-blue-400", dot: "bg-blue-400" },
  active: { label: "Em andamento", bg: "bg-green-500/15", text: "text-green-400", dot: "bg-green-400" },
  completed: { label: "Concluída", bg: "bg-white/10", text: "text-white/60", dot: "bg-white/40" },
  cancelled: { label: "Cancelada", bg: "bg-red-500/15", text: "text-red-400", dot: "bg-red-400" },
  online: { label: "Online", bg: "bg-green-500/15", text: "text-green-400", dot: "bg-green-400" },
  offline: { label: "Offline", bg: "bg-red-500/15", text: "text-red-400", dot: "bg-red-400" },
  maintenance: { label: "Manutenção", bg: "bg-yellow-500/15", text: "text-yellow-400", dot: "bg-yellow-400" },
  open: { label: "Aberto", bg: "bg-blue-500/15", text: "text-blue-400", dot: "bg-blue-400" },
  in_progress: { label: "Em Progresso", bg: "bg-yellow-500/15", text: "text-yellow-400", dot: "bg-yellow-400" },
  resolved: { label: "Resolvido", bg: "bg-green-500/15", text: "text-green-400", dot: "bg-green-400" },
  closed: { label: "Fechado", bg: "bg-white/10", text: "text-white/60", dot: "bg-white/40" },
};

export default function StatusBadge({ status }) {
  const config = presets[status] || { label: status, bg: "bg-white/10", text: "text-white/60", dot: "bg-white/40" };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}