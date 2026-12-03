# AutarPie 3.3.1 · Fahrhandy hat Vorrang

Ein bestätigter Wunsch zum Sperren oder Entsperren bekommt im Fahrbetrieb
Vorrang vor der BMS-Aushilfe. Die Aushilfe gibt ihre Bluetooth-Verbindung frei,
bevor das Fahrhandy übernimmt. Wenn das G5 über WLAN nicht antwortet, kann
das Fahrhandy den direkten Verbindungsversuch sofort beginnen. Zum Schalten
sind frische BMS-Daten des ausgewählten Rollers erforderlich. Der bestätigte
Wunsch gilt höchstens 20 Sekunden. Sperren erfordert weiterhin Stillstand
und geringe Last. Die App zeigt den Grund an, falls die Übernahme stockt.

Große Abrufe für Verbrauch, Solarertrag und Akkubilanz erhalten eigene
Netzwerkverbindungen. Das G5 meldet nach WLAN-Wechsel oder fehlgeschlagener
Anmeldung seine WLAN-Adresse erneut. Die Anzeigen können nach einem
fehlgeschlagenen Abruf die Zentrale erneut suchen und ihre vorhandene
Kopplung weiterverwenden. Bei unterbrochenem WLAN zeigen sie weiter die
bereits gespeicherten Werte, mit dem zugehörigen Stand.

Die Update-APK mit der Originalsignatur zuerst über die vorhandene App am G5
installieren, dann auf S20 und S10. Für die geordnete BMS-Übergabe brauchen
Fahrhandy, Zentrale und Aushilfe 3.3.1. Das S20 verwendet den **Fahrbetrieb**,
das S10 kann als **Aushilfe** in Bereitschaft bleiben. Einstellungen,
Kopplungen und persönliche Daten nutzt die bestehende Installation weiter.
[Bedienung des Fahr-Cockpits](https://github.com/Tim-Gurke/AutarPie/blob/main/docs/fahr-cockpit.md).

Die Softwareprüfungen decken den Vorrang bei laufendem Archivabruf, die
Bluetooth-Freigabe im Protokoll und die Wiederverbindung zum Datenarchiv ab.
Der Praxistest an den Handys und am Roller steht separat an.
