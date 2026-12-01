# AutarPie 3.2.0

- Neuer Bereich **Wetter** im Menü. Die sechs Kacheln für aktuelles Wetter,
  Tagesverlauf, Tagesvorschau, Wochen, Rückblick und Standort lassen sich
  verschieben. Tages- und Wochenwerte werden pro Kachel ausgewählt.
- Die Tagesvorschau zeigt Temperatur, Niederschlag, Wind, Böen und Bewölkung.
  Verfügbare DWD-, ECMWF- und NOAA-Prognosen ergänzen die reguläre Vorschau.
  Für den Solarertrag werden Anlagen- und Reglergrenzen je Modell angewendet.
  Im Detail stehen die verwendeten Modelle und ihre Spanne.
- Die Rückschau zeigt 14 Kalendertage. Für Anlagen mit einem Regler speichert
  die Anzeige ausgegebene Ertragsprognosen und gewichtet kurze Vorläufe stärker.
  Der Vergleich füllt sich ab der Installation. Beobachtete Begrenzungsphasen und
  unbekannte Zeiträume sind im Tagesdetail erkennbar.
- Der bestätigte Wetterort bleibt gültig. Ein Ortswechsel erhält Ausrichtung,
  Schatten, Solarkreise und das gespeicherte Verbrauchswissen. Die Zentrale kann
  ausdrücklich einen frischen Standort von einem freigegebenen, geöffneten
  Anzeigehandy anfordern. Die Zentrale fragt vor der Übernahme nach.
- Die PV-Kachel verwendet die Messung des zugeordneten Reglers und prüft
  das Alter der Spannung. Bei aktivem VPN kann die lokale Verbindung ein
  passendes WLAN verwenden, sofern Android und das VPN es zulassen.
- Gasvorrat und Restlaufzeit verwenden die Prognose auf unterschiedliche Weise.
  Der geschätzte Vorrat sinkt ab dem Ausgabezeitpunkt mit dem dann erwarteten
  Bedarf, sofern tatsächliches Ortswetter noch fehlt. Historisches Ortswetter
  kann die Schätzung für vergangene Zeit korrigieren. Die App berücksichtigt
  Sonneneinfluss erst nach bestätigter Verbesserung in den Verbrauchsdaten.
- Der 608PD lässt sich zwischen Modellbauakku und Wohnwagenakku umstellen.
  Im Journal erscheinen gespeicherte Vorgänge mit Ladeziel, Zeit, Energie und
  Datenlücken. Die gemessene Energie auf der Akkuseite wird separat ausgewiesen.
  Diese Vorgänge werden beim Lernen des üblichen Verbrauchs berücksichtigt.

## Installation

Zuerst die Zentrale, danach alle Anzeigen aktualisieren. Im eigenständigen
Betrieb genügt das jeweilige Gerät. Die APK verwendet das Paket `de.wattpit.app`
und ist für Android 8 oder neuer vorgesehen. GPS-Anfragen an Anzeigehandys
und die neuen Wetterfunktionen im Anlagenverbund benötigen 3.2.0 auf beiden Seiten.

## Prüfgrenzen

Softwareprüfungen verwenden aufgezeichnete oder neutrale Beispieldaten.
Verfügbarkeit von Wettermodellen, GPS-Empfang, Heimnetz und VPN-Regeln hängen
vom Gerät und Anbieter ab. Die Spannungsmessung setzt einen erreichbaren
SmartSolar mit aktivem Registerabruf voraus.

[Einrichtung und Bedienung](AUTARPIE-3.md) · [Versionshistorie](../CHANGELOG.md)
