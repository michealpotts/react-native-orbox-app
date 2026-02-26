import React from "react";

const statusConfig = {
  online: { label: "Disponível", dot: "bg-green-400", text: "text-green-400", bg: "bg-green-500/10 border-green-500/20" },
  in_use: { label: "Em uso", dot: "bg-blue-400", text: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  preparing: { label: "Preparando", dot: "bg-yellow-400 animate-pulse", text: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/20" },
  maintenance: { label: "Manutenção", dot: "bg-red-400", text: "text-red-400", bg: "bg-red-500/10 border-red-500/20" },
  offline: { label: "Offline", dot: "bg-white/20", text: "text-white/30", bg: "bg-white/5 border-white/10" },
};

export default function BoxStatusBadge({ status, size = "sm" }) {
  const config = statusConfig[status] || statusConfig.offline;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${config.bg} ${config.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}