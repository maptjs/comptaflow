"use client";

import { useState } from "react";
import Shell from "@/components/Shell";
import { useStore, STATUS_ORDER, STATUS_LABELS } from "@/lib/store";
import { formatBytes } from "@/lib/format";

export default function ProductionCenter() {
  const documents = useStore((s) => s.documents);
  const clients = useStore((s) => s.clients);
  const setStatus = useStore((s) => s.setStatus);
  const [dragId, setDragId] = useState(null);
  const [overCol, setOverCol] = useState(null);

  function clientName(id) {
    return clients.find((c) => c.id === id)?.name || "—";
  }

  return (
    <Shell eyebrow="Espace de travail" title="Production Center">
      <div className="grid grid-cols-5 gap-3.5">
        {STATUS_ORDER.map((status) => {
          const docs = documents.filter((d) => d.status === status);
          return (
            <div
              key={status}
              onDragOver={(e) => {
                e.preventDefault();
                setOverCol(status);
              }}
              onDragLeave={() => setOverCol(null)}
              onDrop={(e) => {
                e.preventDefault();
                if (dragId) setStatus(dragId, status);
                setDragId(null);
                setOverCol(null);
              }}
              className={`rounded-[10px] p-3 min-h-[420px] border ${
                overCol === status ? "border-ink bg-paperraised" : "border-paperline bg-paper"
              }`}
            >
              <div className="flex items-center justify-between px-1 mb-3">
                <div className="text-[11.5px] font-semibold text-inksoft">{STATUS_LABELS[status]}</div>
                <div className="font-mono text-[11px] text-inkfaint">{docs.length}</div>
              </div>

              <div className="flex flex-col gap-2.5">
                {docs.map((d) => (
                  <div
                    key={d.id}
                    draggable
                    onDragStart={() => setDragId(d.id)}
                    className="bg-paperraised border border-paperline rounded-md p-3 shadow-card cursor-grab"
                  >
                    <div className="text-[12px] font-medium truncate">{d.fileName}</div>
                    <div className="text-[10.5px] text-inkfaint mt-1">{clientName(d.clientId)}</div>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-[10px] text-inksoft">{d.category || "non classé"}</span>
                      <span className="text-[10px] font-mono text-inkfaint">{formatBytes(d.sizeBytes)}</span>
                    </div>
                  </div>
                ))}
                {docs.length === 0 && (
                  <div className="text-[11px] text-inkfaint text-center py-6">Déposez ici</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="text-[11.5px] text-inkfaint mt-4">
        Glissez une carte d'une colonne à l'autre pour forcer un changement de statut manuel.
      </div>
    </Shell>
  );
}
