// Détection de doublon basique : même nom de fichier + même taille parmi les documents actifs
// (hors corbeille) du même client. Suffisant pour attraper les imports répétés par erreur.
export function findDuplicate(existingDocs, file, clientId) {
  return (
    existingDocs.find(
      (d) =>
        d.status !== "deleted" &&
        d.clientId === (clientId || null) &&
        d.fileName.toLowerCase() === file.name.toLowerCase() &&
        d.sizeBytes === file.size
    ) || null
  );
}
