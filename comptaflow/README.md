# ComptaFlow — MVP fonctionnel

Document OS pour cabinets comptables marocains. Cette version tourne **entièrement dans le navigateur**
(métadonnées en `localStorage`, fichiers binaires en `IndexedDB`) — aucune base de données ni serveur requis
pour la tester et la déployer sur Vercel.

## Fonctionnalités réelles

- **Upload réel** (drag & drop) PDF / JPG / PNG / WEBP, stocké en IndexedDB.
- **OCR réel** des images (Tesseract.js, français) + extraction de texte réelle des PDF "texte" (pdf.js).
  - ⚠️ Limite : les PDF **scannés** sans texte intégré ne sont pas encore rasterisés + OCRisés. Pour un scan,
    uploadez-le en JPG/PNG.
- **Classification automatique** par moteur de règles (mots-clés, pas un modèle IA entraîné).
- **Extraction de champs** par expressions régulières (ICE, dates, montants, n° facture, mode de paiement),
  chacun avec un score de confiance heuristique, modifiable manuellement.
- **Détection de doublon** (nom + taille identiques pour un même client) avec choix : garder l'existant,
  importer comme nouvelle version, ou ignorer l'alerte.
- **Kanban Production Center** : 5 colonnes, glisser-déposer réel.
- **Recherche globale** (barre du haut) sur les noms de fichiers, le texte OCR, les champs extraits et les clients.
- **Centre de notifications** basé sur l'historique réel des documents.
- **Mode sombre / clair** persistant.
- **Aperçu intégré** des documents (image ou PDF) directement depuis la liste.
- **Corbeille avec rétention 30 jours** : suppression douce uniquement, restauration possible, purge automatique
  après 30 jours, aucune suppression définitive manuelle depuis l'interface (conforme au cahier des charges).
- **Archives** organisées automatiquement par Client → Année → Mois → Catégorie.
- **Journal d'audit** listant tous les événements (upload, OCR, validation, suppression, restauration…).
- **Réglages** : mapping comptable Sage BOB éditable par catégorie, réinitialisation des données.
- **Export réel** :
  - Excel (`.xlsx`, SheetJS).
  - Sage BOB (`.csv`), écritures débit/crédit équilibrées (factures fournisseur pour l'instant).
- **Dashboard** avec KPIs calculés sur les vraies données.

## Ce qui nécessite un vrai backend (volontairement absent de ce MVP)

Ces points sont **impossibles à faire correctement sans base de données + authentification serveur** —
les ajouter sans backend donnerait une fausse impression de sécurité :

- Authentification / comptes utilisateurs.
- Rôles (Administrateur / Manager / Collaborateur / Client) avec permissions réelles.
- Portail client séparé (un client ne doit voir que ses propres documents — impossible à garantir côté navigateur seul).
- Synchronisation multi-appareils / multi-utilisateurs (chaque navigateur a ses propres données).

→ Étape suivante naturelle : brancher Supabase (Postgres + Auth + Storage) à la place de localStorage/IndexedDB.
Dites-le moi si vous voulez que je fasse cette migration.

## Lancer en local

\`\`\`bash
npm install
npm run dev
\`\`\`

Ouvrez http://localhost:3000

## Déployer sur Vercel

1. Poussez ce dépôt sur GitHub (voir commandes ci-dessous).
2. Sur vercel.com → "Add New Project" → importez le repo.
3. Aucune variable d'environnement requise.
4. Déployez.

\`\`\`bash
git init && git add . && git commit -m "ComptaFlow MVP"
git branch -M main
git remote add origin https://github.com/TON_USER/comptaflow.git
git push -u origin main
\`\`\`
