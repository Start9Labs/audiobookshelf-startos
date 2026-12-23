import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.0.1:0',
  releaseNotes: {
    en_US: `Updated Audiobookshelf to 3.0.1.

- Batch scan and batch quick match now check that the user can access the selected items
- Updated Chinese, Czech, French, German, Romanian, Russian and Swedish translations in the web app

[Full release notes](https://github.com/advplyr/audiobookshelf/releases/tag/v3.0.1)`,
    es_ES: `Audiobookshelf actualizado a 3.0.1.

- El escaneo y la búsqueda rápida por lotes ahora comprueban que el usuario puede acceder a los elementos seleccionados
- Traducciones actualizadas de la aplicación web al chino, checo, francés, alemán, rumano, ruso y sueco

[Notas completas de la versión](https://github.com/advplyr/audiobookshelf/releases/tag/v3.0.1)`,
    de_DE: `Audiobookshelf auf 3.0.1 aktualisiert.

- Stapel-Scan und Stapel-Schnellabgleich prüfen jetzt, ob der Nutzer auf die ausgewählten Einträge zugreifen kann
- Aktualisierte Übersetzungen der Web-App für Chinesisch, Tschechisch, Französisch, Deutsch, Rumänisch, Russisch und Schwedisch

[Vollständige Versionshinweise](https://github.com/advplyr/audiobookshelf/releases/tag/v3.0.1)`,
    pl_PL: `Zaktualizowano Audiobookshelf do 3.0.1.

- Zbiorcze skanowanie i zbiorcze szybkie dopasowanie sprawdzają teraz, czy użytkownik ma dostęp do wybranych pozycji
- Zaktualizowane tłumaczenia aplikacji webowej: chińskie, czeskie, francuskie, niemieckie, rumuńskie, rosyjskie i szwedzkie

[Pełne informacje o wydaniu](https://github.com/advplyr/audiobookshelf/releases/tag/v3.0.1)`,
    fr_FR: `Audiobookshelf mis à jour vers 3.0.1.

- L’analyse et la correspondance rapide par lots vérifient désormais que l’utilisateur a accès aux éléments sélectionnés
- Traductions de l’application web mises à jour en chinois, tchèque, français, allemand, roumain, russe et suédois

[Notes de version complètes](https://github.com/advplyr/audiobookshelf/releases/tag/v3.0.1)`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
