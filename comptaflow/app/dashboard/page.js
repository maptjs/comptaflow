"use client";

import Shell from "@/components/Shell";
import { useStore } from "@/lib/store";
import { formatBytes, formatTime, isToday, isThisMonth } from "@/lib/format";

function Kpi({ label, value, sub, last }) {
  return (
    <div className={`py-4 px-5 ${!last ? "border-r border-dashed border-paperline" : ""} border-b border-dashed border-paperline`}>
      <div className="text-[10.5px] uppercase tracking-wide text-inkfaint mb-2">{label}</div>
      <div className="font-mono font-semibold text-[24px] -tracking-tight">{value}</div>
      <div className="text-[11.5px] mt-1.5 text-inkfaint">{sub}</div>
    </div>
  );
}

export default function Dashboard() {
  const allDocuments = useStore((s) => s.documents);
  const clients = useStore((s) => s.clients);

  const documents = allDocuments.filter((d) => d.status !== "deleted");
  const inTrash = allDocuments.filter((d) => d.status === "deleted").length;

  const receivedToday = documents.filter((d) => isToday(d.createdAt)).length;
  const receivedMonth = documents.filter((d) => isThisMonth(d.createdAt)).length;
  const needsReview = documents.filter((d) => d.status === "needs_review").length;
  const validated = documents.filter((d) => d.status === "validated").length;
  const archived = documents.filter((d) => d.status === "archived").length;
  const storageUsed = documents.reduce((sum, d) => sum + (d.sizeBytes || 0), 0);
  const withConfidence = documents.filter((d) => d.categoryConfidence > 0);
  const ocrSuccess = withConfidence.length
    ? Math.round((withConfidence.filter((d) => d.categoryConfidence >= 85).length / withConfidence.length) * 100)
    : 0;

  const activity = allDocuments
    .flatMap((d) => d.history.map((h) => ({ ...h, fileName: d.fileName, docId: d.id })))
    .sort((a, b) => new Date(b.ts) - new Date(a.ts))
    .slice(0, 8);

  return (
    <Shell eyebrow="Vue d'ensemble" title="Bonjour, Cabinet Benali">
      <div className="bg-paperraised border border-paperline rounded-[10px] shadow-card grid grid-cols-4 mb-7 overflow-hidden">
        <Kpi label="Reçus aujourd'hui" value={receivedToday} sub="documents importés" />
        <Kpi label="Reçus ce mois" value={receivedMonth} sub="documents importés" />
        <Kpi label="À revoir" value={needsReview} sub="champs incertains" />
        <Kpi label="Validés" value={validated} sub="prêts pour export" last />
        <Kpi label="Archivés" value={archived} sub="cycle de vie terminé" />
        <Kpi label="Clients actifs" value={clients.length} sub="dossiers suivis" />
        <Kpi label="Dans la corbeille" value={inTrash} sub="rétention 30 jours" />
        <Kpi label="Stockage utilisé" value={formatBytes(storageUsed)} sub="navigateur (IndexedDB)" />
        <Kpi label="Réussite classification" value={`${ocrSuccess}%`} sub="confiance ≥ 85%" last />
      </div>

      <div className="bg-paperraised border border-paperline rounded-[10px] shadow-card p-5 px-6 max-w-2xl">
        <div className="font-display font-bold text-[14.5px] mb-4">Activité récente</div>
        {activity.length === 0 && (
          <div className="text-[13px] text-inkfaint">
            Aucune activité encore. Va dans <b>Documents</b> pour importer ta première facture.
          </div>
        )}
        <div className="flex flex-col">
          {activity.map((a, i) => (
            <div key={i} className="flex gap-3 py-2.5 border-b border-paperline last:border-0">
              <div className="w-2 h-2 rounded-full bg-green mt-1.5 flex-shrink-0" />
              <div className="flex-1">
                <div className="text-[13px]">{a.action}</div>
                <div className="text-[11px] text-inkfaint mt-0.5 flex gap-2">
                  <span className="font-mono">{formatTime(a.ts)}</span>
                  <span>{a.fileName}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}
