// Extraction de texte réelle à partir d'un fichier uploadé.
// - Images (jpg/png/webp) : OCR via Tesseract.js (français), tourne dans le navigateur.
// - PDF "texte" (facture générée numériquement) : extraction native via pdf.js.
// - PDF scanné sans texte intégré : non pris en charge dans cette version (limitation connue,
//   il faudrait rasteriser chaque page en image puis lancer Tesseract dessus — v2).
// Tous les imports sont dynamiques pour rester compatibles avec le rendu serveur de Next.js.

export async function extractText(file, onProgress) {
  if (file.type.startsWith("image/")) {
    return extractFromImage(file, onProgress);
  }
  if (file.type === "application/pdf") {
    return extractFromPdf(file);
  }
  return { text: "", method: "unsupported", warning: "Type de fichier non pris en charge pour l'extraction de texte." };
}

async function extractFromImage(file, onProgress) {
  const Tesseract = (await import("tesseract.js")).default;
  const result = await Tesseract.recognize(file, "fra", {
    logger: (m) => {
      if (onProgress && m.status === "recognizing text") {
        onProgress(Math.round(m.progress * 100));
      }
    }
  });
  return { text: result.data.text || "", method: "ocr" };
}

async function extractFromPdf(file) {
  const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf");
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

  const buffer = await file.arrayBuffer();
  const doc = await pdfjsLib.getDocument({ data: buffer }).promise;

  let fullText = "";
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    fullText += content.items.map((it) => it.str).join(" ") + "\n";
  }

  if (fullText.trim().length < 20) {
    return {
      text: "",
      method: "pdf-scanned-unsupported",
      warning: "PDF scanné sans texte détecté. L'OCR image sur PDF scanné n'est pas encore disponible dans cette version — uploadez plutôt une photo/scan en JPG ou PNG."
    };
  }

  return { text: fullText, method: "pdf-text" };
}
