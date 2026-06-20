"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Shell from "@/components/Shell";
import UploadDropzone from "@/components/UploadDropzone";
import StatusPill from "@/components/StatusPill";
import FieldsPanel from "@/components/FieldsPanel";
import { useStore } from "@/lib/store";
import { formatBytes } from "@/lib/format";
import { findDuplicate } from "@/lib/duplicates";
import { getFileBlob } from "@/lib/db";

export default function DocumentsPage() {
  return (
    <Suspense fallback={null}>
      <DocumentsContent />
    </Suspense>
  );
}

function DocumentsContent() {
  const documents = useStore((s) => s.documents);
  const clients = useStore((s) => s.clients);
  const uploadDocument = useStore((s) => s.uploadDocument);
  const softDeleteDocument = useStore((s) => s.softDeleteDocument);

  const searchParams = useSearchParams();
  const visibleDocs = documents.filter((d) => d.status !== "deleted");

  const [activeClient, setActiveClient] = useState(clients[0]?.id || "");
  const [selectedId, setSelectedId] = useState(null);
  const [uploading, setUploading] = useState(0);
  const [dupQueue, setDupQueue] = useState([]); // [{file, existing}]
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewType, setPreviewType] = useState(null);

  useEffect(() => {
    const openId = searchParams.get("open");
    if (openId) setSelectedId(openId);
  }, [searchParams]);

  async function handleFiles(files) {
    const direct = [];
    const dups = [];
    files.forEach((file) => {
      const existing = findDuplicate(documents, file, activeClient || null);
      if (existing) dups.push({ file, existing });
      else direct.push(file);
    });

    setUploading(direct.length);
    for (const file of direct) {
      await uploadDocument(file, activeClient || null);
      setUploading((n) => Math.max(0, n - 1));
    }
    if (dups.length) setDupQueue((q) => [...q, ...dups]);
  }

  async function resolveDuplicate(action) {
    const [current, ...rest] = dupQueue;
    setDupQueue(rest);
    if (!current) return;
    if (action === "version") {
      await uploadDocument(current.file, activeClient || null, {
        groupKey: current.existing.groupKey,
        version: (current.existing.version || 1) + 1
      });
    } else if (action === "ignore") {
      await uploadDocument(current.file, activeClient || null);
    }
    // action === "keep" → on ignore simplement ce fichier
  }

  async function openPreview(doc) {
    const blob = await getFileBlob(doc.id);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    setPreviewUrl(url);
    setPreviewType(doc.mimeType);
  }

  function closePreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setPreviewType(null);
  }

  const selected = visibleDocs.find((d) => d.id === selectedId);
  const currentDup = dupQueue[0];

  return (
    <Shell eyebrow="Centralisation" title="Documents">
      <div className="grid grid-cols-2 gap-4 mb-6 items-end">
        <div>
          <label className="text-[11px] text-inkfaint block mb-1.5">Client à associer aux nouveaux imports</label>
          <select
            value={activeClient}
            onChange={(e) => setActiveClient(e.target.value)}
            className="border border-paperline bg-paperraised rounded-md px-3 py-2 text-[13px] w-full"
          >
            <option value="">— Aucun client —</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="text-[12px] text-inkfaint text-right">
          {uploading > 0 ? `Traitement en cours… ${uploading} fichier(s)` : "OCR / extraction automatique après import"}
        </div>
      </div>

      <div className="mb-6">
        <UploadDropzone onFiles={handleFiles} />
      </div>

      <div className={`grid ${selected ? "grid-cols-[1.3fr_1fr] gap-5" : "grid-cols-1"}`}>
        <div className="bg-paperraised border border-paperline rounded-[10px] shadow-card overflow-hidden">
          <div className="grid grid-cols-[1.5fr_1fr_0.7fr_0.9fr_55px_55px] px-5 py-3 bg-paper text-[10.5px] uppercase tracking-wide text-inkfaint font-semibold">
            <div>Fichier</div>
            <div>Catégorie</div>
            <div>Taille</div>
            <div>Statut</div>
            <div></div>
            <div></div>
          </div>
          {visibleDocs.length === 0 && (
            <div className="px-5 py-6 text-[13px] text-inkfaint">Aucun document encore importé.</div>
          )}
          {visibleDocs.map((d) => (
            <div
              key={d.id}
              onClick={() => setSelectedId(d.id)}
              className={`grid grid-cols-[1.5fr_1fr_0.7fr_0.9fr_55px_55px] px-5 py-3 border-t border-paperline items-center text-[12.5px] cursor-pointer ${
                selectedId === d.id ? "bg-paper" : ""
              }`}
            >
              <div className="font-medium truncate pr-2">
                {d.fileName} {d.version > 1 && <span className="text-inkfaint font-mono text-[10.5px]">v{d.version}</span>}
              </div>
              <div className="text-inksoft">
                {d.category || "—"} {d.categoryConfidence ? `· ${d.categoryConfidence}%` : ""}
              </div>
              <div className="font-mono text-inkfaint">{formatBytes(d.sizeBytes)}</div>
              <div>
                <StatusPill status={d.status} />
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  openPreview(d);
                }}
                className="text-inksoft text-[12px]"
                title="Aperçu"
              >
                👁
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  softDeleteDocument(d.id);
                  if (selectedId === d.id) setSelectedId(null);
                }}
                className="text-red text-[11px]"
              >
                Suppr.
              </button>
            </div>
          ))}
        </div>

        {selected && <FieldsPanel doc={selected} onClose={() => setSelectedId(null)} />}
      </div>

      {currentDup && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-paperraised border border-paperline rounded-[10px] shadow-card p-6 w-[440px]">
            <div className="font-display font-bold text-[14.5px] mb-2">Doublon potentiel détecté</div>
            <div className="text-[12.5px] text-inksoft mb-5">
              <b>{currentDup.file.name}</b> a le même nom et la même taille qu'un document déjà importé pour ce client
              ({currentDup.existing.fileName}, v{currentDup.existing.version || 1}).
            </div>
            <div className="flex flex-col gap-2">
              <button onClick={() => resolveDuplicate("keep")} className="border border-paperline rounded-md px-4 py-2 text-[12.5px] text-left">
                Garder l'existant — ignorer ce fichier
              </button>
              <button onClick={() => resolveDuplicate("version")} className="border border-paperline rounded-md px-4 py-2 text-[12.5px] text-left">
                Importer comme nouvelle version
              </button>
              <button onClick={() => resolveDuplicate("ignore")} className="border border-paperline rounded-md px-4 py-2 text-[12.5px] text-left">
                Ignorer l'alerte — importer comme document séparé
              </button>
            </div>
          </div>
        </div>
      )}

      {previewUrl && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-8" onClick={closePreview}>
          <div className="bg-white rounded-[10px] shadow-card max-w-3xl w-full max-h-full overflow-auto p-3" onClick={(e) => e.stopPropagation()}>
            {previewType?.startsWith("image/") ? (
              <img src={previewUrl} alt="aperçu" className="w-full" />
            ) : (
              <iframe src={previewUrl} className="w-full h-[80vh]" title="aperçu PDF" />
            )}
          </div>
        </div>
      )}
    </Shell>
  );
}
