import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2.39.0:0',
  releaseNotes: {
    en_US: `Updated Audiobookshelf to 2.39.0.

**Fixes**

- Server crashes during quick match, when adding a book already in a collection, and on invalid share or cover-search requests
- Uploads no longer report success for a file that was not written or silently replace an existing file

**Security**

- Collections, playlists and series no longer expose items from libraries a user cannot access
- Non-admin users can no longer sync another user's playback session
- Failed logins now share one server-wide limit, and failed password changes are limited per user

[Full release notes](https://github.com/advplyr/audiobookshelf/releases/tag/v2.39.0)`,
    es_ES: `Audiobookshelf actualizado a 2.39.0.

**Correcciones**

- Caídas del servidor durante la coincidencia rápida, al añadir un libro que ya está en una colección y ante solicitudes inválidas de compartición o búsqueda de portadas
- Las subidas ya no informan de éxito para un archivo que no se escribió ni reemplazan en silencio un archivo existente

**Seguridad**

- Las colecciones, listas de reproducción y series ya no muestran elementos de bibliotecas a las que el usuario no tiene acceso
- Los usuarios no administradores ya no pueden sincronizar la sesión de reproducción de otro usuario
- Los inicios de sesión fallidos comparten ahora un único límite para todo el servidor, y los cambios de contraseña fallidos se limitan por usuario

[Notas completas de la versión](https://github.com/advplyr/audiobookshelf/releases/tag/v2.39.0)`,
    de_DE: `Audiobookshelf auf 2.39.0 aktualisiert.

**Fehlerbehebungen**

- Serverabstürze beim Schnellabgleich, beim Hinzufügen eines Buches, das bereits in einer Sammlung ist, und bei ungültigen Freigabe- oder Coversuche-Anfragen
- Uploads melden keinen Erfolg mehr für eine nicht geschriebene Datei und ersetzen keine vorhandene Datei mehr stillschweigend

**Sicherheit**

- Sammlungen, Wiedergabelisten und Serien zeigen keine Elemente aus Bibliotheken mehr, auf die ein Nutzer keinen Zugriff hat
- Nutzer ohne Adminrechte können die Wiedergabesitzung eines anderen Nutzers nicht mehr synchronisieren
- Fehlgeschlagene Anmeldungen teilen sich nun ein serverweites Limit, fehlgeschlagene Passwortänderungen werden pro Nutzer begrenzt

[Vollständige Versionshinweise](https://github.com/advplyr/audiobookshelf/releases/tag/v2.39.0)`,
    pl_PL: `Zaktualizowano Audiobookshelf do 2.39.0.

**Poprawki**

- Awarie serwera podczas szybkiego dopasowania, przy dodawaniu książki, która jest już w kolekcji, oraz przy nieprawidłowych żądaniach udostępniania lub wyszukiwania okładek
- Przesyłanie nie zgłasza już sukcesu dla niezapisanego pliku ani nie zastępuje po cichu istniejącego pliku

**Bezpieczeństwo**

- Kolekcje, playlisty i serie nie pokazują już elementów z bibliotek, do których użytkownik nie ma dostępu
- Użytkownicy bez uprawnień administratora nie mogą już synchronizować sesji odtwarzania innego użytkownika
- Nieudane logowania mają teraz jeden wspólny limit dla całego serwera, a nieudane zmiany hasła są ograniczane dla każdego użytkownika

[Pełne informacje o wydaniu](https://github.com/advplyr/audiobookshelf/releases/tag/v2.39.0)`,
    fr_FR: `Audiobookshelf mis à jour vers 2.39.0.

**Correctifs**

- Plantages du serveur lors de la correspondance rapide, lors de l’ajout d’un livre déjà présent dans une collection et sur des requêtes de partage ou de recherche de couverture invalides
- Les téléversements ne signalent plus de succès pour un fichier non écrit et ne remplacent plus silencieusement un fichier existant

**Sécurité**

- Les collections, listes de lecture et séries n’exposent plus d’éléments de bibliothèques auxquelles l’utilisateur n’a pas accès
- Les utilisateurs non administrateurs ne peuvent plus synchroniser la session de lecture d’un autre utilisateur
- Les échecs de connexion partagent désormais une limite unique pour tout le serveur, et les échecs de changement de mot de passe sont limités par utilisateur

[Notes de version complètes](https://github.com/advplyr/audiobookshelf/releases/tag/v2.39.0)`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
