import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { motion } from "framer-motion";
import { MapPin, Dumbbell, Clock } from "lucide-react";
import BoxStatusBadge from "./BoxStatusBadge";

export default function BoxCard({ box, index = 0 }) {

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link
        to={createPageUrl("BookBox") + `?boxId=${box.id}`}
        className="block group"
      >
        <div className="rounded-2xl border border-white/5 bg-[#141414] overflow-hidden hover:border-white/10 transition-all hover:shadow-lg hover:shadow-black/20">
          <div className="relative h-40 bg-[#1a1a1a] overflow-hidden">
            {box.image_url ? (
              <img
                src={box.image_url}
                alt={box.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Dumbbell className="w-12 h-12 text-white/10" />
              </div>
            )}
            <div className="absolute top-3 left-3">
              <BoxStatusBadge status={box.status} />
            </div>
          </div>

          <div className="p-4">
            <h3 className="font-bold text-sm mb-1 group-hover:text-[#F5A623] transition-colors">
              {box.name}
            </h3>
            <p className="text-xs text-white/40 flex items-center gap-1 mb-3">
              <MapPin className="w-3 h-3" />
              {box.address}
            </p>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 text-xs text-white/30">
                <Clock className="w-3 h-3" />
                {box.operating_hours_start || "06:00"} - {box.operating_hours_end || "23:00"}
              </div>
              <div className="text-right">
                <span className="text-[#F5A623] font-bold text-sm">
                  R$ {box.price_per_hour?.toFixed(2)}
                </span>
                <span className="text-white/30 text-xs">/hora</span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}