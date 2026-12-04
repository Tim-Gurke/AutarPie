# AutarPie 3.3.2

Die Wetterrückschau gewichtet die gespeicherten ursprünglichen Soll-Prognosen
für denselben Zieltag nach Kalenderabstand. Die erste gültige Ausgabe am
Zieltag zählt mit 15, die vom Vortag mit 14 und die von zwei Tagen zuvor mit 13.
Ab 14 Tagen Abstand gilt Gewicht 1. Fehlende Ausgaben bleiben offen. In der
Tagesansicht stehen Ausgabezeit, Vorlauf, Ertrag und Gewicht.

Die aktuellste Wettervorschau kann sich im Tagesverlauf weiter ändern. Die
erste gültige Originalprognose dieses Ausgabetags bleibt im Prognosearchiv.
Gespeicherte Wochenergebnisse werden anhand der vorhandenen Originale
aktualisiert. Wo dafür Grundlagen fehlen, bleibt die frühere Gewichtung in
den Wochendetails erkennbar.

Wenn ein Anzeigehandy die Zentrale vorübergehend verliert, bleiben die letzten
gespeicherten Victron-Messwerte und vorhandene Kurven grau sichtbar. Der
Zeitstempel kennzeichnet den letzten bekannten Datenstand. Ein leerer
Zwischenabruf verdrängt keine vorhandene Kurve.

## Installation

Android 8 oder neuer mit aktuellem Android-System-WebView. Die APK über die
vorhandene Installation installieren. Im Verbund zuerst die Zentrale und
danach alle Anzeigehandys aktualisieren. Im Einzelbetrieb genügt das
betreffende Gerät. [Einrichtung und Bedienung](AUTARPIE-3.md).
