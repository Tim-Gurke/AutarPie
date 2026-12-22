# AutarPie 3.7.0 · Roller und 608PD

## Aktualisieren

Android ab 8 mit aktuellem System-WebView. Die APK über die bisherige Installation installieren. Zuerst die Zentrale, dann das bevorzugte Fahrhandy und alle übrigen Anzeigen aktualisieren. Für die neuen BMS-Aufträge müssen alle beteiligten Geräte 3.7.0 verwenden. Einzelbetrieb bleibt möglich. Profile, Archive, Kopplungen und persönliche Kacheln bleiben erhalten. Nach dem Update Aufzeichnung, Bluetooth-Berechtigung und aktuelle Messzeiten prüfen. Kein automatischer Neustart.

## Roller → Wohnwagen

1. An der Zentrale unter **Roller und Fahr-Cockpit → Geräte für Roller-BMS freigeben** das bevorzugte Fahrhandy auswählen. Unter **BMS-Schaltaufträge im Stand** jedes vertrauenswürdige Anzeigehandy ausdrücklich zulassen. Das macht eine Anzeige nicht zum Bluetooth-Leser. Auf dem Fahrhandy die AutarPie-Bereitschaft mit BMS und Standort aktiv lassen.
2. Unter **Ladegeräte** den eingerichteten 608PD und **Roller → Step-down → Wohnwagenakku** wählen. Bei der Gerätesuche die Bluetooth-Freigabe an der Zentrale prüfen. Tim konnte mit gesetztem Häkchen auch bei ausgeschaltetem Display suchen.
3. Am geparkten, ausgeschalteten Roller die Freigabe des gesamten Rollers im Ladebereich bestätigen. Am Zentralhandy liegt die Bedienung unter **Roller und Fahr-Cockpit**. Das bevorzugte Fahrhandy braucht frische BMS-Werte, bestätigten GPS-Stillstand, geringe Last und einen fehlerfreien Schutzstatus. Ohne Stillstandsnachweis bleibt das Schalten gesperrt. Keine Übernahme durch ein anderes Gerät auf Zuruf. Die bestehende Leseaushilfe bleibt erhalten.
4. Die zurückgelesene Freigabe abwarten. Reserve, Ziel und Alarm prüfen. Den angeschlossenen LiFePO₄-Akku mit vier Zellen und den Ladeweg kontrollieren. Spannung und Strom separat bestätigen. 4 und 10 A wurden an einem Gerät zurückgemeldet. Daraus folgt keine allgemeine Dauerlastfreigabe.
5. Die Zentrale fordert nach einem Abbruch bei laufender oder überwachter Ladung nach etwa einer Sekunde eine neue Verbindung an. Bei erneutem Fehler folgt ein zweiter kurzer Versuch. Nach Anmeldung fragt sie den Status ab. Die Schutzfrist bleibt bei zehn Sekunden. Es gibt keinen automatischen Ladeneustart. Bei Sitzungswechsel die erneut angezeigten Einstellungen prüfen und neu bestätigen.
6. Bei unbestätigtem Stopp direkt am Gerät prüfen. Erst nach aktuell bestätigtem Ruhemodus und 0 A sowie geringer BMS-Last den Roller wieder sperren. Der BMS-Auftrag wird einmal zugestellt. Bei fehlender Antwort vor einem erneuten Versuch den tatsächlichen Zustand prüfen.

## Wohnwagen → Roller

Im Rollerprofil **Direkter Step-Up** wählen, Grundbedarf und Profilwirkungsgrad prüfen, automatische Sondernutzung nach Bedarf aktivieren. Vor einer fremden Ladung **Auswärts** wählen. Die BMS-Leistung allein verrät die Quelle nicht. Eine nachträgliche Journalnotiz ändert keine frühere Bilanz. Beim direkt angeschlossenen Step-Up den Alarm beachten und selbst trennen. Die Ausgangseinstellungen überschreiben das Rollerprofil nicht mehr.

## Messwerte

Graue Laderwerte tragen die letzte Messzeit. Sie geben keine neue Schaltung frei. Der letzte Überwachungseintrag ist ein Ereignis. Eine ausgefallene Verbindung belegt weder 0 A noch einen erfolgreichen Stopp. Momentane externe Leistung und die Ladebilanz über erfasste Zeiträume können unterschiedlich aktuell sein. Bei positiver Abdeckung unter einem Prozent steht „< 1 %“. Für den Wirkungsgrad der gesamten Kette fehlen noch zeitgleiche Vergleichsmessungen.

## Praxisprüfung

Auf echter Hardware die Wiederanmeldung während und außerhalb eines Archivabrufs, den Hintergrundbetrieb des Fahrhandys, Freigabe und Sperre von allen Bedienorten sowie den Zeitverlauf der Teilsummen prüfen. Ein erneuter Verbindungsaufbau kann länger als die verbleibende Schutzfrist dauern. Android- und Browserprüfungen ersetzen diese Versuche nicht.

## Softwareprüfungen vor dem Android-Lauf

Der lokale Verbundtest umfasst 107 Prüfungen mit zwei Anzeigen, darunter die getrennte Schaltberechtigung, ein abgelaufener und ein konkurrierender Auftrag sowie die ausstehende Bestätigung bei fehlender Rücklesung. Der simulierte Bluetooth-Transport prüft unter anderem die Wiederanmeldung bei Status 22, 40 und 133. Die synthetische Prüfung des Rollerprofils vergleicht den gespeicherten 268-W-Ladeweg vor und nach dem Speichern eines 140-W-Reglerausgangs.
