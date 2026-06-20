"use client";

import { useState } from "react";
import Shell from "@/components/Shell";
import { useStore } from "@/lib/store";

export default function SettingsPage() {
  const accountMapping = useStore((s) => s.accountMapping);
  const updateAccountMapping = useStore((s) => s.updateAccountMapping);
  const resetAccountMapping = useStore((s) => s.resetAccountMapping);
  const resetAllData = useStore((s) => s.resetAllData);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <Shell eyebrow="Configuration" title="Réglages">
      <div className="bg-paperraised border border-paperline rounded-[10px] shadow-card p-6 mb-6">
        <div className="font-display font-bold text-[14.5px] mb-1.5">Mapping comptable (export Sage BOB)</div>
        <div className="text-[12px] text-inkfaint mb-4">
          Comptes utilisés pour générer les écritures débit/crédit à l'export. Modifie-les selon le plan comptable du
          cabinet.
        </div>

        {Object.entries(accountMapping).map(([category, mapping]) => (
          <div key={category} className="border-t border-paperline py-3 first:border-0">
            <div className="text-[12.5px] font-semibold mb-2">{category}</div>
            <div className="grid grid-cols-4 gap-2.5">
              {Object.entries(mapping)
                .filter(([k]) => k !== "journal")
                .map(([k, v]) => (
                  <div key={k}>
                    <label className="text-[10px] text-inkfaint block mb-1 uppercase">{k}</label>
                    <input
                      value={v}
                      onChange={(e) => updateAccountMapping(category, { [k]: e.target.value })}
                      className="border border-paperline rounded-md px-2.5 py-1.5 text-[12px] font-mono w-full"
                    />
                  </div>
                ))}
              <div>
                <label className="text-[10px] text-inkfaint block mb-1 uppercase">journal</label>
                <input
                  value={mapping.journal}
                  onChange={(e) => updateAccountMapping(category, { journal: e.target.value })}
                  className="border border-paperline rounded-md px-2.5 py-1.5 text-[12px] font-mono w-full"
                />
              </div>
            </div>
          </div>
        ))}

        <button onClick={resetAccountMapping} className="mt-4 text-[12px] text-inkfaint underline">
          Réinitialiser le mapping par défaut
        </button>
      </div>

      <div className="bg-paperraised border border-paperline rounded-[10px] shadow-card p-6 mb-6">
        <div className="font-display font-bold text-[14.5px] mb-1.5">Zone danger</div>
        <div className="text-[12px] text-inkfaint mb-4">
          Efface tous les clients, documents et fichiers stockés dans ce navigateur. Irréversible.
        </div>
        {!confirmReset ? (
          <button onClick={() => setConfirmReset(true)} className="border border-red text-red px-4 py-2 rounded-md text-[12.5px] font-semibold">
            Réinitialiser toutes les données
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => {
                resetAllData();
                setConfirmReset(false);
              }}
              className="bg-red text-white px-4 py-2 rounded-md text-[12.5px] font-semibold"
            >
              Confirmer la suppression définitive
            </button>
            <button onClick={() => setConfirmReset(false)} className="px-4 py-2 text-[12.5px] text-inksoft">
              Annuler
            </button>
          </div>
        )}
      </div>

      <div className="bg-paperraised border border-paperline rounded-[10px] shadow-card p-6">
        <div className="font-display font-bold text-[14.5px] mb-1.5">Limites de cette version</div>
        <ul className="text-[12.5px] text-inksoft list-disc pl-5 space-y-1">
          <li>Pas de compte / mot de passe — tout le monde qui ouvre ce navigateur voit les mêmes données.</li>
          <li>Pas de portail client séparé ni de rôles (Administrateur / Manager / Collaborateur) — nécessite une vraie base de données et une authentification côté serveur.</li>
          <li>Les données vivent uniquement dans ce navigateur (localStorage + IndexedDB) — rien n'est synchronisé entre appareils.</li>
          <li>OCR limité aux images ; les PDF scannés sans texte intégré ne sont pas encore pris en charge.</li>
        </ul>
      </div>
    </Shell>
  );
}
