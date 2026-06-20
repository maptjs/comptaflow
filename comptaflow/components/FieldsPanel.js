"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";

const FIELD_LABELS = {
  fournisseur: "Fournisseur",
  ice: "ICE fournisseur",
  numFacture: "N° facture",
  dateFacture: "Date facture",
  montantHT: "Montant HT",
  tvaTaux: "Taux TVA",
  montantTVA: "Montant TVA",
  montantTTC: "Montant TTC",
  modePaiement: "Mode de paiement"
};

function confClass(conf) {
  if (conf >= 85) return "bg-greensoft text-green";
  if (conf >= 60) return "bg-ochresoft text-ochre";
  return "bg-redsoft text-red";
}

export default function FieldsPanel({ doc, onClose }) {
  const validateDocument = useStore((s) => s.validateDocument);
  const setStatus = useStore((s) => s.setStatus);
  const [fields, setFields] = useState(doc.fields || {});

  useEffect(() => setFields(doc.fields || {}), [doc.id]);

  function setValue(key, value) {
    setFields((f) => ({ ...f, [key]: { ...(f[key] || { confidence: 0 }), value } }));
  }

  return (
    <div className="bg-paperraised border border-paperline rounded-[10px] shadow-card p-5 px-6">
      <div className="flex justify-between items-baseline mb-1">
        <div className="font-display font-bold text-[14.5px]">Champs extraits</div>
        <button onClick={onClose} className="text-[12px] text-inkfaint">
          Fermer ✕
        </button>
      </div>
      <div className="text-[11px] text-inkfaint mb-4">
        {doc.fileName} · catégorie : <b>{doc.category || "non classé"}</b>{" "}
        {doc.categoryConfidence ? `(${doc.categoryConfidence}%)` : ""}
      </div>

      {doc.ocrWarning && (
        <div className="bg-redsoft text-red text-[12px] rounded-md px-3 py-2 mb-4">{doc.ocrWarning}</div>
      )}

      <div className="flex flex-col">
        {Object.keys(FIELD_LABELS).map((key) => {
          const f = fields[key] || { value: "", confidence: 0 };
          return (
            <div key={key} className="grid grid-cols-[1fr_1.3fr_56px] items-center gap-2.5 py-2 border-b border-dashed border-paperline last:border-0">
              <div className="text-[12.5px] text-inksoft">{FIELD_LABELS[key]}</div>
              <input
                className="border border-paperline rounded-md px-2.5 py-1.5 text-[12.5px] font-mono bg-white"
                value={f.value || ""}
                onChange={(e) => setValue(key, e.target.value)}
              />
              <div className={`text-[10.5px] font-mono text-right px-1.5 py-0.5 rounded-md ${confClass(f.confidence)}`}>
                {f.confidence ? `${f.confidence}%` : "—"}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between mt-4 pt-4 border-t border-paperline">
        <div className="text-[12px] text-inksoft">
          <StatusGlance doc={doc} />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setStatus(doc.id, "needs_review")}
            className="border border-paperline bg-white px-3.5 py-2 rounded-md text-[12px] font-semibold text-inksoft"
          >
            Renvoyer en revue
          </button>
          <button
            onClick={() => validateDocument(doc.id, fields)}
            className="bg-ink text-white px-4 py-2 rounded-md text-[12px] font-semibold"
          >
            Valider le document
          </button>
        </div>
      </div>
    </div>
  );
}

function StatusGlance({ doc }) {
  return <span>Statut actuel : {doc.status}</span>;
}
