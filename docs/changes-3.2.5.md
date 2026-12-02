# AutarPie 3.2.5

## Wetterrückschau im Verbund

Die Anzeigen berechnen Tages- und Wochenergebnisse auf ihren Geräten und
liefern die fertigen Werte an die Zentrale. Das G5 speichert die Ergebnisse
und die ursprünglich ausgegebenen Soll-Prognosen. Die Anzeigen halten eine
lokale Kopie. Beim Durchscrollen verwendet AutarPie die vorhandenen Werte
auch dann, wenn die Zentrale gerade nicht erreichbar ist.

Der mobile Ertrag aus einer vorhandenen Tagesauswertung wird wiederverwendet.
Der feste Ist-Ertrag stammt aus der Aufzeichnung der Zentrale. Der passende
Regler-Tageswert kann Lücken ergänzen. Unvollständige Werte werden mit
Datenabdeckung gespeichert. Nur am folgenden Kalendertag stehen für den
gesamten Verbund bis zu drei Nachprüfungen im Abstand von mindestens drei
Stunden zur Verfügung. Beim Gerätewechsel gilt derselbe Prüfstand.

War kein Anzeigehandy verbunden, ergänzt die App nach der Rückkehr im
Hintergrund die noch nicht ausgewerteten Tage aus den letzten 35 Tagen.
Eine online verbundene Anzeige kann das aktuelle Solarwetter und bei Bedarf
historische Einstrahlung für die damals aufgezeichnete Aufstellung beziehen
und im lokalen Netz an die Zentrale weitergeben. Historische Wetterdaten sind
eine Rechengrundlage für den Mobilertrag. Das Soll im Rückblick stammt aus
einer damals gespeicherten Prognose.

In der Wochenansicht zeigt die App die Datenabdeckung. Bei beispielsweise
sechs vorhandenen Tagen rechnet sie Summe ÷ 6 × 7. Zum Soll-Ist-Vergleich
gehören auf beiden Seiten dieselben Tage. Die fertige Hochrechnung wird
gespeichert und nur bei einem geänderten Tagesstand neu erstellt.

Die doppelte Aktualisierung der aktiven Kacheln im normalen Anzeigetakt
entfällt. Reine Darstellungsänderungen starten keine neue Gas- oder
Wasserberechnung.

## Aktualisieren

Android 8 oder neuer mit aktuellem System-WebView. Die APK über die bisherige
Installation einspielen. Für den gemeinsamen Wetterstand zuerst die Zentrale
und danach alle Anzeigehandys aktualisieren. Im Einzelbetrieb genügt das
betreffende Handy. [Einrichtung und Bedienung](AUTARPIE-3.md).
