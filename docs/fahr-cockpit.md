# Fahr-Cockpit in AutarPie

**Ab 3.4.0** kann die Zentrale ein bevorzugtes Fahrhandy auswählen. Die [Anleitung zu BMS-Vorrang, Alarmen und 608PD](changes-3.4.0.md) beschreibt die Einrichtung und Rückgabe. Ohne Auswahl bleibt die bisherige Rollenverteilung erhalten.

**Ab 3.3.3** gilt die [Anleitung zu BMS-Übergabe, Samsung-Routinen, 608PD und Solarvergleich](changes-3.3.3.md). Ein stabiler Leser behält die Verbindung auch nach dem Abstellen. In Samsung-Routinen AutarPie als Absender einrichten und „Routine-Signale“ für Fahrtbeginn und Fahrtende erlauben. Die Dauerbenachrichtigung ist getrennt einstellbar.


Die Android-Fahransicht beruht auf ScootPit BMS 1.6.14, Quellstand `c0b0515`
(Tim-Gurke, Apache-2.0). Das eigenständige ScootPit bleibt separat installierbar.
Import und Kachelbearbeitung behalten das bisherige Format.

1. In AutarPie **E-Scooter** öffnen und auf das Rollersymbol am Seitenkopf tippen.
2. Im Cockpit auf das **Zahnrad** tippen und **Zum Startbildschirm hinzufügen**
   wählen. Die Android-Abfrage bestätigen. Das Rollersymbol **Fahr-Cockpit**
   auf dem Startbildschirm öffnet direkt die Fahransicht.
3. Unter **Speicherorte** den Ordner der ScootPit-Einstellungen wählen und
   bewusst laden. Die gleiche Datei und der Fahrtenordner lassen sich auch
   in der bestehenden ScootPit-App auswählen und exportieren.

Das AutarPie-Logo oben links im Fahr-Cockpit führt zurück. Ist das Cockpit
direkt über seine Startbildschirm-Verknüpfung geöffnet, ruft das Logo die
reguläre AutarPie-Ansicht auf.

## Erste Testfassung 3.3.0-test.1

- **Fahrbetrieb** auf dem Fahrhandy starten. Verbrauch, Strecke, Fahrzeit und
  die Berechnung je Streckenfenster verwenden die ScootPit-Fahrlogik.
- **Aushilfe** in den Cockpit-Einstellungen auf den gewünschten Anzeigehandys
  einschalten. Auf der Zentrale im Bereich **Roller und Fahr-Cockpit** die
  angemeldeten Anzeigehandys freigeben. Die Zentrale liest bevorzugt. Nach
  einer Empfangslücke kann ein berechtigtes Gerät mit sichtbarem BMS übernehmen.
- Die Bereitschaft arbeitet mit einer Android-Benachrichtigung auch bei
  ausgeschaltetem Display. Die Wiederaufnahme nach einem Neustart ist eine
  eigene Einstellung. Für den Fahrbetrieb muss der Hintergrundstandort
  auf Android 10 oder neuer erlaubt sein.
- Nach **Fahrt beenden** erscheint **BMS sperren**. Vor dem Abschalten prüft
  die App aktuelle Bluetooth-Werte, geringe Last und einen frischen gemessenen
  Stillstand. Ein bereits bestätigtes Niedriglastfenster zählt weiter. Als
  erfolgreich gilt nur die Kombination aus BMS-Antwort und erneutem Auslesen.
- Das S20 legt den letzten BMS-Ladestand und die Fahrtzusammenfassung lokal ab.
  Nach WLAN-Rückkehr quittiert das G5 den Empfang. Die Strecke bleibt im
  Fahrtenbuch des Fahrhandys. Die Übersicht zeigt die jüngsten Zusammenfassungen,
  ohne Fahrenergie als Wohnwagenladung zu verbuchen.
- Die ältere Verbindung aus ScootPit BMS verwendet den geprüften lokalen
  Anbieter von AutarPie. Sie braucht auch die passende Änderung in der
  eigenständigen App mit deren bestehender Signatur. Diese Änderung befindet
  sich auf einem separaten Vorbereitungsbranch.

Die parallel installierbare Test-APK trägt den Namen **AutarPie Test** und
hat eigenen App-Speicher. Für Verbundtests muss auch die Test-Zentrale laufen.
Die bestehende Zentrale weiter für den Alltagsbetrieb verwenden. Die
Originalsignatur und das Paket `de.wattpit.app` sind für ein späteres Update
über die laufende Installation erforderlich.

## Wechsel von ScootPit zum integrierten Fahr-Cockpit

1. Vor dem Wechsel eine verschlüsselte AutarPie-Sicherung und den ScootPit-Export
   bereithalten. Das regulär signierte AutarPie direkt über die installierte
   Version aktualisieren. Dabei nutzt die App ihren bisherigen Speicher für
   Messwerte, Einstellungen, Geräteschlüssel, Kopplung und Dashboards weiter.
2. ScootPit installiert lassen. Auf dem S20 das Rollerprofil und bei Bedarf
   das Fahrtenbuch ins AutarPie-Fahr-Cockpit laden. Dort den Fahrbetrieb wählen.
   Für den Test die ScootPit-BMS-Bereitschaft beenden und anschließend die
   Bereitschaft im AutarPie-Fahr-Cockpit starten.
3. Vor dem Wechsel prüfen, ob AutarPie weiterhin die bisherigen Daten zeigt,
   frische BMS-Werte empfängt und eine Fahrt bei gesperrtem Display im
   Fahrtenbuch speichert. Danach bei Bedarf die Fahrtübergabe ans G5 prüfen.
   Bis dahin steht ScootPit als Rückweg bereit. Dazu die Bereitschaft im
   AutarPie-Cockpit beenden und in ScootPit starten. ScootPit erst nach
   erfolgreichem Praxistest und gesichertem Fahrtenbuch entfernen.

## Prüfungen für den Anlagenverbund

- Shortcut aus beendeter App und ohne Zentrale öffnen. Einen vorhandenen
  Profil- und Kachelexport sowie einen Fahrtenordner einlesen.
- BMS am G5 lesen, Empfang abschirmen, Aushilfe übernehmen lassen. Ein
  gesperrtes Anzeigehandy darf keinen Verbund-Leseauftrag erhalten. Bei
  erneuter Funklücke zunächst Verbindung wiederherstellen lassen.
- Fahrt und Ladestand abseits des G5 speichern, S20 neu starten, WLAN wieder
  verbinden und denselben Datensatz erneut zustellen. Alter und Herkunft des
  Ladestands vergleichen. Am G5 nur eine Fahrtzusammenfassung erwarten.
- Fahrtende bei bestätigtem Stand und niedriger Last sowie bei Bewegung,
  Funklücke und ausbleibender BMS-Bestätigung prüfen.
- Wetterdetail gezielt öffnen. Die Phasenabfrage verwendet das Tageslichtfenster
  des ausgewählten Tages. Der lokale Cache zeigt den gespeicherten Stand zuerst.
  Die Journal-Zeitfenster für 608PD und laufende Rollerladung werden gerundet,
  damit Neuzeichnen und zeitnahes Wiederöffnen dieselben Abfragen wiederverwenden.
