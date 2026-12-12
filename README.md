# NEON RIFT

Öffne **index.html** im Browser und klicke auf **Demo starten**. Die Datei enthält die Grafik und den kompletten Stereotrack. Sie läuft offline und lässt sich einzeln weitergeben.

**Leertaste** pausiert die Demo oder setzt sie fort. **F** schaltet das Vollbild um und **M** den Ton. Die Maus blendet die Zeitleiste ein.

## Die fünf Teile

| Ab Sekunde | Effekt |
| ---: | --- |
| 0 | Chromlogo, Sonnenuntergang, Vektoren und Sinuslauftext |
| 19,2 | Flug durch einen Tunnel mit rotierendem Ikosaeder |
| 38,4 | 5.376 Lichtpunkte auf einem verformbaren Torusknoten vor einem Plasma |
| 57,6 | Schachbrettball, Farbbalken und Grüße an die Szene |
| 76,8 | Sternenflug, Drahtgitterwürfel mit Leuchtspur und Abspann |

Die Audiozeit steuert die Animation. Jeder Teil dauert acht Takte bei 100 BPM. Die Synthesizer und das Schlagzeug entstehen im Quellcode aus Oszillatoren, gefiltertem Rauschen und Hüllkurven.

## Zum Ändern

Bearbeite die Grafik in `src/demo.html`. Diese Fassung lädt den Track aus dem übergeordneten Ordner. Mit Node.js erzeugt `node src/build.cjs` im Projektordner eine neue eigenständige `index.html`.

Für Änderungen an der Musik bearbeite `src/music.cjs`. Mit Node.js und FFmpeg erzeugt `node src/music.cjs` die MP3 neu. Führe anschließend den HTML-Build erneut aus.

Für den optionalen Videoexport benötigt `node src/export.cjs` zusätzlich Google Chrome und das Node-Paket `playwright-core`. Der Export überschreibt `Neon Rift.mp4` und rendert 4.800 Bilder in 1280 × 720 mit 50 Bildern pro Sekunde.

## Entstehung

GPT 6.3 Astra hat die Demo in weniger als 10 Minuten aus einem einzigen Prompt erstellt, ohne Nachbesserung. Den Prompt und die Geschichte dazu gibt es im Blogbeitrag: <https://dragonito.net/blog/neon-rift-demoszene-ki>

Das exportierte Video liegt wegen seiner Größe nicht im Repository.

## Lizenz

[MIT](LICENSE)
