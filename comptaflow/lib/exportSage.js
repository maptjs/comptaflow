import { DEFAULT_ACCOUNT_MAPPING } from "./classify";

// Convertit "12 450,00" ou "12450.00" en nombre JS.
function parseAmount(value) {
  if (!value) return 0;
  const cleaned = String(value).replace(/\s/g, "").replace(",", ".");
  const n = parseFloat(cleaned.replace(/[^\d.\-]/g, ""));
  return isNaN(n) ? 0 : n;
}

function formatAmount(n) {
  return n.toFixed(2).replace(".", ",");
}

// Construit les lignes d'écriture (journal) pour un document "Facture fournisseur".
// Si HT et TTC sont connus mais pas la TVA, elle est déduite (TTC - HT) pour rester équilibré.
export function buildJournalLines(doc, client, customMapping) {
  const mapping = (customMapping || DEFAULT_ACCOUNT_MAPPING)[doc.category];
  if (!mapping || doc.category !== "Facture fournisseur") return [];

  const ht = parseAmount(doc.fields?.montantHT?.value);
  let tva = parseAmount(doc.fields?.montantTVA?.value);
  let ttc = parseAmount(doc.fields?.montantTTC?.value);

  if (ttc === 0 && ht > 0 && tva > 0) ttc = ht + tva;
  if (tva === 0 && ttc > 0 && ht > 0) tva = ttc - ht;

  const piece = doc.fields?.numFacture?.value || doc.fileName;
  const date = doc.fields?.dateFacture?.value || "";
  const libelle = client?.name || doc.fields?.fournisseur?.value || "Fournisseur";

  const lines = [
    { journal: mapping.journal, piece, date, compte: mapping.debitHT, libelle: `${libelle} — achats`, debit: ht, credit: 0 }
  ];
  if (tva > 0) {
    lines.push({ journal: mapping.journal, piece, date, compte: mapping.debitTVA, libelle: "TVA récupérable", debit: tva, credit: 0 });
  }
  lines.push({ journal: mapping.journal, piece, date, compte: mapping.creditTTC, libelle, debit: 0, credit: ttc || ht + tva });

  return lines;
}

export function exportToSageBob(documents, clientsById, customMapping, filenameSuffix = "") {
  const header = ["Journal", "Piece", "Date", "Compte", "Libelle", "Debit", "Credit"];
  const rows = [header];

  documents.forEach((doc) => {
    const client = clientsById[doc.clientId];
    const lines = buildJournalLines(doc, client, customMapping);
    lines.forEach((l) => {
      rows.push([l.journal, l.piece, l.date, l.compte, l.libelle, formatAmount(l.debit), formatAmount(l.credit)]);
    });
  });

  const csv = rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";")).join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `comptaflow-sage-bob${filenameSuffix ? "-" + filenameSuffix : ""}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  return rows.length - 1; // nombre de lignes d'écriture générées
}
