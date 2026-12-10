import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2.38.0:1',
  releaseNotes: {
    en_US:
      'Audiobookshelf can use StartOS shared volumes. Give it access to a volume in StartOS and the volume appears in Audiobookshelf under /mnt/volumes, by name, ready to add as a library folder; with read/write access, uploads and podcast downloads can go there too. If you rename a volume, existing libraries keep their folders. Requires StartOS 0.4.3 or later. StartOS backups omit Audiobookshelf’s cached images, log history, and temporary streaming files.',
    es_ES:
      'Audiobookshelf puede usar los volúmenes compartidos de StartOS. Dale acceso a un volumen en StartOS y aparecerá en Audiobookshelf en /mnt/volumes, con su nombre, listo para añadirlo como carpeta de una biblioteca; con acceso de lectura/escritura, las subidas y las descargas de pódcasts también pueden ir allí. Si cambias el nombre de un volumen, las bibliotecas existentes conservan sus carpetas. Requiere StartOS 0.4.3 o posterior. Las copias de seguridad de StartOS no incluyen la caché de imágenes, el historial de registros ni los archivos temporales de streaming de Audiobookshelf.',
    de_DE:
      'Audiobookshelf kann geteilte StartOS-Volumes nutzen. Geben Sie ihm in StartOS Zugriff auf ein Volume, dann erscheint es in Audiobookshelf unter /mnt/volumes mit seinem Namen und kann als Bibliotheksordner hinzugefügt werden; mit Lese-/Schreibzugriff können auch Uploads und Podcast-Downloads dort landen. Wenn Sie ein Volume umbenennen, behalten vorhandene Bibliotheken ihre Ordner. Erfordert StartOS 0.4.3 oder neuer. StartOS-Backups enthalten keine zwischengespeicherten Bilder, früheren Protokolle oder temporären Streaming-Dateien von Audiobookshelf.',
    pl_PL:
      'Audiobookshelf może korzystać z woluminów współdzielonych StartOS. Przyznaj mu dostęp do woluminu w StartOS, a pojawi się on w Audiobookshelf w /mnt/volumes pod swoją nazwą, gotowy do dodania jako folder biblioteki; z dostępem do odczytu i zapisu mogą tam trafiać także przesyłane pliki i pobierane podcasty. Jeśli zmienisz nazwę woluminu, istniejące biblioteki zachowają swoje foldery. Wymaga StartOS 0.4.3 lub nowszego. Kopie zapasowe StartOS nie obejmują obrazów z pamięci podręcznej, historii dzienników ani tymczasowych plików strumieniowania Audiobookshelf.',
    fr_FR:
      'Audiobookshelf peut utiliser les volumes partagés de StartOS. Donnez-lui accès à un volume dans StartOS et il apparaît dans Audiobookshelf sous /mnt/volumes, sous son nom, prêt à être ajouté comme dossier de bibliothèque ; avec un accès en lecture/écriture, les téléversements et les téléchargements de podcasts peuvent aussi y aller. Si vous renommez un volume, les bibliothèques existantes conservent leurs dossiers. Nécessite StartOS 0.4.3 ou ultérieur. Les sauvegardes StartOS n’incluent ni les images mises en cache, ni l’historique des journaux, ni les fichiers temporaires de streaming d’Audiobookshelf.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
