"use client";

import { useMemo, useState } from "react";
import Shell from "@/components/Shell";
import { useStore } from "@/lib/store";
import { exportToExcel } from "@/lib/exportExcel";
import { exportToSageBob } from "@/lib/exportSage";

export default function ExportPage() {
  const documents = useStore((s) => s.documents);
  const clients = useStore((s) => s.clients);
  const accountMapping = useStore((s) => s.accountMapping);
  const [format, setFormat] = useState("sage");
  const [checked, setChecked] = useState({});
  const [lastResult, setLastResult] = useState("");

  const clientsById = useMemo(() => {
    const map = {};
    clients.forEach((c) => (map[c.id] = c));
    return map;
  }, [clients]);

  const exportable = documents.filter((d) => d.status === "validated" || d.status === "archived");

  const groups = useMemo(() => {
    const byClient = {};
    exportable.forEach((d) => {
      const key = d.clientId || "none";
      if (!byClient[key]) byClient[key] = [];
      byClient[key].push(d);
    });
    return byClient;
  }, [exportable]);

  function toggle(key) {
    setChecked((c) => ({ ...c, [key]: !c[key] }));
  }

  function selectedDocs() {
    return Object.entries(groups)
      .filter(([key]) => checked[key])
      .flatMap(([, docs]) => docs);
  }

  async function runExport() {
    const docs = selectedDocs();
    if (docs.length === 0) {
      setLastResult("Sélectionne au moins un client avant d'exporter.");
      return;
    }
    if (format === "excel") {
      await exportToExcel(docs, clientsById);
      setLastResult(`${docs.length} document(s) exportés en Excel.`);
    } else {
      const lineCount = exportToSageBob(docs, clientsById, accountMapping);
      setLastResult(
        lineCount > 0
          ? `${lineCount} ligne(s) d'écriture générées (CSV Sage BOB). Seules les "Factures fournisseur" génèrent des écritures pour l'instant.`
          : "Aucune ligne générée — seules les Factures fournisseur sont mappées vers Sage BOB dans cette version."
      );
    }
  }

  return (
    <Shell eyebrow="Export & saisie automatique" title="Réduire la ressaisie, exporter vers Sage">
      <div className="flex gap-2 mb-5">
        <div className="flex bg-paperraised border border-paperline rounded-md p-1">
          <button
            onClick={() => setFormat("sage")}
            className={`px-3.5 py-1.5 rounded-md text-[12px] font-semibold ${
              format === "sage" ? "bg-ink text-white" : "text-inkfaint"
            }`}
          >
            Sage BOB (.csv)
          </button>
          <button
            onClick={() => setFormat("excel")}
            className={`px-3.5 py-1.5 rounded-md text-[12px] font-semibold ${
              format === "excel" ? "bg-ink text-white" : "text-inkfaint"
            }`}
          >
            Excel (.xlsx)
          </button>
        </div>
      </div>

      <div className="bg-paperraised border border-paperline rounded-[10px] shadow-card overflow-hidden mb-5">
        <div className="grid grid-cols-[28px_1.5fr_0.6fr_0.8fr] px-5 py-3 bg-paper text-[10.5px] uppercase tracking-wide text-inkfaint font-semibold">
          <div></div>
          <div>Client / Dossier</div>
          <div>Docs</div>
          <div>Statut</div>
        </div>
        {Object.keys(groups).length === 0 && (
          <div className="px-5 py-6 text-[13px] text-inkfaint">
            Aucun document validé ou archivé pour l'instant. Valide des documents depuis l'onglet Documents.
          </div>
        )}
        {Object.entries(groups).map(([key, docs]) => (
          <div key={key} className="grid grid-cols-[28px_1.5fr_0.6fr_0.8fr] px-5 py-3 border-t border-paperline items-center text-[13px]">
            <input type="checkbox" checked={!!checked[key]} onChange={() => toggle(key)} className="w-4 h-4" />
            <div className="font-semibold">{clientsById[key]?.name || "Sans client"}</div>
            <div className="font-mono">{docs.length}</div>
            <div className="text-[11px] text-inkfaint">{docs.filter((d) => d.status === "validated").length} validé(s)</div>
          </div>
        ))}
      </div>

      <button onClick={runExport} className="bg-ochre text-ink font-bold px-5 py-3 rounded-md text-[13px]">
        Générer l'export {format === "sage" ? "Sage BOB" : "Excel"}
      </button>

      {lastResult && <div className="mt-4 text-[12.5px] text-inksoft bg-paperraised border border-paperline rounded-md px-4 py-3">{lastResult}</div>}
    </Shell>
  );
}
