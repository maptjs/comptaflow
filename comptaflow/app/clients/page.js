"use client";

import { useState } from "react";
import Shell from "@/components/Shell";
import { useStore } from "@/lib/store";

export default function ClientsPage() {
  const clients = useStore((s) => s.clients);
  const documents = useStore((s) => s.documents);
  const addClient = useStore((s) => s.addClient);
  const removeClient = useStore((s) => s.removeClient);

  const [form, setForm] = useState({ name: "", ice: "", contact: "", email: "", phone: "" });
  const [open, setOpen] = useState(false);

  function docCount(clientId) {
    return documents.filter((d) => d.clientId === clientId && d.status !== "deleted").length;
  }

  function submit() {
    if (!form.name.trim()) return;
    addClient(form);
    setForm({ name: "", ice: "", contact: "", email: "", phone: "" });
    setOpen(false);
  }

  return (
    <Shell eyebrow="Cabinet" title="Clients">
      <div className="flex justify-end mb-4">
        <button
          onClick={() => setOpen(true)}
          className="bg-ink text-white text-[12.5px] font-semibold px-4 py-2.5 rounded-md"
        >
          + Créer un client
        </button>
      </div>

      <div className="bg-paperraised border border-paperline rounded-[10px] shadow-card overflow-hidden">
        <div className="grid grid-cols-[1.5fr_1fr_0.8fr_0.8fr_70px] px-5 py-3 bg-paper text-[10.5px] uppercase tracking-wide text-inkfaint font-semibold">
          <div>Client</div>
          <div>ICE</div>
          <div>Documents</div>
          <div>Contact</div>
          <div></div>
        </div>
        {clients.length === 0 && (
          <div className="px-5 py-6 text-[13px] text-inkfaint">Aucun client encore.</div>
        )}
        {clients.map((c) => (
          <div key={c.id} className="grid grid-cols-[1.5fr_1fr_0.8fr_0.8fr_70px] px-5 py-3 border-t border-paperline items-center text-[13px]">
            <div className="font-semibold">{c.name}</div>
            <div className="font-mono text-[12px] text-inksoft">{c.ice || "—"}</div>
            <div className="font-mono">{docCount(c.id)}</div>
            <div className="text-inksoft">{c.contact || "—"}</div>
            <button onClick={() => removeClient(c.id)} className="text-red text-[12px]">
              Retirer
            </button>
          </div>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={() => setOpen(false)}>
          <div
            className="bg-paperraised rounded-[10px] shadow-card border border-paperline p-6 w-[420px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="font-display font-bold text-[15px] mb-4">Nouveau client</div>
            <div className="flex flex-col gap-3">
              <input
                className="border border-paperline rounded-md px-3 py-2 text-[13px]"
                placeholder="Nom du client / société"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <input
                className="border border-paperline rounded-md px-3 py-2 text-[13px] font-mono"
                placeholder="ICE (15 chiffres)"
                value={form.ice}
                onChange={(e) => setForm({ ...form, ice: e.target.value })}
              />
              <input
                className="border border-paperline rounded-md px-3 py-2 text-[13px]"
                placeholder="Contact principal"
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
              />
              <input
                className="border border-paperline rounded-md px-3 py-2 text-[13px]"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setOpen(false)} className="px-4 py-2 text-[12.5px] text-inksoft">
                Annuler
              </button>
              <button onClick={submit} className="bg-ink text-white px-4 py-2 rounded-md text-[12.5px] font-semibold">
                Créer
              </button>
            </div>
          </div>
        </div>
      )}
    </Shell>
  );
}
