# AutarPie 3.3.0 · Fahr-Cockpit und BMS-Aushilfe

Das Fahr-Cockpit aus ScootPit ist in AutarPie integriert. Anzeige, Fahrtenbuch,
Scooter-Profile und Verbrauchsberechnung laufen im Cockpit. Ein Rollersymbol
im E-Scooter-Bereich und eine optionale Startbildschirm-Verknüpfung öffnen es.
Das AutarPie-Logo bringt dich aus dem Cockpit zur regulären Ansicht zurück.
Das App-Symbol mit Tropfen, Blitz, Flamme und Straße ist auch in der App sichtbar.

## Roller im Anlagenverbund

Das Fahrhandy speichert den letzten BMS-Ladestand und die Zusammenfassung der
Fahrt lokal. Sobald die Zentrale wieder erreichbar ist, übernimmt sie die
Daten. Ein freigegebenes Anzeigehandy kann bei einer Empfangslücke der Zentrale
als BMS-Leser aushelfen. Fahrt und Wohnwagenladung bleiben getrennt. Direkt nach
Fahrtende ist die BMS-Sperre im bestätigten Stillstand erreichbar.

Bei aktivierter Fahrbereitschaft kann die Aufzeichnung im Hintergrund laufen.
Der optionale Wiederanlauf nach einem Handy-Neustart richtet sich nach den
Android-Berechtigungen. Bei ScootPit und AutarPie auf demselben Handy die
BMS-Bereitschaft jeweils in der gerade genutzten App aktivieren.

## Update und Wechsel

Die APK mit Originalsignatur direkt über das installierte AutarPie installieren.
Einstellungen, Geräteschlüssel, Kopplung, Messhistorie und Dashboards bleiben
in der bisherigen Installation. Für den neuen Verbund zuerst das G5 als
Zentrale und danach die Anzeigen aktualisieren. ScootPit kann bis zur ersten
praktisch bestätigten Fahrt als Rückweg installiert bleiben. Rollerprofil und
Fahrtenbuch lassen sich anschließend einmal aus ScootPit importieren.

[Schritte für Einrichtung, Import und Probefahrt](https://github.com/Tim-Gurke/AutarPie/blob/main/docs/fahr-cockpit.md).
Die Prüfungen mit Beispieldaten ersetzen den Praxistest mit S20, G5 und dem
benutzten Roller-BMS.
