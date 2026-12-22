# AutarPie 3.5.0 · Energieflüsse, Standladungen und Zentrale

## Installation

Android ab 8 mit aktuellem System-WebView. Die APK über die bisherige Installation installieren. Zuerst die Zentrale, danach alle Anzeigen aktualisieren. Im Einzelbetrieb reicht das erfassende Gerät. Die bisherigen Profile, Messdaten und Kacheln bleiben erhalten. Keine Deinstallation nötig.

## Energie im Wohnwagen

Im Kacheleditor unter **Energie** stehen **Externe Ladeleistung**, **Extern geladen** und **Ladebilanz Roller** zur Wahl. Die ersten beiden berücksichtigen zugeordnete 608PD-Ausgänge am Wohnwagen. Die Ladebilanz zählt die Rückladung vom Roller positiv und den geschätzten Wohnwagenbedarf der Rollerladung negativ. Die Rückladung ist bereits in der externen Zufuhr enthalten. Der SmartShunt zeigt unverändert die Nettobilanz.

Für die Rückladung den 608PD auf der Zentrale einrichten und den Pfad **Roller → Step-down → 608PD → Wohnwagenakku** prüfen. Auch ein von Hand gestarteter Lader muss seine Messwerte an AutarPie liefern. Für die andere Richtung die Rollerladung als Sondernutzung zuordnen. Fremde Ladung am Roller gehört nicht dazu.

Ein unerklärtes Akkuplus hebt die mobile Solarschätzung nicht mehr an. Die Verbrauchsberechnung nutzt zeitgleiche PD-Messungen. Negative Restwerte bleiben ungeklärt. In der Wetterrückschau einen Tag oder eine Kalenderwoche öffnen. Die Quellen stehen als Teilsummen neben den Solarwerten. Ohne passende Messdaten lässt sich eine frühere Ladung nicht nachträglich eindeutig zuordnen. Vorhandene Rohdaten und Originalprognosen bleiben erhalten.

## Roller

Im Dashboard **E-Scooter** über **Menü → Aktuelles Dashboard bearbeiten** die Bereiche verschieben. Die Vorgabe lautet eigene Kacheln, Zusatzspeicher, Ladegrenzen. Hoch- und Querformat werden auf dem Gerät getrennt gespeichert. Am Zentralhandy sind die bisherigen BMS-Freigaben bei aktivem bevorzugtem Fahrhandy ausgegraut.

Bei aktiver Bereitschaft und BMS-Empfang protokolliert das Fahrhandy Standladungen. Im **Ladejournal** die Quelle bei Bedarf am aufzeichnenden Handy auf **Auswärts** setzen. Die Zuordnung ist eine Journalnotiz. Sie startet keine Sondernutzung. Bei WLAN-Rückkehr werden Abschnitte an die Zentrale übertragen. Gemessene Abschnitte sind durchgezogen markiert. Gestrichelte Abschnitte zeigen geschätzten Nettozuwachs aus plausiblen Kapazitätswerten und der Nennspannung des Fahr-Cockpits. Der vorherige Ladestrom dient der Plausibilitätsprüfung. Bei fehlenden Anhaltspunkten bleibt der Zeitraum offen. Fahrten während eines Kontaktverlusts sind nicht sicher erkennbar. Das Journal schreibt keine geschätzten Werte auf den BMS-Ladestand auf.

## Zentrale

Unter **Anlagenverbund → Neustart vom Anzeigehandy** auf der Zentrale die optionale Freigabe prüfen. Sie erfordert eine bereits eingerichtete Superuser-Verwaltung und gibt AutarPie dort weitreichende Rechte. Nur auf eigenen Geräten mit vertrauenswürdigen gekoppelten Anzeigen aktivieren. Zum Widerruf denselben Menüpunkt öffnen und bei Bedarf zusätzlich die Superuser-Berechtigung entziehen. Automate läuft unabhängig weiter.

Auf der Anzeige unter **Zentrale & Aufzeichnung** den Neustart ausdrücklich bestätigen. Ausstehende Ladeüberwachung, aktive Pläne, unbekannte Zustände aktivierter Lader und ein Archivabruf sperren den Auftrag. Keine Warteschlange und keine automatische Wiederholung. Die Anzeige unterscheidet Annahme, Erreichbarkeit, Android-Startzähler und Aufzeichnung. Ein späterer manueller Neustart ändert denselben Zähler.

Unter **Diagrammabrufe** stehen Wartezeit, Abrufdauer und Gründe für graue Verläufe. Langsame Antworten werden früher nachgeladen. Die Frist für aktuelle Kurven bleibt bei 45 Sekunden.

## Grenzen

Die Prüfungen mit Beispieldaten ersetzen keine Tests mit echtem 608PD, BMS, gesperrtem Fahrhandy oder Superuser-Freigabe an der Zentrale. Bei überlappenden Funklücken wird eine widersprüchliche Schätzung verworfen. Unbekannte Fremdquellen lassen sich nicht allein am Shunt unterscheiden. Der Neustart bleibt optional.
