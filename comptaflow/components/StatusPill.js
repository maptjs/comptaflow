const STYLES = {
  received: "bg-paperline text-inksoft",
  ocr_processed: "bg-ochresoft text-ochre",
  needs_review: "bg-redsoft text-red",
  validated: "bg-greensoft text-green",
  archived: "bg-paper text-inkfaint"
};

const LABELS = {
  received: "Reçu",
  ocr_processed: "OCR traité",
  needs_review: "À revoir",
  validated: "Validé",
  archived: "Archivé"
};

export default function StatusPill({ status }) {
  return (
    <span className={`text-[10.5px] font-mono px-2 py-0.5 rounded-full ${STYLES[status] || STYLES.received}`}>
      {LABELS[status] || status}
    </span>
  );
}
