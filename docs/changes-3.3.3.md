# AutarPie 3.3.3 · Roller, Ladewege und Solarvergleich

## Installation

Android ab 8 mit aktuellem System-WebView. Die APK über die vorhandene App installieren, zuerst auf der Zentrale, dann auf allen Anzeigehandys. Bei eigenständigem Betrieb reicht das eine Gerät. Keine Deinstallation. Für die koordinierte Suche und den erweiterten Wetterabruf alle Geräte auf 3.3.3 bringen. Paket, Archive, Profile, Kopplungen und persönliche Layouts bleiben erhalten.

## Roller unterwegs und am Stellplatz

Im Fahr-Cockpit des Fahrhandys denselben Roller wie im Anlagenverbund auswählen und die Bereitschaft aktivieren. Auf einem reinen Ersatzgerät die Aushilfe verwenden. Bei externer Ladung zeigen die vorhandenen Roller-Kacheln den aktuellen BMS-Ladestand, Strom und die Leistung am Akku, wenn das Handy den Roller direkt liest. Bei fehlenden Messungen auf den Zeitstempel achten. Ein BMS-Ladestrom allein verrät die Quelle nicht.

Ein stabiler Leser bleibt verbunden. Die Zentrale darf bei ausbleibenden Werten zuerst selbst suchen. Nach einer Wartezeit erhält eine Aushilfe ein befristetes Suchfenster. Der ausdrücklich bestätigte Schaltwunsch des Fahrhandys hat Vorrang. Bei getrennten Netzen können Geräte ihre Zuständigkeit erst nach Rückkehr ins lokale Netz wieder abgleichen.

Für Samsung-Routinen AutarPie als Absender auswählen. Android-Berechtigungen für AutarPie separat prüfen. Im Fahr-Cockpit unter Benachrichtigungen die Routine-Signale einschalten. Die Dauerbenachrichtigung lässt sich getrennt regeln. Fahrtbeginn und Fahrtende mit gesperrtem Bildschirm sowie das Fahrtenbuch prüfen.

## Externe Wohnwagenladung

Im Modellbau-Bereich den richtigen 608PD auswählen und vor Beginn „Roller → Step-down → Wohnwagenakku“ wählen. Über „Einrichten“ lässt sich eine optionale Akkubezeichnung hinterlegen. Die Auswahl ordnet Energie zu. Sie startet keinen Ladevorgang. Ladeprofil und Betriebszustand am Lader selbst prüfen. Das Journal erfasst die beobachteten Wh auf der Akkuseite als externe Ladung. Sie sind bereits in der Nettobilanz des SmartShunt enthalten. Für andere Quellen den Energiepfad vor dem nächsten Vorgang passend auswählen.

## Solar

Das Anzeigehandy holt für den bestätigten Anlagenort zusätzlich verfügbare Daten von DWD ICON, ECMWF IFS und NOAA GFS. Zuerst steht der Basisabruf bereit. Vollständige Modelle werden einzeln mit der Anlage in Wh umgerechnet und dann gemittelt. Die Wetteransicht bleibt gleich.

Auf einem Anzeigehandy nach Abgleich oder im Einzelbetrieb unter Einstellungen → Verbrauchslernen und Diagnose → Solarvergleich exportieren einen Zeitraum von 1 bis 31 abgeschlossenen Tagen wählen. Die JSON-Datei benötigt keine Verlaufs-CSV. Sie enthält den lokalen Datenbestand und sollte privat bleiben. Für ältere Prognosen fehlen die damaligen Modellgrundlagen teilweise dauerhaft.

- `displayWh` ist der bisherige Sollwert. `testWh` gewichtet die Vorläufe ab Zieltag mit 20, 15, 10, 8, 6, 4, 2 und danach 1. Fehlende Ausgaben bleiben offen. Beide Werte verwenden dieselben Originale.
- `forecasts` enthält die ausgewählten Ausgaben samt Zeit in Millisekunden seit 1970, `originals` die verfügbaren Originale. `inputs` enthält, wenn bekannt, Abrufweg, Anlage, Faktoren und verwendete Modelle mit Einstrahlung je Ausrichtung in Wh/m².
- `fixedWh` ist der feste Ertrag, `mobileEstimateWh` die mobile Schätzung. Abdeckung und beobachtete Begrenzungszeiten getrennt prüfen. Aus diesen Zeiten lässt sich kein entgangener Ertrag in Wh ablesen. Fehlende Angaben sind unbekannt.
- `learningIntervals` prüft die verfügbaren Lernabschnitte mit dem aktuellen Filter. Ungeeignete Vorhersagen, unzureichende Abdeckung, ausstehende Neuberechnung und Ausreißer werden getrennt ausgewiesen. Dies rekonstruiert keine fehlenden historischen Daten.

Bis genügend geeignete Originale für unabhängige Vergleichstage vorliegen, bleiben die sichtbaren Gewichte und die Lernregel unverändert. Frische Tagesergebnisse behalten beim Nachladen ihre Farbe. Bei fehlender Bestätigung erscheint derselbe Fehler nur einmal.

Die Softwareprüfungen ersetzen keine Funk-, Geräte- oder Ladetests.
