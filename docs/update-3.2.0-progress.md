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
- [ ] Alle Wetterfelder unabhängig wählbar; Tages-/Wochenkacheln getrennt speichern.
- [ ] ISO-Kalenderwochen, Diagramme, Skalen und Wochen-Wetterkachel.
- [ ] Eigenes Wetter-Dashboard: Aktuell, Tagesverlauf, Vorschau, Trend, Rückblick und Standort.
- [ ] Originalprognosen 14 Tage gewichtet vergleichen; Begrenzungsphasen kennzeichnen.
- [ ] Sonne als belegbarer Einfluss auf Gas-Heizbedarf; bestehende Kälteuntergrenze erhalten.
- [ ] 608PD automatisch als Sonderverbrauch/externen Beitrag erfassen; Schnellwahl der Verwendung.
- [ ] 608PD-Journal zuverlässig öffnen; Ziel, Zeit, Energie und Lücken verständlich zeigen.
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

Noch keine neue Prüfung oder APK für diesen Arbeitsstand abgeschlossen.
Abgeschlossene Teilschritte und Prüfungen werden mit ihrem Commit nachgetragen.
