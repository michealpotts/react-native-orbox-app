import React, { useState } from "react";
import { api } from "@/api/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus, Box, Pencil, Trash2, X, MapPin, DollarSign,
  Clock, Users, Lightbulb, Thermometer, Music, Tv, Save
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import StatusBadge from "../components/shared/StatusBadge";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

const defaultBox = {
  name: "", address: "", latitude: -23.55, longitude: -46.63,
  status: "online", price_per_hour: 30, capacity: 1,
  amenities: [], operating_hours_start: "06:00", operating_hours_end: "23:00",
  image_url: "", light_on: false, ac_on: false, ac_temp: 22, sound_on: false, tv_on: false,
};

export default function AdminBoxes() {
  const [editBox, setEditBox] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const queryClient = useQueryClient();

  const { data: boxes = [], isLoading } = useQuery({
    queryKey: ["adminBoxes"],
    queryFn: () => api.entities.Box.list("-created_date", 200),
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (data.id) {
        const { id, created_date, updated_date, created_by, ...rest } = data;
        await api.entities.Box.update(id, rest);
      } else {
        await api.entities.Box.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminBoxes"] });
      setEditBox(null);
      setIsNew(false);
      toast.success("Box salvo!");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.entities.Box.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminBoxes"] });
      toast.success("Box removido");
    },
  });

  const handleSave = () => {
    if (!editBox.name || !editBox.address) {
      toast.error("Preencha nome e endereço");
      return;
    }
    saveMutation.mutate(editBox);
  };

  return (
    <div className="px-4 md:pl-64 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Box className="w-5 h-5 text-[#F5A623]" />
          Gestão de Boxes
        </h1>
        <Button
          onClick={() => { setEditBox({ ...defaultBox }); setIsNew(true); }}
          className="bg-[#F5A623] text-black hover:bg-[#d4ff33] font-bold text-sm"
        >
          <Plus className="w-4 h-4 mr-1" />
          Novo Box
        </Button>
      </div>

      {/* Edit/Create Form */}
      <AnimatePresence>
        {editBox && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-[#141414] border border-white/5 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{isNew ? "Novo Box" : "Editar Box"}</h3>
                <button onClick={() => { setEditBox(null); setIsNew(false); }} className="text-white/30 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Nome</label>
                  <Input
                    value={editBox.name}
                    onChange={(e) => setEditBox({ ...editBox, name: e.target.value })}
                    className="bg-[#0a0a0a] border-white/10 text-white"
                    placeholder="Box Centro SP"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Endereço</label>
                  <Input
                    value={editBox.address}
                    onChange={(e) => setEditBox({ ...editBox, address: e.target.value })}
                    className="bg-[#0a0a0a] border-white/10 text-white"
                    placeholder="Rua Exemplo, 123"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Preço/hora (R$)</label>
                  <Input
                    type="number"
                    value={editBox.price_per_hour}
                    onChange={(e) => setEditBox({ ...editBox, price_per_hour: parseFloat(e.target.value) })}
                    className="bg-[#0a0a0a] border-white/10 text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Capacidade</label>
                  <Input
                    type="number"
                    value={editBox.capacity}
                    onChange={(e) => setEditBox({ ...editBox, capacity: parseInt(e.target.value) })}
                    className="bg-[#0a0a0a] border-white/10 text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Latitude</label>
                  <Input
                    type="number"
                    step="0.0001"
                    value={editBox.latitude}
                    onChange={(e) => setEditBox({ ...editBox, latitude: parseFloat(e.target.value) })}
                    className="bg-[#0a0a0a] border-white/10 text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Longitude</label>
                  <Input
                    type="number"
                    step="0.0001"
                    value={editBox.longitude}
                    onChange={(e) => setEditBox({ ...editBox, longitude: parseFloat(e.target.value) })}
                    className="bg-[#0a0a0a] border-white/10 text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Abertura</label>
                  <Input
                    value={editBox.operating_hours_start}
                    onChange={(e) => setEditBox({ ...editBox, operating_hours_start: e.target.value })}
                    className="bg-[#0a0a0a] border-white/10 text-white"
                    placeholder="06:00"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Fechamento</label>
                  <Input
                    value={editBox.operating_hours_end}
                    onChange={(e) => setEditBox({ ...editBox, operating_hours_end: e.target.value })}
                    className="bg-[#0a0a0a] border-white/10 text-white"
                    placeholder="23:00"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/40 mb-1 block">Status</label>
                  <Select value={editBox.status} onValueChange={(v) => setEditBox({ ...editBox, status: v })}>
                    <SelectTrigger className="bg-[#0a0a0a] border-white/10 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="online">Online</SelectItem>
                      <SelectItem value="offline">Offline</SelectItem>
                      <SelectItem value="maintenance">Manutenção</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-white/40 mb-1 block">URL da Imagem</label>
                  <Input
                    value={editBox.image_url}
                    onChange={(e) => setEditBox({ ...editBox, image_url: e.target.value })}
                    className="bg-[#0a0a0a] border-white/10 text-white"
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={() => { setEditBox(null); setIsNew(false); }} className="text-white/50">
                  Cancelar
                </Button>
                <Button onClick={handleSave} className="bg-[#F5A623] text-black hover:bg-[#d4ff33] font-bold">
                  <Save className="w-4 h-4 mr-1" />
                  Salvar
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Boxes Table */}
      <div className="bg-[#141414] border border-white/5 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-white/30 text-xs border-b border-white/5">
                <th className="text-left p-4 font-medium">Nome</th>
                <th className="text-left p-4 font-medium">Endereço</th>
                <th className="text-left p-4 font-medium">Preço/h</th>
                <th className="text-left p-4 font-medium">Status</th>
                <th className="text-left p-4 font-medium">IoT</th>
                <th className="text-left p-4 font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {boxes.map((box) => (
                <tr key={box.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="p-4 font-medium">{box.name}</td>
                  <td className="p-4 text-white/50 text-xs">{box.address}</td>
                  <td className="p-4 text-[#F5A623] font-medium">R$ {box.price_per_hour?.toFixed(2)}</td>
                  <td className="p-4"><StatusBadge status={box.status} /></td>
                  <td className="p-4">
                    <div className="flex gap-1.5">
                      <Lightbulb className={`w-4 h-4 ${box.light_on ? "text-yellow-400" : "text-white/15"}`} />
                      <Thermometer className={`w-4 h-4 ${box.ac_on ? "text-blue-400" : "text-white/15"}`} />
                      <Music className={`w-4 h-4 ${box.sound_on ? "text-purple-400" : "text-white/15"}`} />
                      <Tv className={`w-4 h-4 ${box.tv_on ? "text-green-400" : "text-white/15"}`} />
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-1">
                      <button
                        onClick={() => { setEditBox({ ...box }); setIsNew(false); }}
                        className="p-2 rounded-lg hover:bg-white/5"
                      >
                        <Pencil className="w-4 h-4 text-white/40" />
                      </button>
                      <button
                        onClick={() => { if (confirm("Remover este box?")) deleteMutation.mutate(box.id); }}
                        className="p-2 rounded-lg hover:bg-red-500/10"
                      >
                        <Trash2 className="w-4 h-4 text-red-400/50" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {boxes.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-white/30">
                    Nenhum box cadastrado
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}