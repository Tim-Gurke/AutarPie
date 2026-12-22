# AutarPie 3.7.1 · Speicherbedarf der Solarplanung

Beim Auswerten langer oder dichter Messverläufe konnte Android den gesamten App-Prozess wegen Speichermangels beenden. Das konnte auch das geöffnete Fahr-Cockpit schließen. Die Solarplanung verarbeitet Rohmessungen jetzt je lokalem Kalendertag und bezieht die nötigen Messwerte beiderseits der Tagesgrenze ein. Energieberechnung, Lernzeitraum und gespeicherte Messdaten bleiben erhalten.

## Installation

Android ab 8 mit aktuellem System-WebView. Die APK über die bisherige Installation installieren. Vorher laufende Lade- und Schaltvorgänge beenden und am Gerät prüfen. Zuerst die Zentrale, dann das bevorzugte Fahrhandy und anschließend die übrigen Anzeigen aktualisieren. Die Korrektur betrifft die Auswertung auf Anzeigen und im Einzelbetrieb. Eine Zentrale mit 3.7.0 bleibt kompatibel. Am Übertragungsprotokoll, den Rollen und der Steuerung ändert sich nichts.

Keine App-Daten löschen. Keine neue Kopplung oder manuelle Neuberechnung erforderlich. Nach dem Update Aufzeichnung der Zentrale und Bereitschaft des Fahrhandys prüfen. Eine reine Anzeige kann bei ausgeschalteter Bereitschaft bleiben. Ein Neustart aller Geräte ist für diesen Fix nicht erforderlich.

## Prüfung und Grenzen

Mit sieben Tagen synthetischer Messdaten und 256 MiB Java-Heap scheiterte die alte Berechnung. Die tageweise Berechnung schloss alle 21 Abschnitte mit korrekter Energie und Messabdeckung ab, einschließlich einer Funklücke und eines Tages mit 25 Stunden. Im lokalen Archivtest bestanden 245 Prüfungen. Die Prüfung mit dem betroffenen Gerätearchiv steht noch aus.

Für den Praxistest die Anzeige synchronisieren lassen und anschließend das Fahr-Cockpit öffnen. Prüfen, ob die App während der Hintergrundauswertung geöffnet bleibt und vorhandene Tageswerte und Lernstände weiter angezeigt werden. Außer Reichweite bleiben die letzten Rollerwerte als veraltet gekennzeichnet.

[Einrichtung und Bedienung](AUTARPIE-3.md) · [Versionshistorie](../CHANGELOG.md)
