// Moteur de classification par mots-clés + extraction de champs par expressions régulières.
// IMPORTANT : ceci est un moteur basé sur des règles, pas un modèle IA entraîné.
// Les "scores de confiance" sont des heuristiques (force du signal trouvé), pas des probabilités calibrées.
// A améliorer plus tard avec un vrai modèle si besoin de plus de précision.

const CATEGORY_RULES = [
  {
    category: "Facture fournisseur",
    keywords: ["facture", "fournisseur", "ice", "tva", "doit", "montant ht"],
    weight: 1
  },
  {
    category: "Facture client",
    keywords: ["facture", "client", "vente", "doit", "echeance"],
    weight: 0.9
  },
  {
    category: "Relevé bancaire",
    keywords: ["releve", "solde", "compte bancaire", "banque", "operation", "rib"],
    weight: 1
  },
  {
    category: "Contrat",
    keywords: ["contrat", "entre les soussignes", "clause", "duree du contrat", "bailleur", "locataire"],
    weight: 1
  },
  {
    category: "Bon de commande",
    keywords: ["bon de commande", "commande n", "livraison prevue"],
    weight: 1
  },
  {
    category: "Bon de livraison",
    keywords: ["bon de livraison", "livre par", "quantite livree", "bl n"],
    weight: 1
  },
  {
    category: "Document d'identité",
    keywords: ["carte nationale", "cin", "passeport", "date de naissance", "lieu de naissance"],
    weight: 1
  },
  {
    category: "Document fiscal",
    keywords: ["declaration", "impot", "direction generale des impots", "dgi", "ir", "is"],
    weight: 1
  },
  {
    category: "Document administratif",
    keywords: ["attestation", "certificat", "registre de commerce", "patente"],
    weight: 0.8
  }
];

function normalize(text) {
  return (text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, ""); // retire les accents pour matcher plus robustement
}

export function classifyDocument(rawText) {
  const text = normalize(rawText);
  if (!text || text.trim().length < 5) {
    return { category: "Autre document", confidence: 0 };
  }

  let best = { category: "Autre document", confidence: 0 };

  for (const rule of CATEGORY_RULES) {
    const matched = rule.keywords.filter((kw) => text.includes(normalize(kw)));
    if (matched.length === 0) continue;
    const ratio = matched.length / rule.keywords.length;
    const confidence = Math.round(Math.min(0.99, ratio * rule.weight + 0.45) * 100);
    if (confidence > best.confidence) {
      best = { category: rule.category, confidence };
    }
  }

  return best;
}

// Extraction heuristique de champs structurés à partir du texte OCR/PDF.
// Chaque champ retourne { value, confidence } où confidence reflète la clarté du motif trouvé.
export function extractFields(rawText) {
  const text = rawText || "";

  const iceMatch = text.match(/\b\d{15}\b/);
  const dateMatch = text.match(/\b([0-3]?\d)[\/\-.]([01]?\d)[\/\-.](20\d{2})\b/);
  const invoiceMatch = text.match(/(?:facture|fa|n°\s*facture)[\s:°n-]*([a-z0-9\-\/]{3,20})/i);
  const ttcMatch = text.match(/(?:ttc|total ttc)[^\d]{0,15}([\d\s.,]{3,15})/i);
  const htMatch = text.match(/(?:ht|total ht|montant ht)[^\d]{0,15}([\d\s.,]{3,15})/i);
  const tvaRateMatch = text.match(/\b(7|10|14|20)\s?%/);
  const tvaAmountMatch = text.match(/tva[^\d]{0,15}([\d\s.,]{3,15})/i);
  const paymentMatch = text.match(/(virement|cheque|chèque|espece|espèces|traite|carte bancaire)/i);
  const supplierMatch = text.match(/^([A-Z][A-Z\s&'-]{4,40}(?:SARL|SA|SAS|ETS|GROUP)?)/m);

  const field = (match, group = 1, conf = 90) =>
    match ? { value: match[group].trim(), confidence: conf } : { value: "", confidence: 0 };

  return {
    fournisseur: supplierMatch ? { value: supplierMatch[1].trim(), confidence: 75 } : { value: "", confidence: 0 },
    ice: field(iceMatch, 0, 95),
    numFacture: field(invoiceMatch, 1, 80),
    dateFacture: dateMatch
      ? { value: `${dateMatch[1]}/${dateMatch[2]}/${dateMatch[3]}`, confidence: 92 }
      : { value: "", confidence: 0 },
    montantHT: field(htMatch, 1, 85),
    tvaTaux: tvaRateMatch ? { value: `${tvaRateMatch[1]}%`, confidence: 88 } : { value: "20%", confidence: 40 },
    montantTVA: field(tvaAmountMatch, 1, 80),
    montantTTC: field(ttcMatch, 1, 90),
    modePaiement: paymentMatch ? { value: paymentMatch[1], confidence: 70 } : { value: "", confidence: 0 }
  };
}

// Mapping comptable par défaut, utilisé pour générer les écritures à l'export (Sage BOB).
// A personnaliser plus tard par cabinet / par client dans les Réglages.
export const DEFAULT_ACCOUNT_MAPPING = {
  "Facture fournisseur": { debitHT: "6111", debitTVA: "34552", creditTTC: "4411", journal: "ACH" },
  "Facture client": { debitTTC: "3421", creditHT: "7111", creditTVA: "4455", journal: "VTE" },
  "Relevé bancaire": { debit: "5141", credit: "5141", journal: "BNQ" }
};
