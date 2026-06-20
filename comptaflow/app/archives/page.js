"use client";

import { useMemo } from "react";
import Shell from "@/components/Shell";
import { useStore } from "@/lib/store";

export default function ArchivesPage() {
  const documents = useStore((s) => s.documents);
  const clients = useStore((s) => s.clients);

  const clientsById = useMemo(() => {
    const map = {};
    clients.forEach((c) => (map[c.id] = c));
    return map;
  }, [clients]);

  const archived = documents.filter((d) => d.status === "archived" || d.status === "validated");

  const tree = useMemo(() => {
    const root = {};
    archived.forEach((d) => {
      const clientName = clientsById[d.clientId]?.name || "Sans client";
      const date = new Date(d.createdAt);
      const year = String(date.getFullYear());
      const month = date.toLocaleDateString("fr-FR", { month: "long" });
      const category = d.category || "Autre document";

      root[clientName] = root[clientName] || {};
      root[clientName][year] = root[clientName][year] || {};
      root[clientName][year][month] = root[clientName][year][month] || {};
      root[clientName][year][month][category] = root[clientName][year][month][category] || [];
      root[clientName][year][month][category].push(d);
    });
    return root;
  }, [archived, clientsById]);

  return (
    <Shell eyebrow="Conservation" title="Archives">
      <div className="text-[12.5px] text-inkfaint mb-5">
        Structure automatique : Client → Année → Mois → Catégorie. Seuls les documents validés ou archivés apparaissent ici.
      </div>

      {Object.keys(tree).length === 0 && (
        <div className="bg-paperraised border border-paperline rounded-[10px] shadow-card px-5 py-6 text-[13px] text-inkfaint">
          Rien à archiver encore.
        </div>
      )}

      <div className="flex flex-col gap-4">
        {Object.entries(tree).map(([clientName, years]) => (
          <div key={clientName} className="bg-paperraised border border-paperline rounded-[10px] shadow-card p-5">
            <div className="font-display font-bold text-[14px] mb-3">📁 {clientName}</div>
            {Object.entries(years).map(([year, months]) => (
              <div key={year} className="ml-3 mb-3">
                <div className="text-[12.5px] font-semibold text-inksoft mb-1.5">📅 {year}</div>
                {Object.entries(months).map(([month, categories]) => (
                  <div key={month} className="ml-4 mb-2">
                    <div className="text-[12px] text-inksoft capitalize mb-1">{month}</div>
                    {Object.entries(categories).map(([category, docs]) => (
                      <div key={category} className="ml-4 flex items-center justify-between py-1 border-b border-dashed border-paperline last:border-0">
                        <span className="text-[12px] text-inkfaint">📄 {category}</span>
                        <span className="font-mono text-[11px] text-inkfaint">{docs.length}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </Shell>
  );
}
