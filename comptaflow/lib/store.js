"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { saveFileBlob, getFileBlob, deleteFileBlob } from "./db";
import { extractText } from "./ocr";
import { classifyDocument, extractFields, DEFAULT_ACCOUNT_MAPPING } from "./classify";

const STATUSES = ["received", "ocr_processed", "needs_review", "validated", "archived"];
const RETENTION_DAYS = 30;

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function nowIso() {
  return new Date().toISOString();
}

export const useStore = create(
  persist(
    (set, get) => ({
      clients: [
        { id: "c1", name: "Atlas Distribution", ice: "001234567000089", contact: "Mehdi A.", email: "", phone: "", address: "" },
        { id: "c2", name: "ABC SARL", ice: "000987654000045", contact: "Sara K.", email: "", phone: "", address: "" }
      ],
      documents: [],
      accountMapping: DEFAULT_ACCOUNT_MAPPING,
      lastSeenAt: null,

      addClient(client) {
        const newClient = { id: uid(), ...client };
        set({ clients: [...get().clients, newClient] });
        return newClient.id;
      },

      removeClient(id) {
        set({ clients: get().clients.filter((c) => c.id !== id) });
      },

      async uploadDocument(file, clientId, opts = {}) {
        const id = uid();
        await saveFileBlob(id, file);

        const groupKey = opts.groupKey || `${clientId || "none"}::${file.name.toLowerCase()}`;
        const version = opts.version || 1;

        const doc = {
          id,
          clientId: clientId || null,
          fileName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          status: "received",
          category: "",
          categoryConfidence: 0,
          ocrText: "",
          fields: {},
          groupKey,
          version,
          history: [{ ts: nowIso(), action: version > 1 ? `Nouvelle version (v${version}) importée` : "Document importé" }],
          createdAt: nowIso(),
          updatedAt: nowIso()
        };

        set({ documents: [doc, ...get().documents] });
        get().processDocument(id);
        return id;
      },

      async processDocument(id) {
        const doc = get().documents.find((d) => d.id === id);
        if (!doc) return;

        const blob = await getFileBlob(id);
        if (!blob) return;

        let extraction;
        try {
          extraction = await extractText(blob);
        } catch (err) {
          extraction = { text: "", method: "error", warning: "Échec de l'extraction : " + err.message };
        }

        const classification = classifyDocument(extraction.text);
        const fields = extractFields(extraction.text);

        const needsReview =
          classification.confidence < 85 ||
          Object.values(fields).some((f) => f.confidence > 0 && f.confidence < 80) ||
          !!extraction.warning;

        get().updateDocument(id, {
          ocrText: extraction.text,
          ocrWarning: extraction.warning || "",
          category: classification.category,
          categoryConfidence: classification.confidence,
          fields,
          status: needsReview ? "needs_review" : "ocr_processed"
        });

        get().pushHistory(id, extraction.warning ? "Extraction terminée avec avertissement" : "OCR / extraction terminée");
      },

      updateDocument(id, patch) {
        set({
          documents: get().documents.map((d) => (d.id === id ? { ...d, ...patch, updatedAt: nowIso() } : d))
        });
      },

      pushHistory(id, action) {
        set({
          documents: get().documents.map((d) =>
            d.id === id ? { ...d, history: [...d.history, { ts: nowIso(), action }] } : d
          )
        });
      },

      setStatus(id, status) {
        if (!STATUSES.includes(status)) return;
        get().updateDocument(id, { status });
        get().pushHistory(id, `Statut → ${status}`);
      },

      validateDocument(id, fields) {
        get().updateDocument(id, { fields, status: "validated" });
        get().pushHistory(id, "Document validé manuellement");
      },

      // Corbeille : suppression douce uniquement, rétention 30 jours, pas de suppression
      // définitive possible depuis l'interface (conforme au cahier des charges).
      softDeleteDocument(id) {
        const doc = get().documents.find((d) => d.id === id);
        if (!doc) return;
        get().updateDocument(id, { status: "deleted", previousStatus: doc.status, deletedAt: nowIso() });
        get().pushHistory(id, "Déplacé vers la corbeille");
      },

      restoreDocument(id) {
        const doc = get().documents.find((d) => d.id === id);
        if (!doc) return;
        get().updateDocument(id, { status: doc.previousStatus || "received", deletedAt: null });
        get().pushHistory(id, "Restauré depuis la corbeille");
      },

      async purgeExpired() {
        const cutoff = Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000;
        const toPurge = get().documents.filter(
          (d) => d.status === "deleted" && d.deletedAt && new Date(d.deletedAt).getTime() < cutoff
        );
        for (const d of toPurge) {
          await deleteFileBlob(d.id);
        }
        if (toPurge.length) {
          const purgeIds = new Set(toPurge.map((d) => d.id));
          set({ documents: get().documents.filter((d) => !purgeIds.has(d.id)) });
        }
      },

      updateAccountMapping(category, patch) {
        set({
          accountMapping: {
            ...get().accountMapping,
            [category]: { ...(get().accountMapping[category] || {}), ...patch }
          }
        });
      },

      resetAccountMapping() {
        set({ accountMapping: DEFAULT_ACCOUNT_MAPPING });
      },

      markNotificationsSeen() {
        set({ lastSeenAt: nowIso() });
      },

      async resetAllData() {
        for (const d of get().documents) {
          await deleteFileBlob(d.id);
        }
        set({ documents: [], clients: [], accountMapping: DEFAULT_ACCOUNT_MAPPING, lastSeenAt: null });
      }
    }),
    {
      name: "comptaflow-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        clients: state.clients,
        documents: state.documents,
        accountMapping: state.accountMapping,
        lastSeenAt: state.lastSeenAt
      })
    }
  )
);

export const STATUS_LABELS = {
  received: "Reçus",
  ocr_processed: "OCR traité",
  needs_review: "À revoir",
  validated: "Validés",
  archived: "Archivés"
};

export const STATUS_ORDER = STATUSES;
