# Sammelupdate 3.2.0 – Arbeitsstand

## Freigabe und Ausgangspunkt

Am 30.11.2026 hat Tim den vollständig vorgelegten Gesamtumfang ausdrücklich
zur Umsetzung, zum APK-Bau und zur Veröffentlichung freigegeben:
„Ich nehme einmal das komplette Programm, bitte bauen und veröffentlichen.“
Die Freigabe gilt für alle unten genannten Punkte einschließlich passender
Prüfungen, bestehender Updatesignatur und Veröffentlichung. Keine erneute
Teilfreigabe nötig. Ausgangspunkt: 3.1.6, versionCode 97; main
`92d9df16a65a28a92fc73816b1ccfa916d643a25`.

Vorbereitungsbranch: `prepare/3.2.0-20261130`.
Geplante Version: 3.2.0, versionCode 98. Paket bleibt `de.wattpit.app`.

## Vollständiger Umfang

- [ ] Aufstellung/Wetterort getrennt; gespeichertes Solarwissen und Verbrauchsprofile erhalten.
- [ ] Bestätigter Standort ohne Ablaufdatum, Radius und tolerante Orts-/Wetterlücken.
- [ ] Frische Standortanfrage der Zentrale an ausdrücklich freigegebene Anzeigen.
- [ ] Echte PV-Eingangsspannung über vollständige Datenkette.
- [ ] Wettermodellmix mit verfügbarem Mittel und Modellspanne.
- [x] Tages- und Wocheninhalte unabhängig wählbar und je Kachel gespeichert.
- [ ] ISO-Kalenderwochen, Diagramme, Skalen und Wochen-Wetterkachel.
- [x] Eigenes Wetter-Dashboard: Aktuell, Tagesverlauf, Vorschau, Trend, Rückblick und Standort.
- [ ] Originalprognosen 14 Tage gewichtet vergleichen; Begrenzungsphasen kennzeichnen.
- [ ] Sonne als belegbarer Einfluss auf Gas-Heizbedarf; bestehende Kälteuntergrenze erhalten.
- [ ] 608PD automatisch als Sonderverbrauch/externen Beitrag erfassen; Schnellwahl der Verwendung.
- [x] 608PD-Journal zuverlässig öffnen; Ziel, Zeit, Energie und Lücken verständlich zeigen.
- [ ] Geeignete lokale Netzführung bei VPN und konkrete Verbindungsdiagnose.
- [ ] Migration, passende Regressionen, native/Browser-Prüfungen, Anleitung/README und aktuelle Bilder.
- [ ] Vollständige GitHub-Prüfung, signierte APK, Veröffentlichung und drei neueste Releases.

## Schutz bestehender Daten und Laufzeitgrenzen

Messarchive, Lernhistorie, Journal, Profile, Schlüssel, Kopplungen und persönliche
Layouts bleiben erhalten. Zentrale sammelt/synchronisiert Grundlagen; Lernen
und Prognosen bleiben auf Anzeigen beziehungsweise im eigenständigen Betrieb.
Fehlende Werte bleiben unbekannt oder ausdrücklich geschätzt. Softwareprüfungen
belegen keine realen Funk-, GPS-, WLAN- oder Laufzeittests an Tims Handys.

## Prüfprotokoll

### 01.12.2026 – Wetterort, Aufstellung und Lernmodell

- Der Wetterortwechsel erhält die Anlagenaufstellung (Commit `8b80bf6`).
- Der gespeicherte Verbrauch wird an die Anlagenhardware gebunden. Bei Orts-
  oder Winkeländerungen werden Verbrauchsprofile und übertragbare Solarfaktoren
  weiterverwendet, bisherige Kalibrierungen je Aufstellung gespeichert und das
  vorherige Speicherformat bei kompatibler Anlage übernommen.
- 395 JavaScript-Tests und der Chromium-Test für Neustart, gespeichertes Modell,
  veraltete Messwerte und Anlagenwechsel bestanden. Der Browsertest verwendet
  eine feste lokale Uhrzeit vor dem Sonnenuntergang.
