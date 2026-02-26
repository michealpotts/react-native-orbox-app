import React, { useState } from "react";
import { api } from "@/api/client";
import { useQuery } from "@tanstack/react-query";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { MapPin, List, Map as MapIcon, Dumbbell, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import BoxCard from "../components/shared/BoxCard";
import { motion, AnimatePresence } from "framer-motion";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix leaflet marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

export default function ExploreMap() {
  const [view, setView] = useState("map");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: boxes = [], isLoading } = useQuery({
    queryKey: ["allBoxes"],
    queryFn: () => api.entities.Box.list("-created_date", 100),
  });

  const filtered = boxes.filter(
    (b) =>
      b.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.address?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const center = boxes.length > 0 && boxes[0].latitude
    ? [boxes[0].latitude, boxes[0].longitude]
    : [-23.5505, -46.6333]; // São Paulo default

  return (
    <div className="px-4 md:pl-64 py-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Encontrar Box</h1>
        <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1">
          <button
            onClick={() => setView("map")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              view === "map" ? "bg-[#F5A623] text-black" : "text-white/50 hover:text-white"
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            Mapa
          </button>
          <button
            onClick={() => setView("list")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              view === "list" ? "bg-[#F5A623] text-black" : "text-white/50 hover:text-white"
            }`}
          >
            <List className="w-3.5 h-3.5" />
            Lista
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <input
          type="text"
          placeholder="Buscar por nome ou endereço..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[#141414] border border-white/5 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#F5A623]/30"
        />
      </div>

      <AnimatePresence mode="wait">
        {view === "map" ? (
          <motion.div
            key="map"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl overflow-hidden border border-white/5"
            style={{ height: "calc(100vh - 240px)", minHeight: 400 }}
          >
            <MapContainer
              center={center}
              zoom={13}
              style={{ height: "100%", width: "100%" }}
              zoomControl={false}
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
              />
              {filtered
                .filter((b) => b.latitude && b.longitude)
                .map((box) => (
                  <Marker key={box.id} position={[box.latitude, box.longitude]}>
                    <Popup>
                      <div className="text-black">
                        <h3 className="font-bold text-sm">{box.name}</h3>
                        <p className="text-xs text-gray-600">{box.address}</p>
                        <p className="text-sm font-bold text-green-600 mt-1">
                          R$ {box.price_per_hour?.toFixed(2)}/h
                        </p>
                        <a
                          href={createPageUrl("BookBox") + `?boxId=${box.id}`}
                          className="text-xs text-blue-600 font-medium mt-1 inline-block"
                        >
                          Reservar →
                        </a>
                      </div>
                    </Popup>
                  </Marker>
                ))}
            </MapContainer>
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {filtered.map((box, i) => (
              <BoxCard key={box.id} box={box} index={i} />
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full text-center py-16 text-white/30 text-sm">
                Nenhum box encontrado
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}