# AutarPie 3.4.0 · Ladegeräte, Ladegrenzen und bevorzugtes Fahrhandy

## Update im Anlagenverbund

Die APK über die bisherige Installation installieren. Zuerst die Zentrale und anschließend alle Anzeigehandys auf 3.4.0 bringen. Im Einzelbetrieb reicht das erfassende Gerät. Android ab 8 mit aktuellem System-WebView. Die Paketkennung und Updatesignatur bleiben erhalten. Keine Deinstallation. Bestehende Geräte, Messarchive, Layouts, Kopplungen und Profile weiterverwenden.

## Fahrhandy hat Vorrang

1. Das Fahrhandy im Anlagenverbund synchronisieren. Im Fahr-Cockpit den gleichen Roller auswählen und die Bereitschaft aktivieren.
2. An der Zentrale **Roller und Fahr-Cockpit → Geräte für Roller-BMS freigeben → Bevorzugtes Fahrhandy** öffnen. Das Fahrhandy anhand der Gerätebezeichnung wählen und speichern. Die letzten vier Zeichen unterscheiden gleich benannte Geräte.
3. Im E-Scooter-Bereich die Datenquelle und den Zeitstempel prüfen. Das bevorzugte Handy darf auch bei abgestelltem Roller übernehmen. Andere Anzeigen im Verbund lesen die übermittelten Daten. Wenn das Fahrhandy ausfällt, versucht die Zentrale den Empfang. Bei der Rückkehr fordert das Fahrhandy die Verbindung erneut an. Nach fehlgeschlagener Suche gibt es eine Wartezeit. Außerhalb des lokalen Netzes lässt sich die Übergabe erst nach Wiederverbindung abstimmen.
4. Ohne Auswahl bleibt die bisherige Verteilung erhalten. Die Wahl des BMS-Lesers hat keinen Einfluss auf die Verbindung der Zentrale zum 608PD.

## Ladegrenzen ohne Untermenü

Unter **E-Scooter** die Richtung wählen. Die linke Seite zeigt die aktuellen Prozentwerte. Die Alarmgrenze und die Stoppgrenze direkt ändern und mit **Grenzen speichern** bestätigen. Bei sinkender Reserve liegt der Alarm über oder auf der Stoppgrenze, bei steigendem Ladeziel darunter oder gleichauf. Jeweils die zuerst erreichte Grenze gilt. Die Werte für den Roller als Quelle sind beim entsprechenden Profil auch unter **Ladegeräte** verfügbar.

- **Wohnwagen → Roller** mit direkt angeschlossenem Step-Up. Vor dem Anschließen **Direkten Step-Up überwachen** wählen. Nach der Warnung selbst abstecken und die Überwachung beenden. Das Schließen der Benachrichtigung trennt den Stromkreis nicht. Bei einem dem Roller zugewiesenen Reglerausgang überwacht die Zentrale auch von Hand über AutarPie gestartete Ladevorgänge. Für fremde oder externe Ladungen keine direkte Überwachung aktivieren.
- **Roller → Wohnwagen** mit 608PD. Die Hersteller-App trennen. Im Bereich **Ladegeräte** den verbundenen 608PD und **Roller → Step-down → Wohnwagenakku** auswählen. Für die Überwachung sind aktuelle SmartShunt- und BMS-Daten erforderlich. Alarm und automatischen Stopp wählen. Die Zentrale fordert bei fehlenden Messwerten oder BMS-Schutzmeldung einen Stopp an. Das gilt auch bei deaktiviertem Prozentstopp. Gegenläufige App-Aufträge sind gesperrt.
- **Alarm** auf dem erfassenden Handy. Aufzeichnung aktiv lassen und unter Android Benachrichtigungen und Ton für „Ladegrenzen und Verbindungsfehler“ zulassen. Einen unbestätigten Stopp direkt am Gerät prüfen. Ohne Funkkontakt kann die App die Abschaltung nicht garantieren. Die App schaltet keine BMS-Freigaben. Es gibt keinen neuen automatischen Ladestart.

## 608PD bedienen

„Modellbau“ heißt jetzt „Ladegeräte“. Die Zentrale verbindet sich per Bluetooth, verbundene Anzeigen senden Aufträge über das lokale Netz. Den Ladeweg vor dem Start prüfen. LiFePO₄ 4S, 3,50 oder 3,55 V je Zelle und 0,5 bis 10,0 A am Akku in Schritten von 0,1 A. Der Gerätestrombereich sagt nichts über die Belastbarkeit des angeschlossenen Ladewegs aus. Der höhere Bereich über 4 A ist nur in Software geprüft.

Start manuell bestätigen. Zum Ändern während derselben Ladung **Ladestrom ändern** und dann **Strom übernehmen** wählen. Sollstrom und Messwert sind getrennt. Stopp anhand von Ruhemodus und 0 A kontrollieren. Alle fünf Plätze lesen, Platz 5 im Ruhemodus speichern und zurücklesen, Geräteton einstellen. Die Eingangsgrößen stehen zusätzlich als frei wählbare Kacheln zur Verfügung. Stromwechsel teilen die Sitzung im Ladejournal nicht auf. Die im SmartShunt enthaltene Energie wird nicht ein zweites Mal addiert.

## Messwerte und Prüfgrenzen

Im Fahr-Cockpit kennzeichnet das Leistungsinstrument Laden und Entladen. Der E-Scooter-Bereich zeigt BMS-Prozent, Rest- und Vollkapazität, Quelle und Zeit. Abweichungen zur Rolleranzeige werden nicht pauschal korrigiert. Unter **Einstellungen → Solaranlage** ist der gemeinsame Abruf für PV-Spannung und Lastausgang direkt schaltbar. Der Schalter ändert keinen Ausgangszustand.

Die lokalen Softwareprüfungen umfassen Ladetelegramme, Grenzwerte, Gerätewechsel, Übergabe, Journal und beide Bedienansichten. Der sporadische Fehler beim Wiederladen der Wetterfarben trat in drei Wiederholungen nicht auf. Die Prüfung am realen 608PD, der tatsächliche Alarm bei gesperrtem Display und der Wechsel zwischen Fahrhandy und Zentrale stehen aus.

[Details zur 608PD-Steuerung](https://github.com/Tim-Gurke/AutarPie/blob/main/docs/608pd-steuerung.md) · [Versionshistorie](../CHANGELOG.md)
