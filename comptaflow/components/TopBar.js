"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

export default function TopBar() {
  const router = useRouter();
  const documents = useStore((s) => s.documents);
  const clients = useStore((s) => s.clients);
  const lastSeenAt = useStore((s) => s.lastSeenAt);
  const markNotificationsSeen = useStore((s) => s.markNotificationsSeen);

  const [query, setQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.getAttribute("data-theme") === "dark");
  }, []);

  const results = useMemo(() => {
    if (query.trim().length < 2) return [];
    const q = query.toLowerCase();
    const clientHits = clients
      .filter((c) => c.name.toLowerCase().includes(q) || (c.ice || "").includes(q))
      .map((c) => ({ type: "client", id: c.id, label: c.name, sub: c.ice }));
    const docHits = documents
      .filter(
        (d) =>
          d.status !== "deleted" &&
          (d.fileName.toLowerCase().includes(q) ||
            (d.ocrText || "").toLowerCase().includes(q) ||
            (d.fields?.fournisseur?.value || "").toLowerCase().includes(q) ||
            (d.fields?.ice?.value || "").includes(q))
      )
      .map((d) => ({ type: "document", id: d.id, label: d.fileName, sub: d.category }));
    return [...clientHits, ...docHits].slice(0, 8);
  }, [query, documents, clients]);

  const notifications = useMemo(() => {
    const since = lastSeenAt ? new Date(lastSeenAt).getTime() : 0;
    return documents
      .flatMap((d) => d.history.map((h) => ({ ...h, fileName: d.fileName })))
      .filter((h) => new Date(h.ts).getTime() > since)
      .sort((a, b) => new Date(b.ts) - new Date(a.ts))
      .slice(0, 10);
  }, [documents, lastSeenAt]);

  function toggleTheme() {
    const next = dark ? "light" : "dark";
    setDark(!dark);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("comptaflow-theme", next);
  }

  function goTo(hit) {
    setQuery("");
    if (hit.type === "client") router.push("/clients");
    else router.push(`/documents?open=${hit.id}`);
  }

  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="relative flex-1 max-w-[340px]">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="🔍 Rechercher un document, un client, une ICE…"
          className="w-full border border-paperline bg-paperraised rounded-md px-3.5 py-2.5 text-[13px] text-inksoft"
        />
        {results.length > 0 && (
          <div className="absolute top-full mt-1 left-0 right-0 bg-paperraised border border-paperline rounded-md shadow-card z-20 overflow-hidden">
            {results.map((r) => (
              <div
                key={r.type + r.id}
                onClick={() => goTo(r)}
                className="px-3.5 py-2.5 text-[12.5px] border-b border-paperline last:border-0 cursor-pointer hover:bg-paper"
              >
                <div className="font-medium">{r.label}</div>
                <div className="text-[10.5px] text-inkfaint">{r.type === "client" ? "Client" : "Document"} · {r.sub || "—"}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="relative">
        <button
          onClick={() => {
            setNotifOpen((o) => !o);
            if (!notifOpen) markNotificationsSeen();
          }}
          className="w-9 h-9 rounded-md bg-paperraised border border-paperline flex items-center justify-center relative"
        >
          🔔
          {notifications.length > 0 && (
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red" />
          )}
        </button>
        {notifOpen && (
          <div className="absolute top-full right-0 mt-1 w-72 bg-paperraised border border-paperline rounded-md shadow-card z-20 overflow-hidden">
            <div className="px-3.5 py-2.5 text-[11px] uppercase tracking-wide text-inkfaint border-b border-paperline">
              Activité récente
            </div>
            {notifications.length === 0 && (
              <div className="px-3.5 py-4 text-[12px] text-inkfaint">Rien de nouveau.</div>
            )}
            {notifications.map((n, i) => (
              <div key={i} className="px-3.5 py-2.5 text-[12px] border-b border-paperline last:border-0">
                <div>{n.action}</div>
                <div className="text-[10.5px] text-inkfaint mt-0.5">{n.fileName}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        onClick={toggleTheme}
        className="w-9 h-9 rounded-md bg-paperraised border border-paperline flex items-center justify-center text-[13px]"
        title="Changer de thème"
      >
        {dark ? "☀" : "🌙"}
      </button>
    </div>
  );
}
