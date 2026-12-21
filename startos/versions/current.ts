import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.0.0:0',
  releaseNotes: {
    en_US: `Updated Audiobookshelf to 3.0.0.

**Breaking change**

- Legacy user API tokens no longer work. Apps and scripts that authenticate with one must switch to an API key, created under Settings → API Keys. StartOS service integrations already use an API key and are not affected.

**New web app**

- Redesigned web interface with a unified e-reader, a new mini and fullscreen player, and light and black themes
- More mobile-friendly, with better keyboard navigation and screen-reader support
- Bookmarked links to pages of the previous web app redirect to the matching new pages

**Fixes and security**

- Live updates are sent only to users who can access the item
- Non-root users can no longer delete root API keys
- Playback sync checks that the user can access the item's library
- Fixed a server crash on logout with an invalid cookie

[Full release notes](https://github.com/advplyr/audiobookshelf/releases/tag/v3.0.0)`,
    es_ES: `Audiobookshelf actualizado a 3.0.0.

**Cambio incompatible**

- Los tokens de API de usuario heredados ya no funcionan. Las aplicaciones y scripts que se autentican con uno deben usar una clave de API, creada en Ajustes → Claves de API. Las integraciones de servicios de StartOS ya usan una clave de API y no se ven afectadas.

**Nueva aplicación web**

- Interfaz web rediseñada con un lector de libros electrónicos unificado, un nuevo minirreproductor y reproductor a pantalla completa, y temas claro y negro
- Mejor adaptada a móviles, con mejor navegación por teclado y compatibilidad con lectores de pantalla
- Los enlaces guardados a páginas de la aplicación web anterior redirigen a las páginas nuevas correspondientes

**Correcciones y seguridad**

- Las actualizaciones en vivo se envían solo a los usuarios que pueden acceder al elemento
- Los usuarios que no son root ya no pueden eliminar las claves de API de root
- La sincronización de reproducción comprueba que el usuario puede acceder a la biblioteca del elemento
- Corregida una caída del servidor al cerrar sesión con una cookie no válida

[Notas completas de la versión](https://github.com/advplyr/audiobookshelf/releases/tag/v3.0.0)`,
    de_DE: `Audiobookshelf auf 3.0.0 aktualisiert.

**Inkompatible Änderung**

- Alte Benutzer-API-Token funktionieren nicht mehr. Apps und Skripte, die sich damit anmelden, müssen auf einen API-Schlüssel umstellen, der unter Einstellungen → API-Schlüssel erstellt wird. StartOS-Dienstintegrationen verwenden bereits einen API-Schlüssel und sind nicht betroffen.

**Neue Web-App**

- Neu gestaltete Weboberfläche mit einem einheitlichen E-Reader, einem neuen Mini- und Vollbild-Player sowie hellem und schwarzem Design
- Besser für Mobilgeräte geeignet, mit verbesserter Tastaturnavigation und Screenreader-Unterstützung
- Gespeicherte Links zu Seiten der bisherigen Web-App leiten auf die entsprechenden neuen Seiten weiter

**Fehlerbehebungen und Sicherheit**

- Live-Aktualisierungen gehen nur an Nutzer, die auf den Eintrag zugreifen können
- Nutzer ohne Root-Rechte können keine API-Schlüssel von Root mehr löschen
- Die Wiedergabesynchronisierung prüft, ob der Nutzer auf die Bibliothek des Eintrags zugreifen kann
- Serverabsturz beim Abmelden mit ungültigem Cookie behoben

[Vollständige Versionshinweise](https://github.com/advplyr/audiobookshelf/releases/tag/v3.0.0)`,
    pl_PL: `Zaktualizowano Audiobookshelf do 3.0.0.

**Zmiana niezgodna wstecz**

- Starsze tokeny API użytkowników przestały działać. Aplikacje i skrypty, które się nimi uwierzytelniają, muszą przejść na klucz API utworzony w Ustawienia → Klucze API. Integracje usług StartOS już korzystają z klucza API i nie są objęte tą zmianą.

**Nowa aplikacja webowa**

- Przeprojektowany interfejs z ujednoliconym czytnikiem e-booków, nowym miniodtwarzaczem i odtwarzaczem pełnoekranowym oraz motywem jasnym i czarnym
- Lepiej dostosowany do urządzeń mobilnych, z lepszą nawigacją klawiaturą i obsługą czytników ekranu
- Zapisane linki do stron poprzedniej aplikacji przekierowują do odpowiednich nowych stron

**Poprawki i bezpieczeństwo**

- Aktualizacje na żywo trafiają tylko do użytkowników mających dostęp do danej pozycji
- Użytkownicy inni niż root nie mogą już usuwać kluczy API konta root
- Synchronizacja odtwarzania sprawdza, czy użytkownik ma dostęp do biblioteki danej pozycji
- Naprawiono awarię serwera przy wylogowaniu z nieprawidłowym ciasteczkiem

[Pełne informacje o wydaniu](https://github.com/advplyr/audiobookshelf/releases/tag/v3.0.0)`,
    fr_FR: `Audiobookshelf mis à jour vers 3.0.0.

**Changement incompatible**

- Les anciens jetons d’API utilisateur ne fonctionnent plus. Les applications et scripts qui s’authentifient avec l’un d’eux doivent passer à une clé d’API, créée dans Paramètres → Clés d’API. Les intégrations de services StartOS utilisent déjà une clé d’API et ne sont pas concernées.

**Nouvelle application web**

- Interface web repensée avec une liseuse unifiée, un nouveau mini-lecteur et un lecteur plein écran, et des thèmes clair et noir
- Mieux adaptée au mobile, avec une meilleure navigation au clavier et une meilleure prise en charge des lecteurs d’écran
- Les liens enregistrés vers des pages de l’ancienne application web redirigent vers les nouvelles pages correspondantes

**Correctifs et sécurité**

- Les mises à jour en direct ne sont envoyées qu’aux utilisateurs ayant accès à l’élément
- Les utilisateurs non root ne peuvent plus supprimer les clés d’API de root
- La synchronisation de lecture vérifie que l’utilisateur a accès à la bibliothèque de l’élément
- Correction d’un plantage du serveur à la déconnexion avec un cookie invalide

[Notes de version complètes](https://github.com/advplyr/audiobookshelf/releases/tag/v3.0.0)`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
