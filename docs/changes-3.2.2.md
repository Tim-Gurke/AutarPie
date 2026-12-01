# AutarPie 3.2.2

In der Wetterkachel stehen 15 Tageskarten einschließlich heute. Solar zeigt
den erwarteten Ertrag der fest verbauten Module. Mobil zeigt den geschätzten
erwarteten Ertrag des Solarkoffers in Wh. Akku zeigt den Ladezustand bei
Sonnenuntergang. Die Akkuprognose mit Sondernutzungen steht in den Tagesdetails.

Die Wochenvorschau zeigt je ISO-Kalenderwoche die erwarteten Sonnenstunden
und den erwarteten Solarertrag im Tagesdurchschnitt. Der mobile Anteil ist
zuschaltbar. Die Details zeigen Datenabdeckung und weitere Wettergrößen.
Für Tage nach der Detailvorschau werden Sonnenstunden und Einstrahlung aus
dem ECMWF-EC46-Trend verwendet. Die für die Ertragsrechnung stündlich
interpolierten Strahlungswerte basieren auf dem sechsstündigen Modell.
Die Ertragsrechnung berücksichtigt die eingestellte Anlage. Tage ohne verfügbare Werte bleiben in der Abdeckung offen.

In der Rückschau stehen Soll- und Ist-Ertrag in Wh untereinander, für einzelne
Tage und ältere Kalenderwochen. Ein optionaler Mobilbalken zeigt eine
nachträgliche Schätzung aus der damaligen Aufstellung, archivierten Wetterdaten
und der vorhandenen Ertragsauswertung. Fehlende Grundlagen bleiben offen.
Beim Wochenvergleich werden vorhandene Prognosen und Messungen über dieselben
Tage summiert. Ohne Vergleichstage bleibt der gemessene Ertrag sichtbar.

Über „Wetterkachel bearbeiten“ lassen sich Balken je Ansicht ein- und ausblenden,
verschieben und färben. Temperaturen können neben den Sonnenstunden stehen.
Die Anzeige bewahrt vorhandene Einstellungen und verwendet bei fehlenden Werten
einen Strich.

## Installation

Android 8 oder neuer mit aktuellem System-WebView. Die APK über die bisherige
Installation einspielen. Im Verbund zuerst die Zentrale, anschließend alle
Anzeigen aktualisieren. Im Einzelbetrieb reicht das betreffende Handy.
[Einrichtung und Bedienung](AUTARPIE-3.md).
