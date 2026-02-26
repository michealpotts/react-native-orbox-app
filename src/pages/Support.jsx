import React, { useState, useEffect } from "react";
import { api } from "@/api/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Headphones, Send, MessageSquare, Plus, ChevronDown, HelpCircle, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import StatusBadge from "../components/shared/StatusBadge";
import EmptyState from "../components/shared/EmptyState";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { format } from "date-fns";

export default function Support() {
  const [user, setUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("general");
  const queryClient = useQueryClient();

  useEffect(() => {
    api.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: tickets = [] } = useQuery({
    queryKey: ["tickets", user?.email],
    queryFn: () => api.entities.SupportTicket.filter({ user_email: user.email }, "-created_date", 50),
    enabled: !!user,
  });

  const createTicket = useMutation({
    mutationFn: (data) => api.entities.SupportTicket.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      setShowForm(false);
      setSubject("");
      setMessage("");
      setCategory("general");
      toast.success("Ticket criado com sucesso!");
    },
  });

  const handleSubmit = () => {
    if (!subject || !message) return;
    createTicket.mutate({
      user_email: user.email,
      user_name: user.full_name,
      subject,
      message,
      category,
    });
  };

  const categoryLabels = {
    access: "Acesso",
    payment: "Pagamento",
    equipment: "Equipamento",
    general: "Geral",
  };

  return (
    <div className="px-4 md:pl-64 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Suporte</h1>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-[#F5A623] text-black hover:bg-[#d4ff33] font-bold text-sm"
        >
          <Plus className="w-4 h-4 mr-1" />
          Novo Ticket
        </Button>
      </div>

      {/* Quick Help */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { icon: HelpCircle, label: "FAQ", desc: "Perguntas frequentes" },
          { icon: Phone, label: "Telefone", desc: "(11) 9999-9999" },
          { icon: Mail, label: "Email", desc: "suporte@orbox.com" },
        ].map((item, i) => (
          <div
            key={i}
            className="bg-[#141414] border border-white/5 rounded-xl p-4 flex items-center gap-3 hover:border-white/10 transition-all cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
              <item.icon className="w-5 h-5 text-white/40" />
            </div>
            <div>
              <p className="text-sm font-medium">{item.label}</p>
              <p className="text-xs text-white/40">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* New Ticket Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-[#141414] border border-white/5 rounded-2xl p-5 space-y-4">
              <h3 className="font-semibold text-sm">Novo Ticket de Suporte</h3>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="bg-[#0a0a0a] border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">Geral</SelectItem>
                  <SelectItem value="access">Acesso</SelectItem>
                  <SelectItem value="payment">Pagamento</SelectItem>
                  <SelectItem value="equipment">Equipamento</SelectItem>
                </SelectContent>
              </Select>
              <Input
                placeholder="Assunto"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="bg-[#0a0a0a] border-white/10 text-white"
              />
              <Textarea
                placeholder="Descreva seu problema..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="bg-[#0a0a0a] border-white/10 text-white min-h-[100px]"
              />
              <div className="flex gap-2 justify-end">
                <Button variant="ghost" onClick={() => setShowForm(false)} className="text-white/50">
                  Cancelar
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!subject || !message}
                  className="bg-[#F5A623] text-black hover:bg-[#d4ff33] font-bold"
                >
                  <Send className="w-4 h-4 mr-1" />
                  Enviar
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tickets List */}
      {tickets.length === 0 && !showForm ? (
        <EmptyState
          icon={MessageSquare}
          title="Nenhum ticket"
          description="Crie um ticket se precisar de ajuda"
        />
      ) : (
        <div className="space-y-2">
          {tickets.map((ticket, i) => (
            <motion.div
              key={ticket.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="bg-[#141414] border border-white/5 rounded-xl p-4"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-sm">{ticket.subject}</h3>
                  <p className="text-xs text-white/30 mt-0.5">
                    {categoryLabels[ticket.category]} · {format(new Date(ticket.created_date), "dd/MM/yyyy HH:mm")}
                  </p>
                </div>
                <StatusBadge status={ticket.status} />
              </div>
              <p className="text-sm text-white/50">{ticket.message}</p>
              {ticket.response && (
                <div className="mt-3 bg-[#F5A623]/5 border border-[#F5A623]/10 rounded-lg p-3">
                  <p className="text-xs text-[#F5A623]/60 mb-1 font-medium">Resposta do suporte</p>
                  <p className="text-sm text-white/70">{ticket.response}</p>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}