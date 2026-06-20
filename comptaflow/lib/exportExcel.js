// Génère un vrai fichier .xlsx (SheetJS) et déclenche le téléchargement navigateur.

export async function exportToExcel(documents, clientsById, filenameSuffix = "") {
  const XLSX = await import("xlsx");

  const rows = documents.map((doc) => ({
    Client: clientsById[doc.clientId]?.name || "—",
    ICE_Client: clientsById[doc.clientId]?.ice || "",
    Categorie: doc.category,
    Fichier: doc.fileName,
    Fournisseur: doc.fields?.fournisseur?.value || "",
    ICE_Fournisseur: doc.fields?.ice?.value || "",
    N_Facture: doc.fields?.numFacture?.value || "",
    Date: doc.fields?.dateFacture?.value || "",
    Montant_HT: doc.fields?.montantHT?.value || "",
    Taux_TVA: doc.fields?.tvaTaux?.value || "",
    Montant_TVA: doc.fields?.montantTVA?.value || "",
    Montant_TTC: doc.fields?.montantTTC?.value || "",
    Mode_Paiement: doc.fields?.modePaiement?.value || "",
    Statut: doc.status
  }));

  const sheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Documents");

  const filename = `comptaflow-export${filenameSuffix ? "-" + filenameSuffix : ""}.xlsx`;
  XLSX.writeFile(workbook, filename);
}