- Weitere Punkte der Umfangsliste, vollständige Release-Prüfung, APK-Bau und
  Veröffentlichung stehen aus.

### 01.12.2026 – PV-Eingangsspannung je Solarladeregler

- Die PV-Kachel verwendet die Messung des zugeordneten Reglers und deren
  Zeitstempel. Ein separat eingestellter Lastausgang kann die Messung nicht mehr
  überschreiben. Der Kachelhinweis nennt den Regler.
- Chromium prüft zwei Regler, Zuordnung ohne paralleles BLE-Telegramm und
  abgelaufene Messwerte. 395 JavaScript-Tests bestanden. Der native JVM-/LAN-Lauf
  zum Vorbereitungsschritt `baefa5f` meldete 493 bestandene Einzelprüfungen.
  Der Registerabruf am physischen SmartSolar bleibt praktisch zu prüfen.
- Der ältere Dashboard-Live-Browsertest erwartet bei einem Verlaufsfehler einen
  anderen Hinweis als das vorhandene Dashboard ausgibt. Der Fehler war auch mit
  dem bisherigen Test reproduzierbar. Die neue PV-Regression wurde im
  erfolgreichen Chromium-Lauf separat geprüft.

### 01.12.2026 – 608PD-Journal

- Das geöffnete Journal hat Abrufvorrang und startet mit allen gespeicherten
  Ladern. Anzeige und Cache unterscheiden Lader und Zeitraum. Vorhandene
  Vorgänge bleiben während der Aktualisierung sichtbar.
- Die Sitzung zeigt das Ziel laut damaligem Laderprofil, Zeit, beobachtete Wh
  und Messlücken. Fehlende Daten und Abruffehler werden ausdrücklich angezeigt.
- Chromium mit simuliertem Android-Abruf prüft Fokus, Zeitraumwechsel,
  gespeicherte Messwerte, Ladeziel und Verbindungsfehler. Keine 608PD-Hardwareprüfung.

### 01.12.2026 – Tageswetter und Kalenderwochen

- Die Tagesvorschau zeigt standardmäßig Tiefst- und Höchsttemperatur.
  Im Kacheleditor lassen sich Wetterwerte, Symbole, Solar- und Akkubalken
  für diese Kachel einzeln wählen. Die Detailansicht zeigt die Wetterwerte
  einschließlich Bewölkung, Niederschlag, Wind und Böen.
- Die native Wetterantwort speichert Regen, Windmaximum und Böenmaximum
  getrennt. Das Wolkenmittel setzt einen vollständigen lokalen Tag voraus.
- Der vorhandene EC46-Dialog zeigt wischbare ISO-Kalenderwochen mit
  vergleichbaren Skalen und Abdeckung. Einzelne Wochenwerte bleiben ohne
  Anbietergrundlage unbekannt. Die frei platzierbare Wochenkachel,
  Modellmix und getrennte Wochenkonfiguration stehen noch aus.
- 396 JavaScript-Tests, Archiv-/Wetter-Vertragstest mit der 25-Stunden-Nacht
  und Chromium für Kacheleditor, Tageswerte und Trend bestanden.

### 01.12.2026 – Bestätigter Wetterort und Verbindungsdiagnose

- Gas- und Solarvorschau behalten den bestätigten Ort bei. Das GPS des
  erfassenden Handys zeichnet tatsächliche Aufenthalte unabhängig davon auf.
  Ein frischer Fix außerhalb des einstellbaren Radius (Vorgabe 10 km) wird
  in Gas/Wasser zum Bestätigen angeboten. Alte Fixes können keinen Ortswechsel
  auslösen. Die Standortanfrage an Anzeigehandys steht noch aus.
- Bei aktivem VPN wählt der lokale Abruf, sofern Android es erlaubt, für
  eine direkt erreichbare Zentraladresse eine passende WLAN-Route. Die
  Fehlermeldung unterscheidet fehlende WLAN-Route, abgelehnte Bindung und
  fehlende Antwort über das WLAN. VPN-Schnittstellen werden aus der lokalen
  Einladung herausgefiltert, soweit Android sie der App meldet.
