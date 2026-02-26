import React from "react";
import { motion } from "framer-motion";

export default function QuickStatCard({ icon: Icon, label, value, accent = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative overflow-hidden rounded-2xl border p-5 transition-all ${
        accent
          ? "bg-[#F5A623]/5 border-[#F5A623]/20"
          : "bg-[#141414] border-white/5 hover:border-white/10"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
          accent ? "bg-[#F5A623]/15" : "bg-white/5"
        }`}>
          <Icon className={`w-5 h-5 ${accent ? "text-[#F5A623]" : "text-white/50"}`} />
        </div>
        <div>
          <p className="text-xs text-white/40 uppercase tracking-wider">{label}</p>
          <p className={`text-xl font-bold ${accent ? "text-[#F5A623]" : "text-white"}`}>{value}</p>
        </div>
      </div>
    </motion.div>
  );
}