# AutarPie 3.6.0 · Die Zentrale vom Anzeigehandy aus bedienen

## Installation

Android ab 8 mit aktuellem System-WebView. Die APK als Update zuerst auf dem Zentralhandy installieren, danach auf allen Anzeigen. Im Einzelbetrieb genügt das eigene Gerät. Eine Deinstallation würde lokale Daten löschen. Die Rollen, bisherigen Kopplungen und Einstellungen bleiben bestehen. Die Fernsteuerung ist zunächst gesperrt. Die bisherigen Ladegrenzen, die 608PD-Steuerung und die Zuordnung der Energieflüsse bleiben unverändert.

## Einmalig verbinden

1. Anzeige und Zentrale wie bisher im Anlagenverbund koppeln. Die Zentrale kann im WLAN des Anzeigehandy-Hotspots sein. Die Anzeige muss die Zentrale direkt erreichen können.
2. Auf der Anzeige unter **Einstellungen → Zentrale fernsteuern** die letzten vier Zeichen der Gerätekennung ablesen.
3. Am Zentralhandy unter **Anlagenverbund → Fernsteuerung freigeben** genau diese Anzeige wählen. **QR-Code erstellen** antippen und die Superuser-Anfrage nur auf dem eigenen Gerät bestätigen. Android-Benachrichtigungen für AutarPie müssen erlaubt sein.
4. Binnen zwei Minuten auf der Anzeige **QR scannen** und **Verbinden** antippen. Den QR-Code privat halten. Er ersetzt bei Neuausstellung die vorherige Freigabe für diese Anzeige. Nach erfolgreicher Anmeldung bleibt sie bis zum Entzug gespeichert.

## Bedienen und beenden

**Einstellungen → Zentrale fernsteuern → Verbinden** öffnet eine Sitzung von höchstens 15 Minuten. Der Zugriff umfasst auch andere Apps und private Bildschirmdaten. Nur vertrauenswürdige eigene Geräte zulassen. Ein Finger tippt oder wischt. Zurück, Home und Apps bedienen Android auf der Zentrale. Text sendet kurze Eingaben in das aktive Feld, abhängig vom Tastaturlayout. Es gibt keine automatische Zwischenablage, Tonübertragung oder Videoaufzeichnung.

**Schließen**, der Wechsel der Anzeige in den Hintergrund oder die Benachrichtigung am Zentralhandy beenden die Sitzung. Bei einem Formatwechsel gegebenenfalls neu verbinden. Eine verlorene Verbindung beendet die Sitzung nach einer kurzen Frist. Die dauerhafte Freigabe am Zentralhandy unter **Anlagenverbund → Fernsteuerung freigeben → Gerät → Entziehen** widerrufen. Dafür eine laufende Sitzung zuerst beenden. Fernsteuerung und Neustart haben getrennte Freigaben.

Die Bildschirmfunktion verwendet den unveränderten [scrcpy-Server 3.3.4 von Genymobile](https://github.com/Genymobile/scrcpy/tree/v3.3.4) unter Apache 2.0. Die APK enthält die Lizenz und prüft vor dem Start den SHA-256-Wert des eingebetteten Servers. Die Verbindung läuft nur im lokalen Anlagenverbund, mit eigenem Schlüssel pro Anzeige, über den vorhandenen verschlüsselten Zugang. Kein offener ADB-Port, kein Vermittlungsdienst. Auf der Zentrale sind funktionierende Superuser-Rechte und ein kompatibler Android-Videocodierer erforderlich. Die Anzeige braucht keine Root-Rechte.

## Neustart und Update prüfen

**Einstellungen → Zentrale neu starten** führt zur Bestätigung. Auch **Einstellungen → Zentrale & Verbindungen → Aufzeichnung, Archiv & Autostart ›** bleibt verfügbar. Die Zentrale benennt aktive Überwachungen, einen ausstehenden Ladestopp, Ladeplan, Archivabruf oder fehlende bzw. veraltete Laderdaten. Bei direkter Step-Up-Überwachung reicht die Überwachung allein zur Sperre. Nur nach tatsächlich beendeter Ladung die Überwachung beenden.

Auf dem Zentralhandy lassen sich über die sichtbare Oberfläche Updates anstoßen. Android kann eine Bestätigung am Gerät verlangen. Bei der Aktualisierung von AutarPie selbst endet die Sitzung. Die Anzeige wieder öffnen und unter **Einstellungen → Zentralenstatus** Erreichbarkeit, installierte Version, Aufzeichnungsstatus und Alter der einzelnen Messwerte prüfen. Nur die zurückgemeldete neue Version bestätigt die Installation. Bei eingeschaltetem Autostart fordert AutarPie nach einem Update den gespeicherten Betrieb wieder an. Eine absichtliche Pause bleibt erhalten.

## Grenzen

Geschützte Bildschirme können schwarz bleiben. Ein geschütztes Zentralhandy vor Ort entsperren. Ob ein ausgeschaltetes Display aufwacht, hängt von Gerät und Android-Version ab. Hotspot, Video, Touch, Superuser, Systemdialoge, Updates und erneuten Messbetrieb auf den eigenen Geräten erproben. Bei Problemen bleibt die direkte Bedienung am Zentralhandy möglich.

[Versionshistorie](../CHANGELOG.md)
