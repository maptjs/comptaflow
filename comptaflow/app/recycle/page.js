"use client";

import Shell from "@/components/Shell";
import { useStore } from "@/lib/store";
import { formatBytes } from "@/lib/format";

const RETENTION_DAYS = 30;

function daysLeft(deletedAt) {
  const elapsed = (Date.now() - new Date(deletedAt).getTime()) / (1000 * 60 * 60 * 24);
  return Math.max(0, Math.ceil(RETENTION_DAYS - elapsed));
}

export default function RecyclePage() {
  const documents = useStore((s) => s.documents);
  const restoreDocument = useStore((s) => s.restoreDocument);
  const deleted = documents.filter((d) => d.status === "deleted");

  return (
    <Shell eyebrow="Sécurité" title="Corbeille">
      <div className="text-[12.5px] text-inkfaint mb-5">
        Les documents supprimés restent ici {RETENTION_DAYS} jours avant suppression définitive automatique. Aucune
        suppression définitive manuelle n'est possible depuis l'interface.
      </div>

      <div className="bg-paperraised border border-paperline rounded-[10px] shadow-card overflow-hidden">
        <div className="grid grid-cols-[1.6fr_0.8fr_0.8fr_0.8fr_90px] px-5 py-3 bg-paper text-[10.5px] uppercase tracking-wide text-inkfaint font-semibold">
          <div>Fichier</div>
          <div>Taille</div>
          <div>Supprimé le</div>
          <div>Jours restants</div>
          <div></div>
        </div>
        {deleted.length === 0 && <div className="px-5 py-6 text-[13px] text-inkfaint">La corbeille est vide.</div>}
        {deleted.map((d) => (
          <div key={d.id} className="grid grid-cols-[1.6fr_0.8fr_0.8fr_0.8fr_90px] px-5 py-3 border-t border-paperline items-center text-[12.5px]">
            <div className="font-medium truncate">{d.fileName}</div>
            <div className="font-mono text-inkfaint">{formatBytes(d.sizeBytes)}</div>
            <div className="text-inksoft">{new Date(d.deletedAt).toLocaleDateString("fr-FR")}</div>
            <div className="font-mono text-ochre">{daysLeft(d.deletedAt)} j.</div>
            <button onClick={() => restoreDocument(d.id)} className="text-green text-[12px] font-semibold">
              Restaurer
            </button>
          </div>
        ))}
      </div>
    </Shell>
  );
}
