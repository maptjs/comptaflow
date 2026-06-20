"use client";

import { useMemo, useState } from "react";
import Shell from "@/components/Shell";
import { useStore } from "@/lib/store";
import { formatTime } from "@/lib/format";

export default function JournalPage() {
  const documents = useStore((s) => s.documents);
  const clients = useStore((s) => s.clients);
  const [filterClient, setFilterClient] = useState("");

  const clientsById = useMemo(() => {
    const map = {};
    clients.forEach((c) => (map[c.id] = c));
    return map;
  }, [clients]);

  const entries = useMemo(() => {
    return documents
      .filter((d) => !filterClient || d.clientId === filterClient)
      .flatMap((d) =>
        d.history.map((h) => ({
          ts: h.ts,
          action: h.action,
          fileName: d.fileName,
          docId: d.id,
          client: clientsById[d.clientId]?.name || "—"
        }))
      )
      .sort((a, b) => new Date(b.ts) - new Date(a.ts));
  }, [documents, filterClient, clientsById]);

  return (
    <Shell eyebrow="Traçabilité" title="Journal d'audit">
      <div className="mb-5">
        <select
          value={filterClient}
          onChange={(e) => setFilterClient(e.target.value)}
          className="border border-paperline bg-paperraised rounded-md px-3 py-2 text-[13px]"
        >
          <option value="">Tous les clients</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-paperraised border border-paperline rounded-[10px] shadow-card overflow-hidden">
        <div className="grid grid-cols-[100px_1.3fr_1fr_1fr] px-5 py-3 bg-paper text-[10.5px] uppercase tracking-wide text-inkfaint font-semibold">
          <div>Heure</div>
          <div>Action</div>
          <div>Document</div>
          <div>Client</div>
        </div>
        {entries.length === 0 && <div className="px-5 py-6 text-[13px] text-inkfaint">Aucun événement enregistré.</div>}
        {entries.map((e, i) => (
          <div key={i} className="grid grid-cols-[100px_1.3fr_1fr_1fr] px-5 py-2.5 border-t border-paperline text-[12.5px] items-center">
            <div className="font-mono text-inkfaint text-[11px]">{new Date(e.ts).toLocaleDateString("fr-FR")} {formatTime(e.ts)}</div>
            <div>{e.action}</div>
            <div className="truncate">{e.fileName}</div>
            <div className="text-inksoft">{e.client}</div>
          </div>
        ))}
      </div>
    </Shell>
  );
}