- Die Android-Konfigurationsprüfung erhält die Auswahl der Tageswetterfelder
  auch beim Speichern und Wiederherstellen eines Dashboards.
- JVM-Ort/Wetter (49 Einzelprüfungen), nativer JSON-Transfer und
  Konfigurationsprüfung bestanden. Der JVM-LAN-Lauf prüfte den bestehenden
  Datenabgleich. Android-VPN und GPS-Empfang am realen Gerät bleiben
  Praxisprüfungen.

### 01.12.2026 – Wetter-Dashboard

- Das Menü enthält den neuen Bereich Wetter mit sechs frei platzierbaren
  Kacheln für aktuelles Modellwetter, Tagesverlauf, Tagesvorschau, Wochen,
  14 Kalendertage Rückblick und Standort. Vorhandene Dashboards und Kurzwahlen
  werden übernommen. Tages- und Wocheninhalte werden je Kachel gespeichert.
- Das Wetterpaket enthält kompakte Stundenfelder rund um den aktuellen Tag.
  Fehlende Messwerte und Modellfelder bleiben offen. Der Rückblick öffnet
  vorhandene Regler- und SmartShunt-Werte. Der Vergleich mit den ursprünglich
  ausgegebenen Prognosen samt Abregelung steht weiterhin aus.
- 396 JavaScript-Tests, Chromium für alle sechs Kacheln und getrennte Auswahl,
  native Konfigurationsprüfung und Stunden-Vertragstest bestanden.

### 01.12.2026 – Baukandidat 3.2.0

- Die Wetter- und Solarvorschau enthält vorhandene Modellmittel und Spannen.
  Für kurze, einzelne Lücken bleiben gekennzeichnete Schätzungen möglich.
- Die Anzeige archiviert erstmals die tatsächlich ausgegebenen Prognosen.
  Der 14-Tage-Vergleich für einen Regler zeigt Vorlauf, Abweichung und beobachtete
  Begrenzung. Frühere Tage füllen sich mit den ab dem Update gespeicherten Werten.
- Anfragen an freigegebene Anzeigehandys erfordern einen frischen Fix im
  Vordergrund und eine Ortsbestätigung am Hauptgerät. Der Schalter gilt pro Verbund.
- 608PD-Vorgänge werden als Sondernutzungsfenster berücksichtigt. Die
  gemessene Akkuseitenenergie steht getrennt nach Einsatz im Journal.
- Sonneneinfluss beim Gaslernen setzt ausreichend belegte Flaschenabschnitte
  und eine Verbesserung im Vergleichstest voraus. Der bisherige Mindestbedarf
  bei Kälte gilt weiter. Neue Gasprognosen beeinflussen den Restvorrat
  zeitanteilig ab ihrer Ausgabe, soweit historisches Ortswetter fehlt.
- 399 JavaScript-Tests und gezielte Chromium-Prüfungen bestanden. Das
  ursprüngliche Updatesignierzertifikat der Sicherung ist geprüft. Die
  vollständige Freigabeprüfung und die Veröffentlichung folgen auf diesem
  Stand. Praktische Hardwareprüfungen stehen aus.

## Veröffentlichung am 01.12.2026

AutarPie 3.2.0 (versionCode 98) ist veröffentlicht. Der vollständige
Freigabelauf 46626205882 für `43ca3af` war in allen sieben Jobs erfolgreich.
Der Veröffentlichungslauf 46628056974 stellte die signierte APK, die
Prüfsumme und die WohnPit-Übernahmehilfe bereit. Der öffentliche Download
stimmt mit der lokal signierten APK überein. Veröffentlicht sind v3.2.0,
v3.1.6 und v3.1.5. Praxisprüfungen an Tims Geräten stehen aus.

[Release 3.2.0](https://github.com/Tim-Gurke/AutarPie/releases/tag/v3.2.0)
