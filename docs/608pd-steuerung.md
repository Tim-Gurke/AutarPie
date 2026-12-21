# 608PD in AutarPie bedienen

Vorbereitet am 21.12.2026 auf `vorbereiten/608pd-steuerung-20261221`. Geprüfter Funktionsstand [67815c5](https://github.com/Tim-Gurke/AutarPie/commit/67815c56d1cd2f43458ecb88433df50acf9f9e1c) auf Basis von 3.3.3 und main `d91aba0`. Die Integration der Ladegrenzen folgt in Version 3.4.0.

## Bedienung nach dem Update

Im Verbund zuerst die Zentrale und anschließend die Anzeigen aktualisieren. Im Einzelbetrieb reicht das erfassende Gerät. Bei aktiver Aufzeichnung verbindet sich das G5 als Zentrale selbst per Bluetooth mit dem aktivierten, eingerichteten Lader. Bei einem Abbruch versucht es erneut, die Verbindung aufzubauen. Die Anzeigen schicken bestätigte Aufträge über das lokale Netz an das G5. Die Bedienung erfolgt am gekoppelten Anzeigehandy oder im Einzelbetrieb. Eine alte Zentrale liefert die neuen Bedienelemente nicht. Es gibt keinen automatischen Ladestart.

1. In ISD Link die Verbindung zum Lader beenden. Unter **Einstellungen → Ladegeräte / 608PD → 608PD einrichten** das vorhandene Gerät auswählen, seine Bluetooth-Verbindung aktivieren und speichern. Die bestehende Kopplung bleibt erhalten.
2. Unter **Ladegeräte** den gewünschten 608PD und den zutreffenden Energiepfad zum Wohnwagenakku wählen. Die Wahl des Energiepfads allein startet keine Ladung. Das bisherige Modellbauprofil bleibt getrennt.
3. **LiFe 4S · Ladung einrichten** zeigt Gerät, Adresse, Ladeweg und Spannung. Batteriechemie und Zellenzahl vor der Bestätigung am Akku prüfen. Der Dialog ist ausschließlich für vier LiFePO₄-Zellen in Reihe vorgesehen. Nur ein geeigneter, für die jeweilige Versorgung zugelassener Aufbau kommt infrage. Die Software prüft weder die Verdrahtung noch die Eignung einer Stromquelle.
4. Zur Auswahl stehen 3,50 oder 3,55 V je Zelle (14,0 bzw. 14,2 V gesamt) und 0,5 bis 10,0 A in 0,1-A-Schritten. Ein geänderter Wert wird erst mit der ausdrücklichen Bestätigung an den aktuell gewählten Lader geschickt. Das gilt auch für **Ladestrom ändern → Strom übernehmen** während einer in dieser Verbindung bestätigten Ladung. Die Zielspannung bleibt dabei gesperrt.
5. **Stopp** beendet einen laufenden Vorgang. Erst die Rückmeldung zum Ruhemodus belegt den Betriebszustand. Ein fehlender Empfang ist keine Abschaltbestätigung. Bei Verbindungsverlust den Zustand am Lader selbst prüfen.
6. **Profile am Lader** zeigt die fünf vom Gerät gemeldeten Plätze. **Neu auslesen** fragt die Plätze und den Ton ab. Nur Platz 5 lässt sich im Ruhemodus am Wohnwagen-Ladeweg gezielt mit einem LiFe-4S-Profil überschreiben. Das Speichern und der Start sind getrennte Aktionen. Mit der Tontaste lässt sich die akustische Rückmeldung im Ruhemodus ändern.

### Anzeige und Journal

Der angeforderte Strom steht neben den separat gemeldeten Istwerten. Ein Ladebetrieb kann auch bei geringerem Akkustrom aktiv sein. Die Eingangsspannung und Eingangsleistung stammen vom 608PD. Sie beziehen sich auf dessen Eingang nach einem eventuell vorhandenen Wandler. Die Akkuleistung wird aus Ausgangsspannung und -strom berechnet. Die Eingangsgrößen gibt es zusätzlich als frei wählbare Kacheln. Bestehende Dashboards behalten die Kennung `model` und ihre Anordnung.

Im Journal stehen `start`, `change` und `stop` für Aufträge. `mv` bezeichnet die angeforderten Millivolt je Zelle und `ma` die angeforderten Milliampere am Akku. Die Anzeige des Sollwerts ist kein Nachweis der erreichten Leistung. Das Journal prüft den beobachteten Betriebszustand innerhalb von acht Sekunden. Bei `change` verlangt es zusätzlich eine Annäherung an den Sollstrom auf höchstens 100 mA. Ein Wechsel des Stroms allein trennt keine Sitzung. Die Energie wird wie bisher aus den beobachteten Werten der Akkuseite ermittelt.

## Protokoll und Grenzen

| Funktion | Verhalten der Implementierung |
| --- | --- |
| Status | AF01, Abfrage E4 und Antwort E5. Betriebsart, Chemiecode, Eingangsspannung, Eingangsleistung, Ausgang, Zähler und verfügbare Zellwerte getrennt verarbeiten. |
| Manuelle LiFe-Aufgabe | EA mit bestätigter benutzerdefinierter 4S-Struktur. Beim Stromwechsel denselben Auftragstyp verwenden. Die Rückmeldung EB allein bestätigt keine Ladung. |
| Speicherplätze | EC und ED für Liste und Rücklesen. Schreiben ausschließlich für Index 4 mit deaktiviertem Start. Rücklesung darf vor der Quittung eintreffen. Ein ungültiger Index wird nicht als Speicherung behandelt. |
| Ton | 9E und 9F lesen die Einstellungen. 9C ändert nur den Tonwert in einer Kopie der vom selben Gerät gemeldeten Daten. Nach 9D erneut lesen. |
| Stopp | E6 mit nachfolgender Prüfung des Ruhemodus. Stopp hat Vorrang in der Warteschlange. |

Neue Bedienaufträge sind an die konkrete Verbindung, das Gerät und einen aktuellen Messzeitpunkt gebunden. Beim Wechsel der Verbindung werden die Einstellungen des vorigen Geräts verworfen. Der Lader erhält keine automatische Wiederholung. Eine nachträgliche Stromänderung braucht die hier bestätigte laufende Ladung. Auch nach einem Neuverbinden bleibt bei frischen Daten ein Stopp möglich.

Die benutzerdefinierte Aufgabe bei 3,55 V je Zelle und die Speicherung beider Spannungsstufen sind durch den Protokollvergleich belegt. Ein aktiver Start bei 3,50 V, sämtliche Zwischenstufen des Stroms und die Gegenrichtung des Tonschalters sind aus dem Datenformat abgeleitet. Am unteren Rand wichen Auftrag und Messwert voneinander ab. Deshalb ist 0,1 A in der neuen Steuerung gesperrt. Die [ISDT-Anleitung](https://www.isdt.co/down/pdf/608PD.pdf) nennt 0,5 bis 10,0 A als Ladestrom des Geräts. Oberhalb von 4 A ist die Übertragung aus dem Format abgeleitet und nur in Software geprüft. AutarPie zeigt dazu einen Hinweis und den gewählten Akkustrom auf der Bestätigungstaste. Der zulässige Strom des gesamten Aufbaus ist damit nicht bestimmt. Andere Speicherplätze zum Schreiben und beliebige Zellchemien sind nicht freigeschaltet. Automatischer Prozentstopp und Auswertung des BMS-Schutzstatus gelten im Roller-Ladeweg gemäß [Anleitung 3.4.0](changes-3.4.0.md).

## Prüfstand

- Lokaler Abgleich der Java-Pakete und des Journals mit den Bluetooth-Aufzeichnungen. Die privaten Dateien, Gerätekennungen und Zugangsdaten bleiben außerhalb dieses Repositorys.
- 277 Java-Kerntests und 419 JavaScript-Tests bestanden. Die Bluetooth-Simulation prüft 131 Fälle einschließlich zweier Android-API-Stände, Sitzungswechsel, falscher Rolle, fehlender Rückmeldung und später Antwort.
- Die SQLite-Prüfung umfasst 29 Schreibprüfungen, 21 Prüfungen nach Neustart und 8 Importprüfungen. Auch die lokale LAN-Prüfung mit Zentrale und Anzeigen lief erfolgreich.
- Browserprüfungen mit synthetischen Geräten für Einzelbetrieb und Anzeige, für die bisherigen Ansichten 3.0.4, 3.0.7, 3.0.8 und das Journal bestanden. Die Prüfung umfasst auch die Auswahl bis 10 A und den Bereichshinweis oberhalb 4 A. Der neue Test liegt unter `tools/charger-control-smoke.cjs`.
- Offene Praxisprüfung nach Freigabe und Bau mit echtem 608PD, Zentrale und Anzeige. Dabei die tatsächlichen Rückmeldungen zu Start, Stromwechsel, Stopp, Profil und Ton abgleichen. Bisher liegt ein Mitschnitt der Hersteller-App vor. Die neue AutarPie-Implementierung hat noch keinen physischen Lader gesteuert.
