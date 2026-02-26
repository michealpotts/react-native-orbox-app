import React from "react";
import { motion } from "framer-motion";

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-6 text-center"
    >
      <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center mb-5">
        <Icon className="w-9 h-9 text-white/15" />
      </div>
      <h3 className="text-white/60 font-semibold mb-2">{title}</h3>
      <p className="text-white/30 text-sm max-w-sm mb-6">{description}</p>
      {action}
    </motion.div>
  );
}