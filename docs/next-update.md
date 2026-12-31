# Nächstes gemeinsames AutarPie-Update

## 30.12.2026 · Spätere Entscheidung · Gemeinsames Update zurückgestellt

Tim möchte vorerst auch auf das separate Bestandsupdate für AutarPie und ScootPit AP verzichten. Die vorhandene Version 3.7.1 bleibt im Einsatz. Alle gesammelten Fehlerberichte und Wünsche einschließlich des vollständigen ReisePit-AP-Konzepts bleiben erhalten. Zu einem späteren Zeitpunkt das gemeinsame Update einschließlich ReisePit AP erneut vorbereiten und den dann offenen Umfang abstimmen. Bis dahin keine Umsetzung, kein APK-Bau und keine Veröffentlichung beauftragt. Die nachfolgende frühere Abgrenzung ist damit historisch; die fachlichen Anforderungen bleiben bestehen.

## 30.12.2026 · Frühere Umfangsauswahl (überholt durch spätere Entscheidung)

Tim möchte zunächst das Bestandsupdate für AutarPie einschließlich des integrierten ScootPit AP durchführen. ReisePit AP bleibt als eigener späterer Entwicklungsschritt vorgemerkt. Die Reiseplanung, Auslastungsbewertung, Bahnhofszubringer und Reise-Lernfunktion gehören ausdrücklich nicht zum nächsten Update. Die vorhandenen ReisePit-Konzeptabschnitte bleiben vollständig erhalten. Die Benennung des integrierten Fahr-Cockpits kann unabhängig davon erfolgen.

Schwerpunkte sind Aufzeichnungssicherheit, Wiederherstellung und Diagnose bei Fahrtabbrüchen, unmittelbare lokale Fahrten- und BMS-Anzeige, zuverlässiger Abgleich zwischen Fahrhandy, Zentrale und weiteren Anzeigen, die drei frei konfigurierbaren Energierichtungszähler, Ladejournal und Sondernutzung, vorbereitete Entsperrung und getrennte lokale BMS-Freigaben sowie Anwesenheitsrückschau. Die übrigen offenen Bestandspunkte zu Ladegrenzen, 608PD, Zentralenneustart und Solardatenqualität vor Umsetzung mit späteren Abschlüssen abgleichen. Reine Praxisprüfungen gesondert halten; Wirkungsgrad und Prognosegewichtung benötigen geeignete Vergleichsdaten. Konkrete Versionsnummer und abschließender Umfang bleiben bis zur Vorbereitung offen. Keine APK-Bau- oder Veröffentlichungsfreigabe aus dieser Eingrenzung ableiten.

## 29.12.2026 · Dringend offen · Fahr-Cockpit während der Rollerfahrt beendet

Praxisbericht zu AutarPie 3.7.1 unter Android 13. Das BMS war bereits vor Fahrtantritt entsperrt. Während der Fahrt schloss sich das Fahr-Cockpit. Unmittelbar nach erneutem Öffnen fehlten die Werte. Im Fahrtenbuch desselben Profils ist nur die kurze Reststrecke eingetragen. Die Auswertung der privaten Rohdateien bestätigt, dass die Aufzeichnung des ersten Abschnitts lief. CSV und GPX enthalten dieselben vollständigen Streckenpunkte bis zum Abbruch in Bewegung. Der GPX-Abschluss fehlt, eine zugehörige JSON-Zusammenfassung lag nicht vor. Die Folgefahrt hat einen eigenen vollständigen Dateisatz. Die Ursache des Abbruchs ist noch offen.

Für die Wiederherstellung die Original-CSV samt BMS-Spalten erhalten. Der CSV-Einzelimport in 3.7.1 lässt unter anderem Ladezustand, Spannung und Strom beim erneuten Schreiben leer. Beim Wiederanlauf auch bereits per Ordner oder einzeln importierte Rettungskopien erkennen. Keine erneute Gutschrift der bereits live gezählten Kilometer. Ein separater, lokal geprüfter Wiederherstellungsordner ist möglich. Der Import am Gerät steht noch aus.

Die vorliegende Verbindungsdiagnose zeigt ausschließlich spätere Suchvorgänge und Pausen ab knapp neun Minuten nach Dienststart. Sie enthält weder einen Beendigungsgrund noch eine absolute Uhrzeit. Bluetooth, Berechtigungen und Ausnahme von der Akkuoptimierung waren zum Diagnosezeitpunkt aktiv. Weder ein Bluetooth-Ausfall als Ursache noch ein erneuter Speicherfehler der Solarplanung sind belegt.

Befund am Quellstand 3.7.1: TripRecorder schreibt pro Standortpunkt CSV und GPX und leert beide Schreibpuffer. Die JSON-Zusammenfassung und der Export in den gewählten Ordner folgen beim Abschluss. TripJournal.list sucht nur JSON-Dateien. Fehlt bei einem abrupten Ende der Abschluss, kann eine lesbare Teilfahrt im lokalen Profilordner liegen, die das Fahrtenbuch nicht zeigt. Ein neuer Start hat eigene Dateinamen und setzt den laufenden Zähler zurück. Die Verbindungsdiagnose enthält höchstens 80 Ereignisse des aktuellen Prozesses.

Fehlerursache und Datenrettung getrennt prüfen. Zuerst Fahrtenbuch und private lokale Dateien nach Startzeit abgleichen. Keine Rohdaten überschreiben. Android-Beendigungsgrund und Zeitpunkt mit Dienststart und Wiederverbindung abgleichen, soweit verfügbar. Beim Neustart unvollständige Fahrten erkennen, lesbare Abschnitte wiederherstellbar machen, Lücken kennzeichnen und Dubletten verhindern. Keine erfundene Überbrückung der Strecke oder Energie. Schutz vor stillen Schreibfehlern prüfen.

Prüffälle: Nur Oberfläche neu erstellen, Bluetooth-Ausfall, geordnetes Dienstende, harter Prozessabbruch während der Aufzeichnung, fehlende oder beschädigte JSON-Datei, abgebrochene letzte CSV-Zeile und erneuter Start mit kurzer Reststrecke. Fahrtenbuch, Kilometerzähler, Verbrauchslernen und Gerätesynchronisation auf Doppelzählung prüfen. Quellprüfung und Prüfung der Rohdateien abgeschlossen. Keine gezielte Reproduktion auf dem betroffenen Gerät.

## 29.12.2026 · Konzept · AutarPie, ScootPit und ReisePit

**Namenswunsch** AutarPie bleibt der Name der Hauptanwendung. Für das integrierte Fahr-Cockpit den ursprünglichen Namen ScootPit aufgreifen, für die Reiseplanung ReisePit verwenden. Für die direkt startbaren Bereiche innerhalb der AutarPie-Installation sind „ScootPit AP“ und „ReisePit AP“ als sichtbare Namen vorgeschlagen. Der Zusatz AP kennzeichnet die integrierte Fassung. Bei der Umsetzung Menü und Startbildschirm aufeinander abstimmen. Vorhandene Verknüpfungen, Einstellungen und Fahrtenbuch erhalten. Keine Umbenennung der separat installierten ScootPit-App. Eine separate ReisePit-APK ist damit nicht beauftragt.

**Verkehrsmittel** ReisePit soll auch das Auto und den Wohnwagen berücksichtigen. Als mögliche Profile Auto allein und Auto mit Wohnwagen vorsehen. Für kombinierte Reisen prüfen, wo Auto oder Gespann zurückbleiben und ab wo Bahn, Fußweg oder eigener Roller übernehmen. Anforderungen an eine Navigation für Gespanne und verfügbare Routendaten sind noch offen.

**Anschlusssicherheit hat Vorrang** Bei der ersten Planung und bei jeder Livekorrektur alle verbleibenden Umstiege prüfen. Eine schnellere oder weniger volle Verbindung nur empfehlen, wenn die Anschlüsse weiterhin verlässlich erreichbar sind. Für jeden Wechsel muss das Zeitfenster sowohl die eingestellte Mindestumstiegszeit als auch die realistische Wegezeit samt persönlichem Puffer abdecken. Weder ein außergewöhnlich schneller früherer Weg noch die Hoffnung auf eine Verspätung des Anschlusszuges darf den Wechsel rechtfertigen. Bei unklarer Datenlage keine riskante Abkürzung vorschlagen.

Droht der bisherige Anschluss zu scheitern, frühzeitig warnen und die nächste verlässliche Alternative zeigen. Nach Verspätung oder Gleisänderung jeden betroffenen Übergang neu bewerten und zu knappe Vorschläge zurücknehmen. Eine Anschlussgarantie lässt sich daraus nicht ableiten.

Prüffall mit sechs Minuten Gleisweg und drei Minuten Reserve. Eine Verbindung mit sieben Minuten Umsteigezeit scheidet als Empfehlung aus, auch wenn sie 20 Minuten früher ankäme. Dasselbe gilt, wenn der erste Wechsel passt, der nächste jedoch zu knapp wird.

**Wählbare Priorität „Möglichst leere Züge“** Bei der Reiseplanung und der Neuberechnung unterwegs Verbindungen mit geringer erwarteter Auslastung auf den tatsächlich genutzten Abschnitten bevorzugen. Auch einen früheren Umstieg prüfen, wenn dadurch weniger Zeit in einem vollen Zug anfällt. Bei längerer Reise die zusätzliche Fahrzeit gegenüber der schnellsten passenden Verbindung anzeigen. Persönliche Umstiegszeiten und sonstige Vorgaben einhalten. Auslastungsprognosen und aktuelle Meldungen unterscheiden. Bei fehlenden Angaben „Auslastung unbekannt“ anzeigen. Weder eine fehlende Meldung noch ein Einstieg am Startbahnhof belegt einen leeren Zug oder garantiert einen Sitzplatz.

**Späte und wechselnde Auslastungsmeldungen** Die Priorität bleibt bei noch unbekannter Auslastung aktiv. Für gespeicherte Reisen vor dem Aufbruch und während der Reise vor erreichbaren Ausstiegs- und Umstiegsmöglichkeiten erneut prüfen, soweit die Datenquelle dies zulässt. Bei neuen oder geänderten Angaben die verbleibenden Abschnitte der gewählten Verbindung und erreichbarer Alternativen neu vergleichen. Datenstand und betroffenen Abschnitt anzeigen. Veraltete Angaben kenntlich machen. Hat eine Alternative einen erkennbaren Vorteil, rechtzeitig vor dem Entscheidungspunkt mit Zeitunterschied und Umstiegspuffer darauf hinweisen. Kein automatischer Wechsel und keine wiederholten Hinweise bei unverändertem Vorschlag.

Prüffall Groß-Rohrheim: Bei Planung fehlen Auslastungswerte. Erst unterwegs kommt eine günstigere Meldung für die S9. Solange der Wechsel noch möglich ist, die Alternative mit der Weiterfahrt vergleichen. Bei geänderter Meldung oder verpasstem Ausstieg den Vorschlag aktualisieren oder zurückziehen. Verfügbarkeit und Aktualisierungsfrequenz der Daten müssen noch geprüft werden.

**Persönliche Auslastung nach der Fahrt bewerten** Bevorzugt nach Reiseende gesammelt und freiwillig bewerten. Standardmäßig unterwegs keine Aufforderung bei Einstieg, Zwischenhalten oder Umstieg. Im Reiseverlauf pro Zug zuerst den Start- und Endhalt des gewünschten Abschnitts antippen, dann die Auslastung wählen. Eine einzelne Angabe wie „Korbach → Willingen · randvoll“ genügt. Weitere Abschnitte optional hinzufügen, später nachtragen oder korrigieren. Alternativ die Abfrage nach jedem Ausstieg, nur manuelle Eingabe oder keine Abfrage anbieten. Bei knappen Anschlüssen eine aktivierte Nachfrage zurückstellen.

Im tatsächlich gefahrenen Reiseverlauf pro Zug die Halte zwischen Ein- und Ausstieg zeigen. Bei gleichbleibender Auslastung genügt eine Bewertung für die ganze Zugfahrt. Bei Änderungen einen Zwischenhalt antippen und ab dort eine andere Auslastung wählen oder gezielt einen Abschnitt von Halt bis Halt bewerten. Weitere Wechsel und unbeurteilte Lücken zulassen. Bei der gesammelten Bewertung bleiben verschiedene Züge getrennt. Unklare Ausstiege oder geänderte Verbindungen vor der Zuordnung korrigierbar machen.

Für die persönliche Lernfunktion die Beobachtungen lokal nach Strecke, Richtung, Fahrt, Wochentag und Zeit einordnen. Nur bewertete Abschnitte berücksichtigen. Keine Antwort bedeutet unbekannt. Korrekturen ersetzen frühere Angaben desselben Abschnitts. Eigene Erfahrungen von Prognosen und aktuellen Meldungen unterscheiden und die Anschlusssicherheit beibehalten. Prüffälle sind wechselnde Belegung im selben Zug, Zugwechsel mit späterer Gesamtbewertung, verschobene Nachfrage und nachträgliche Teilkorrektur ohne Doppelzählung.

**Besondere Reisetage bei der Auslastungsprognose** Wochentag und Uhrzeit mit dem Kalender des jeweiligen Streckenabschnitts verbinden. Regionale Feiertage und Schulferien berücksichtigen, auch bei Fahrten durch mehrere Bundesländer. Als weitere Vergleichsmerkmale Brückentage, Tage vor und nach Feiertagen, Ferienbeginn und -ende sowie die Zeit zwischen Weihnachten und Neujahr vorsehen. Kalendermerkmale können sich überschneiden. Eine Beobachtung pro Abschnitt nur einmal zählen.

Bei gleicher Strecke, Richtung und ähnlicher Uhrzeit vergleichbare Tage stärker gewichten. Eine Fahrt am Dienstag zwischen Weihnachten und Neujahr soll die Erwartung für einen gewöhnlichen Dienstag im Berufsverkehr nur begrenzt beeinflussen. Besondere Tage bedeuten nicht automatisch volle oder leere Züge. Bei wenigen vergleichbaren Fahrten die Unsicherheit und Zahl der Beobachtungen zeigen. Fehlende Kalenderdaten als unbekannt behandeln. Vorschlag für Ausnahmen wie eine Messe oder ein Fußballspiel vor Ort ist ein freiwilliger Vermerk bei der nachträglichen Bewertung. Datenquellen für die regionalen Kalender sind noch offen.

**Prüffall Willingen · Auslastung und Ruhe getrennt erfassen** Auf dem Abschnitt Korbach – Willingen – Brilon Wald kann das persönliche Reiseerlebnis auch ohne bekannte Großveranstaltung von feiernden Gruppen geprägt sein. Bei der freiwilligen Bewertung je Abschnitt neben dem Platzangebot auf Wunsch „ruhig“, „normal“ oder „laut“ und einen optionalen Hinweis wie „feiernde Gruppen“ anbieten. Eine einzelne Beobachtung gilt nur für den bewerteten Abschnitt. Sie darf weder die Belegung vorgeben noch auf alle Fahrten durch den Ort übertragen werden. Als Prüffälle einen fast leeren lauten Wagen und einen vollen ruhigen Wagen getrennt auswerten. Bei Veranstaltungen wie dem Skisprung-Weltcup Anreise und Rückreise nach Uhrzeit und Richtung unterscheiden. Die Veranstaltung allein belegt keine konkrete Auslastung.

**Willingen in beiden Fahrtrichtungen · Beobachtungen vom 29.12.2026**

- Hinfahrt Richtung Brilon: Vor Korbach war der Zug leer, von Korbach bis Willingen randvoll und ab Willingen wieder leer.
- Rückfahrt Richtung Korbach: Von Brilon Stadt bis Brilon Wald war der Zug leer. In Brilon Wald stiegen viele Fahrgäste aus dem Ruhrgebiet mit Ziel Willingen zu. Der gemeldete Zustieg betrifft die Fahrt bis zum nächsten Halt Willingen. Die genaue Belegung dieses Abschnitts und die Auslastung auf der Rückfahrt ab Willingen bleiben offen.

Bei der nachträglichen Bewertung auch einen einzelnen Abschnitt zwischen zwei benachbarten Halten auswählen können. Starken Zustieg und tatsächliche Belegung getrennt erfassen. Prüfen, dass Brilon Wald → Willingen und Willingen → Brilon Wald getrennte Bewertungen behalten und benachbarte Abschnitte unverändert bleiben. Die Beobachtungen zwischen Weihnachten und Neujahr belegen keine regelmäßige Überfüllung. Bei wiederholten vergleichbaren Beobachtungen den betroffenen Abschnitt vor dem Zustieg kenntlich machen.

**Praxisbeispiel für den Routenvergleich** Bei der beobachteten Fahrt ermöglichte ein früherer Umstieg in Groß-Rohrheim den direkten Wechsel aus einem sehr vollen Zug in eine bereits bereitstehende, leere S9. Dadurch entfiel das Warten in der Kälte in Mannheim. Als Vorschlag für die Planung vergleichbare Verbindungen mit früherem Umstieg auch dann zeigen, wenn die Ankunftszeit gleich bleibt. Wartezeit am Bahnsteig, Auslastung und mögliche frühere Einstiegsmöglichkeit nur bei passender Datengrundlage ausweisen. Die Einzelbeobachtung ist keine Zusage für künftige Fahrten.

## 29.12.2026 · Konzept · ReisePit AP und rechtzeitig zum Bahnhof

Für jede Reise Begleitung und Verkehrsmittel unabhängig auswählen. Allein oder mit Kind, mit oder ohne eigenen Roller, auch bei wechselnder Planung unterwegs. Ohne Roller keine Rollerstrecken, keine Abhängigkeit von BMS, Zentrale oder Akkustand. Bei Mitnahme unterscheiden, ob der Roller für eine Teilstrecke genutzt oder nur mitgeführt wird. Begleitung allein ändert weder Tempo noch Puffer. Beide Werte sind unabhängig einstellbar. Bei gleichem Tempo und Weg gilt die gleiche Aufbruchszeit. Rollerstrecken nur einplanen, wenn sie für alle Mitreisenden passen.

**Startpunkt** Pro Reise „Aktueller Standort“ oder „Ort angeben“ auswählen. Die tatsächliche Route zum passenden Bahnhofseingang für das gewählte Verkehrsmittel berechnen. Als manuelle Eingabe eine Adresse oder einen Punkt auf der Karte vorsehen. Der angegebene Ort bleibt auch bei abweichender GPS-Position für die Vorausplanung erhalten. Bei fehlender Standortfreigabe oder veralteter Position den Startpunkt manuell wählen lassen. Bei fehlenden Routendaten eine eigene Wegzeit anbieten und als Eingabe kennzeichnen.

**Aufbruch und Livekorrektur** Von der Abfahrt die berechnete Wegzeit, den noch nicht in der Route enthaltenen Weg bis zum Gleis und den persönlichen Puffer abziehen. „Los um …“ mit einstellbarer Vorwarnung anzeigen. Im Standortmodus bei Ortswechsel neu berechnen. Bei festem Planungsort erst auf Wunsch zur Livebegleitung ab der aktuellen Position wechseln. Unterwegs Restweg, Ankunft am Gleis und verbleibende Zeit bis zur Abfahrt fortlaufend anhand von Position, Wegfortschritt und tatsächlichem Tempo korrigieren. Bei einer Abweichung vom Weg neu routen. Bei knappem Puffer warnen und bei voraussichtlich verpasstem Zug Alternativen zeigen. Aufbruchszeit und Erinnerungen bei Änderungen konsistent anpassen. Eine unsichere Verspätung darf die Erinnerung nicht stillschweigend nach hinten verschieben.

Prüfidee für eine Abfahrt um 10:00 Uhr mit fünf Minuten Weg zum Gleis und zehn Minuten Reserve. Bei 20 Minuten Fußweg ergibt sich 09:25 Uhr, allein und in Begleitung mit gleichem Tempo. Bei acht Minuten Rollerweg ergibt sich 09:37 Uhr. Zusätzlich einen vom GPS abweichenden Planungsort, Wechsel zur Livebegleitung, Umweg, schnelleres Gehen, GPS-Ausfall und Reise ohne Roller bei fehlenden BMS-Daten prüfen. Beispielwerte, keine festen Vorgaben.

**Lernfunktion gewünscht** Bei der nächsten Planung nutzbare Erfahrungswerte für die Wegzeit zum Bahnhof, Rollerstrecken und Umstiege berücksichtigen. Livekorrektur während einer Reise und Lernen für künftige Fahrten getrennt behandeln.

Konzeptvorschlag zur Abstimmung: Auf dem Reisehandy je gewähltem Profil und Verkehrsmittel aus verlässlichen Abschnitten lernen. Für häufig genutzte Wege Richtung und Bahnhofseingang, für bestätigte Umstiege die beteiligten Gleise berücksichtigen. Tatsächliche Wegzeit vom Warten auf den Zug trennen. GPS-Lücken, außergewöhnliche Stopps, Umwege und Zugfahrten dürfen die übliche Geh- oder Rollerzeit nicht verfälschen. Unsichere Bahnsteigzeiten korrigierbar lassen. Bei wenigen Beobachtungen die normale Routenprognose beibehalten, Grundlage und Anzahl geeigneter Wege zeigen. Lernen optional, lokal und zurücksetzbar gestalten. Den persönlichen Sicherheitspuffer nicht automatisch kürzen. Prüfen, ob eine Pause die aktuelle Ankunft verschiebt, ohne die nächste planmäßige Wegzeit zu verlängern.

**Umstiegszeit unabhängig von Zugfahrzeiten** Die benötigte Zeit vom Aussteigen bis zur Bereitschaft am Anschlussgleis getrennt planen und lernen. Je Bahnhof, Umstiegsrichtung und bekanntem Gleispaar geeignete Beobachtungen verwenden. Bei unklarer Ankunft am Gleis eine Bestätigung oder Korrektur ermöglichen. Weder die Dauer der Zugfahrten noch Wartezeit, Verspätungen oder die gesamte Fahrplanlücke als persönliche Wegezeit lernen. Persönliche Mindestumstiegszeit und Sicherheitsreserve separat einstellbar halten. Die voraussichtlichen Zugzeiten bestimmen das verfügbare Zeitfenster. Bei einer Verspätung den verbleibenden Puffer aktualisieren, bei Gleiswechsel außerdem den benötigten Weg neu bewerten.

Prüfbeispiel ohne Zusatzreserve: Ein Gleiswechsel dauert vier Minuten. Bei zwölf Minuten zwischen Ankunft und Anschluss bleiben acht Minuten. Trifft der erste Zug sechs Minuten später ein und fährt der Anschluss unverändert, bleiben zwei Minuten. Die gelernte Wegezeit bleibt vier Minuten.

**Gemerkte Reisen direkt verwalten** In der Trefferliste, bei gespeicherten Reisen und oben in der Reiseansicht die wichtigsten Aktionen ohne Scrollen oder Untermenü anbieten.

- **Merken und entfernen** Ein Tipp auf das Lesezeichen merkt die Verbindung. Ein weiterer Tipp auf das blau gefüllte Lesezeichen entfernt sie direkt aus der Merkliste. Die Anzeigedauer von „Rückgängig“ persönlich in Sekunden einstellbar machen, beispielsweise drei oder fünf Sekunden. Beide Zeiten sind Beispiele. Der Status muss in allen Ansichten übereinstimmen. Das Entfernen einer geplanten Reise beendet deren Erinnerungen. Eine bereits laufende Reisebegleitung separat beenden. Ticket, gefahrene Strecken und Lernwerte bleiben erhalten.
- **Bearbeiten** Die bisherige Suche vollständig vorausfüllen. Start und Ziel unabhängig ändern, Zwischenziele hinzufügen, entfernen oder verschieben. Datum, Abfahrts- oder Ankunftszeit, Profil, Verkehrsmittel und Umstiegsvorgaben anpassen. Alternativen mit den geänderten Angaben berechnen. Erst bei „Übernehmen“ die bisherige Verbindung ersetzen. Bei Abbruch oder fehlenden Treffern bleibt sie erhalten. Als zusätzliche Option „Als neue Reise speichern“ prüfen.
- **Meldungen** Über die Glocke pro Reise bisherige und aktuelle Hinweise lesen sowie Benachrichtigungen direkt an- oder abstellen. Stummschalten soll die Reise und ihre abrufbaren Meldungen erhalten. Nach Übernahme einer Änderung die Benachrichtigungsauswahl beibehalten, Erinnerungen neu berechnen und alte Meldungen nicht der neuen Verbindung zuschreiben.

Prüffälle: Nur den Zielbahnhof ändern, Groß-Rohrheim als Zwischenhalt ergänzen, Suche abbrechen, stummgeschaltete Reise ändern, Entfernen rückgängig machen und doppelte Erinnerungen ausschließen.

**Ergänzung vom 31.12.2026 · Zwischenhalte und Reisevarianten auf einen Blick.** Zwischenhalte/Umstiegsvorgaben gehören direkt zur jeweiligen Reise, nicht in die allgemeinen Fahr-/Ticketfilter. In der Reiseansicht und Trefferliste über „+ Zwischenhalt“ bzw. am Fahrtverlauf „Hier umsteigen“ wählen. Unterscheiden: gewünschter Durchfahrtspunkt, vorgeschriebener Umstieg und Aufenthalt mit Dauer. Allgemeine Einstellungen (Deutschlandticket, Verkehrsmittel, persönliche Umstiegsregeln) beim Bearbeiten unverändert übernehmen, aber nicht ungewollt für andere Reisen ändern. Gleichbleibende Start-/Zielzeiten mit verschiedenen Umstiegen sind unterschiedliche Varianten. In der Merkliste und Ergebnisübersicht die Umstiegsorte und ausdrücklich gewählten Zwischenhalte direkt anzeigen, z. B. „via Mannheim Hbf“ / „via Groß-Rohrheim“, bei langen Routen mindestens die jeweils unterscheidenden Stationen; optional eigenen Namen erlauben. Die ursprüngliche Reise bei erfolgreicher gewünschter Änderung standardmäßig nach ausdrücklichem „Übernehmen“ ersetzen; alternativ bewusst „Als Variante behalten“ anbieten, beide unter einer Reise gruppieren, aktive Variante klar markieren. Identische Verbindungen erkennen, keine doppelten Erinnerungen, Änderungen und Löschung unmittelbar über die Karte erreichbar. Kein Öffnen der Detailansicht nötig, um Varianten mit gleicher Abfahrts- und Ankunftszeit zu unterscheiden. Bei gleicher Anschlussqualität und Ankunft keine künstlichen langen Wartezeiten bevorzugen; extra Sicherheitspuffer nur als bewusst wählbare Alternative mit konkreter Wartezeit. Prüfen: identische Endzeiten, unterschiedliche Umstiegsorte und Zwischenaufenthalte, Variante auswählen/entfernen, ursprüngliche Reise erhalten bei Abbruch, bestehende Ticketfilter unverändert, nur aktive Variante überwachen. Vorgemerkt, nicht umgesetzt.

**Zwischenstopp nach Wunsch entlang der Strecke suchen** Vor der Fahrt oder unterwegs „Zwischenstopp hinzufügen“ wählen. Gesucht werden kann etwa eine Postbank-Filiale mit bestimmtem Schalterservice oder ein Burger King zum Essen. Die Stadt darf offenbleiben. Gewünschten Zeitraum, Mindestaufenthalt vor Ort und wahlweise späteste Ankunft am Reiseziel oder maximalen Zeitverlust angeben.

ReisePit soll verbleibende Umsteigebahnhöfe und mögliche zusätzliche Ausstiege vergleichen. Für jeden Treffer prüfen, ob der gewünschte Dienst zur Besuchszeit verfügbar ist. Bei einer Bank Schalter und Geldautomat unterscheiden. Öffnungszeiten, Weg vom Ankunftsgleis, Aufenthalt einschließlich Zeit für Anstehen, Rückweg zum Abfahrtsgleis und persönlichen Puffer einbeziehen. Je nach Reiseprofil Fußweg oder erreichbare Rollerroute verwenden. Ungeklärte Öffnungszeiten, Wartezeiten oder fehlende Wegdaten deutlich kennzeichnen.

**Vorschläge vergleichen und selbst auswählen** Standardmäßig nur passende Orte in den ohnehin vorhandenen Wartezeiten vorschlagen. Pro Treffer den konkreten Ort mit Filiale, den Bahnhof, die nutzbare Zeit vor Ort und den spätesten Aufbruch zum Gleis zeigen. Hin- und Rückweg sowie die persönliche Sicherheitsreserve sind bereits abgezogen. Der geplante Anschluss und die Ankunftszeit am Reiseziel bleiben dabei unverändert. Auch alle späteren Anschlüsse und gesetzten Zwischenziele prüfen.

Jeder Vorschlag erhält die Schaltfläche „Da möchte ich hin“. Erst nach dem Antippen den gewählten Ort in die laufende Reise übernehmen, den Hinweg und den Rückweg zum Gleis einplanen und an den rechtzeitigen Aufbruch erinnern. Ohne Auswahl bleibt die Reise unverändert. Falls kein Stopp passt, das offen anzeigen. Nur auf ausdrücklichen Wunsch über „Auch spätere Anschlüsse zeigen“ weitere Möglichkeiten einblenden. Bei diesen die bisherige und die neue Ankunftszeit am Reiseziel direkt vergleichen. Die zusätzliche Aufenthaltszeit und die Änderung der Ankunftszeit getrennt ausweisen.

Bei Verspätung die Auswahl neu prüfen. Wenn die Zeit zu knapp wird, rechtzeitig warnen und Weglassen, einen anderen Ort oder auf Wunsch einen späteren Anschluss zur Auswahl anbieten. Den Stopp nie eigenmächtig verschieben und die Sicherheitsreserve nicht kürzen.

Prüfidee mit Beispielzeiten: 45 Minuten zwischen zwei Zügen, sechs Minuten hin, acht Minuten zurück und fünf Minuten Reserve ergeben 26 Minuten vor Ort. Für 20 Minuten Aufenthalt reicht das Zeitfenster. Bei zehn Minuten verspäteter Ankunft bleiben 16 Minuten. Dann die bisherige Empfehlung zurücknehmen. Eine reine SB-Stelle erfüllt keinen Wunsch nach Schalterservice.

**Spontane Reisepause unterwegs** Eine aktive Reise lässt sich jederzeit über „Pause“ unterbrechen. Bei vermutetem ungeplantem Ausstieg kurz nachfragen, etwa „Bist du ausgestiegen?“ mit „Pause machen“, „Jetzt weiterplanen“ und „Ich bin noch im Zug“. Bei unklarem Standort oder ausbleibender Antwort die Route nicht selbstständig ändern. Die ursprüngliche Reise mit Ziel, noch offenen Zwischenhalten, Profil und Umstiegsvorgaben erhalten. Bisher gefahrene Abschnitte bleiben Teil derselben Reise. Eine freiwillige Pause weder als verpassten Anschluss noch als persönliche Wegezeit lernen.

Die Pause kann offen bleiben oder eine gewünschte Dauer haben. Bei „Weiter zum Ziel“ ab dem aktuellen Standort oder einem angegebenen Ort planen. Weg zurück zum Gleis und persönlichen Puffer einbeziehen. Die bisherige Verbindung beibehalten, wenn sie noch erreichbar ist. Andernfalls passende Anschlüsse zum ursprünglichen Ziel anbieten und den Wechsel erst nach Auswahl übernehmen. Bei einer geplanten Pausendauer rechtzeitig an den Aufbruch erinnern. Während der Pause keine überholten Umstiegshinweise senden.

Prüffälle sind eine kurze Essenspause mit erreichbarem Anschluss, eine längere Pause mit späterer Weiterfahrt, ein regulärer Zughalt ohne Ausstieg und ein GPS-Ausfall. Die Pause muss nach erneutem Öffnen fortsetzbar sein.

**Ticket vorzeigen** In der laufenden Reise eine direkt erreichbare Schaltfläche für die Kontrolle vorsehen. Der Nutzer wählt dafür eine installierte Ticket-App wie TicketPlus+ oder Google Wallet. ReisePit öffnet die gewählte App, ohne das Ticket zu kopieren. Ein direkter Sprung zum konkreten Fahrschein ist nur bei belegter Unterstützung durch die Ziel-App vorgesehen. Andernfalls die App öffnen und die Auswahl des Tickets dort belassen.

Bei Rückkehr die laufende Reise und die zuletzt geöffnete Ansicht wiederherstellen. Aktuelle Änderungen an Gleis, Abfahrtszeit und Anschluss weiter berücksichtigen. Prüfen mit App-Wechsel, erneuter Kontrolle, zwischenzeitlich beendetem ReisePit-Prozess und fehlender Ticket-App. Die Reise bleibt auch ohne hinterlegte Ticket-App nutzbar.

**Rollerakku parallel zur Reise im Blick behalten** Bei einer Reise mit Roller die aktuellen BMS-Werte aus dem bereits laufenden Fahrdienst auf dem Fahrhandy mitlesen. Eine einzige Bluetooth-Verbindung zum Roller nutzen. Beim Wechsel zwischen Navigation, Fahr-Cockpit und Ticketanzeige die Bereitschaft erhalten. Akkustand, Ladeleistung und geschätzte Reichweite mit der für die verbleibenden Rollerabschnitte benötigten Energie samt Reserve vergleichen. Bei Ladung im Zug nur bereits nachgeladene Energie als verfügbar werten. Bei fehlenden aktuellen Daten den letzten Stand mit Messzeit kennzeichnen und keine Reichweite als gesichert ausgeben. Die Reiseplanung bleibt auch ohne BMS verwendbar.

Im Stand 3.7.1 veröffentlicht der BmsMonitorService Messungen über LocalBms. Das Pausieren der RideActivity beendet den Dienst nicht.

**Praxisrückmeldung vom 29.12.2026** Die bestehende Rollerakku-Überwachung lief auf dem S20 FE während der Zugfahrt auch bei ausgeschaltetem Display weiter. Diese Funktion bei der Integration beibehalten.

**Offen für ReisePit AP** Die vorhandenen Messwerte in der Reiseplanung nutzen. Das Zusammenspiel mit aktiver Navigation ohne Zentrale prüfen, auch bei ausgeschaltetem Display, Wechsel zur Ticket-App, Bluetooth-Unterbrechung und Wiederempfang. Beim Laden im fahrenden Zug und der anschließenden Rollerfahrt auf die korrekte Trennung von Zug- und Rollerkilometern achten.

**Bevorzugte Variante zur Prüfung · ReisePit AP** Als eigenständig nutzbaren Bereich innerhalb der AutarPie-Installation nach dem Vorbild des Fahr-Cockpits vorsehen. Direktstart über eine eigene Android-Startbildschirmverknüpfung sowie Einstieg aus AutarPie. Eigene Ansicht für Planung und laufende Reise, Profile, Erinnerungen und Lernwerte. Beim Direktstart keine Einrichtung der Wohnwagenanlage, keine Zentrale und keine Rollerkopplung voraussetzen. Bei aktiver Reise direkt zur Reisebegleitung zurückkehren. Lokale Rollerdaten des Fahrhandys nur bei Bedarf verwenden. Prüfen mit frischer Installation ohne Anlagenkonfiguration, manuell angegebenem Start und ohne BMS sowie beim Wiedereinstieg während einer Reise. Das ist zunächst ein Konzept innerhalb derselben APK. Fahrplandaten und Updateumfang sind noch offen.

## 31.12.2026 · ReisePit AP · Indirekte Auslastungsschätzung

Wenn offizielle Auslastungsprognosen fehlen, zusätzlich eine nachvollziehbare abschnittsbezogene Schätzung aus zulässigen, möglichst aggregierten öffentlichen Daten und persönlichem Erfahrungslernen prüfen. Neben Wochentag/Uhrzeit, Feiertagen und Ferien insbesondere Feiertagsnächten (z. B. Neujahrs-Heimreise), Brückentagen, regionalen Ferienreisen, Pendlerströmen, Tourismus-/Veranstaltungskalendern, Wetter bei Freizeit-/Wintersportzielen, Start-/Endbahnhöfen, Zugangebot, Störungen und ggf. öffentlich verfügbaren aggregierten touristischen Buchungs-/Nachfrageindikatoren berücksichtigen. Keine personenbezogenen Reise- oder Buchungsdaten Dritter und keinen Zugriffsschutz umgehen. Bei fehlenden Signalen unbekannt anzeigen; jede Schätzung mit Ursache, Datenstand, Vertrauensniveau und Vergleichsgrundlage kennzeichnen. Persönliche Rückmeldungen je Strecke, Richtung und Haltepaar vom allgemeinen Modell unterscheiden. Prognosen mit späteren Beobachtungen vergleichen und Faktoren nur bei belegtem Nutzen gewichten. Eine erwartete geringere Auslastung darf keinen unsicheren Anschluss rechtfertigen. Stand: Konzept ergänzt, Quellenverfügbarkeit und Modellgüte noch nicht geprüft.

## 31.12.2026 · ReisePit AP · Datenquellen vor Implementierung absichern

Ein öffentlicher DB-Verbindungslink ließ sich im ChatGPT-Cloudbrowser wegen einer serverseitigen Bot-Erkennung (Fehler 751) nicht interaktiv auslesen. Das ist kein Test einer ReisePit-App oder einer zugelassenen Datenschnittstelle. Keine Abhängigkeit von Webseiten-Scraping, privaten und nicht verbindlich unterstützten Navigator-Endpunkten oder Umgehung von Zugriffsschutz einplanen.

Vor Implementierung einen kleinen getrennten Datenquellen-Test vorsehen. Deutschlandweite routingfähige DELFI-Sollfahrplandaten (GTFS/NeTEx) sind über das OpenData-ÖPNV-Portal dokumentiert; DELFI-Realtime (GTFS-RT/SIRI) über die Mobilithek, mit regional unterschiedlicher Datenqualität. DB API Marketplace dokumentiert Bahnhofs-/Fahrtinformationen; Freischaltung, aktuelle Nutzungspläne/Lizenzen, etwaige Migration Timetables zu OpenBoards und Kosten gesondert prüfen. RIS-Angebote können kostenpflichtig sein. Eine verfügbare Bahnhofstafel bedeutet noch keinen vollständigen bundesweiten Verbindungsrouter. Auslastungsdaten für genutzte Teilstrecken separat auf Verfügbarkeit, Rechte, Aktualität und Abdeckung prüfen; keine Garantie. Persönliches lokales Auslastungslernen und manuelles Reiseerfassen bleiben selbst bei fehlenden Liveschnittstellen möglich.

Stabile austauschbare Provider-Schnittstellen für Fahrplan, Verbindungssuche, Echtzeitdaten, Auslastung und Fuß-/Rollerwege vorsehen. Kleine zielgerichtete Abrufe, Zeitstempel und Offline-Zwischenstand; ohne aktuelle Daten keine Anschlusssicherheit vortäuschen. ReisePit AP bleibt ohne G5 eigenständig nutzbar. Zugangsdaten nicht in öffentlicher APK oder Repository veröffentlichen. Keine kostenpflichtigen Verträge ohne ausdrückliche Freigabe. Vor dem großen Update mit einem echten Regionalverkehrs-Testfall auf derselben Strecke Fahrplan, Alternativen, Gleis/Verspätung, kurzfristig veränderte Anschlüsse und Datenlücke praktisch prüfen. Noch kein API-Zugang eingerichtet, kein produktiver Datenabruf oder Code geändert.

Quellen zur Vorprüfung: https://developers.deutschebahn.com/db-api-marketplace/apis/marketplace ; https://developers.deutschebahn.com/db-api-marketplace/apis/product/ris-journeys-netz ; https://www.opendata-oepnv.de/ ; https://www.delfi.de/de/aktuelles/ .

## 30.12.2026 · Wunsch · ScootPit AP: Parken mit einem Bedienvorgang

Tim möchte am geparkten Roller über einen direkt erreichbaren Schalter beziehungsweise eine frei wählbare Schaltfläche „Fahrt beenden & BMS sperren“ beide bisherigen Schritte gemeinsam starten. Höchstens eine Bestätigung für den gesamten Vorgang. Die separaten Funktionen Fahrt beenden, pausieren und BMS sperren weiterhin anbieten.

Quellstand 3.7.1: RideActivity.confirmEndTrip löst ACTION_END_TRIP aus und setzt offerLockAfterRide. Der Dienst schließt die Fahrt ab und hält für 30 Sekunden die Stillstandsprüfung für die nachfolgende Sperre bereit. Der getrennte BMS-Schaltvorgang fragt erneut nach. Für die gemeinsame Aktion den bestätigten Auftrag an den Dienst übergeben; Fahrtabschluss und Sperre jeweils nach ihrem tatsächlichen Ergebnis melden. Fahrtabschluss zuverlässig speichern, doppelte Abschlüsse verhindern und letzten BMS-Stand sichern. Die anschließende Sperre nur bei bestätigtem Stillstand, ausreichender geringer Last und gültiger BMS-Verbindung unter den bestehenden Schutzbedingungen ausführen. Nach der gemeinsamen Bestätigung automatisch auf die nötige kurze Ruhezeit warten, ohne erneute Nachfrage. Keine unbefristeten Sperraufträge. Bei Bewegung, widersprüchlichem Auftrag, Wechsel des Rollers, Ablauf oder unbekanntem Zustand abbrechen. Ladefreigabe unverändert lassen. Ist die Fahrt bereits beendet, darf die Aktion den gültigen Sperrwunsch weiterhin ausführen. Wenn nur der Fahrtabschluss gelingt, klar „Fahrt gespeichert · BMS-Sperre nicht bestätigt“ mit Grund anzeigen, ohne erneute Fahrtbuchung. Bei bereits bestätigter Sperre keinen weiteren Schaltbefehl senden.

Prüfen: geparkter Roller, aktiver Fahrtabschluss mit einmaliger Bestätigung, automatische kurze Lastwartezeit, bereits beendete Fahrt, bereits gesperrtes BMS, fehlender Stillstand, erneutes Losfahren, Funklücke, Zeitablauf, abgebrochene Bestätigung, bestätigte Hardwareantwort versus Fehler, ausgeschaltetes Display und G5 nicht erreichbar. Bedienung und Datensicherheit auf dem S20 erhalten. Als Teil des zurückgestellten gemeinsamen Updates sammeln; noch nicht umgesetzt.

## 30.12.2026 · Wunsch · BMS-Entsperrung in ScootPit AP vorbereiten

Tim möchte schon vor dem Gang zum Roller, beispielsweise im Laden, die Entladefreigabe bewusst anfordern. Bei anschließender direkter BMS-Verbindung soll der bestätigte Auftrag selbstständig ausgeführt werden, auch mit gesperrtem Display und ohne erreichbares G5.

In 3.7.1 unterstützt PendingDischarge einen bestätigten, ans ausgewählte BMS gebundenen Schaltwunsch während der Verbindungsübernahme. Er verfällt nach 20 Sekunden. RideActivity zeigt einen abbrechbaren Warte-Dialog. Für die gewünschte vorbereitete Freigabe einen eigenen einmaligen, befristeten Auftrag vorsehen. Vorschlag: einstellbare Gültigkeitsdauer mit 5 Minuten als Startwert. Restzeit, Zielroller, Warten auf Verbindung, Abbruch, Ablauf und zurückgelesenen Hardwarezustand deutlich anzeigen. Bei ausgeschaltetem Display warten dürfen; Bedienbarkeit des übrigen Cockpits erhalten. Keine automatische Entsperrung bei jeder Annäherung. Keine erneute Bestätigung am Roller nötig, sofern der bewusst bestätigte Auftrag noch gültig ist und die Prüfungen erfüllt sind.

Bei Verbindung zuerst Gerätezuordnung, aktuelle Freigaben, Zuständigkeit und zulässigen Zustand prüfen; vorhandene Schutzprüfungen erhalten und die Ladefreigabe unverändert lassen. Ist die Entladefreigabe schon aktiv, den Auftrag ohne erneutes Schalten als erfüllt abschließen. Auftrag durch Abbruch, Ablauf, erneute Sperre, Profilwechsel, beendete Bereitschaft oder Prozess-/Geräteneustart verwerfen. Nach unklarer BMS-Antwort den tatsächlichen Zustand prüfen; kein blindes Nachsenden. Die bestehende kurze Frist für unmittelbare Schaltaufträge getrennt erhalten.

Prüffälle: bestätigten Auftrag ohne Reichweite anlegen, später mit ausgeschaltetem Display verbinden, anderer Roller in Reichweite, Ablauf vor Verbindung, Abbruch, Sperre, ausgeschaltetes G5, bereits freigegebenes BMS, unbekannter Schutzstatus, Neustart sowie bestätigte und unbestätigte Hardwareantwort. Noch nicht umgesetzt.

## 29.12.2026 · Offen in 3.7.1 · Roller-BMS im Dashboard bedienen

Gewünscht ist eine frei platzierbare Kachel „Roller-BMS“ mit zwei getrennten Bedienelementen für Laden und Entladen. Jeweils die vom BMS gemeldete Freigabe, Sperre oder einen unbekannten Zustand zeigen. Ladefreigabe und tatsächlichen Stromfluss unterscheiden. Bei Entladen die Wirkung auf den gesamten Roller einschließlich Fahrfreigabe deutlich machen. Eine Änderung darf die jeweils andere Freigabe nicht unbemerkt ändern.

**Verbindliche Anforderung vom 29.12.2026** Die lokale BMS-Bedienung am bevorzugten Fahrhandy muss auch bei komplett ausgeschalteter oder unerreichbarer Zentrale funktionieren. Das S20 FE liest beide Freigaben direkt über Bluetooth, schaltet sie im zulässigen Zustand und prüft die Rückmeldung selbst. Keine Netzwerkverbindung, keine Live-Bestätigung durch das G5 und kein manueller Wechsel in den Einzelbetrieb erforderlich. Die Kachel nutzt die bestehende lokale BMS-Verbindung. Vom S10 oder G5 ausgelöste Aufträge im Anlagenverbund bleiben getrennt geregelt. Rechte und Schutzprüfungen erhalten.

Abnahme mit ausgeschaltetem G5 und nach Kaltstart des S20 FE ohne WLAN. Beide Richtungen jeweils einzeln testen. Bei Rückkehr ins Netz den aktuellen BMS-Zustand übernehmen, keine alten Befehle nachholen oder doppelt ausführen. Die fehlende Zentralenverbindung ist für sich allein kein Sperrgrund. Fehlender Stillstandsnachweis bleibt ein eigener Sperrgrund. Den Sonderfall eines geparkten Rollers im fahrenden Zug bei der Statusanzeige berücksichtigen.

In 3.7.1 liest BmsMonitorService beide Zustände. Für die Entladefreigabe gibt es bereits das bestätigte Sperren und Freigeben im Stand. Diesen Weg mit Geräteberechtigung, Zuständigkeit, Stillstandsprüfung, Last- und Schutzprüfung wiederverwenden. Der vorhandene Ablauf hat Abhängigkeiten von der Ladefreigabe. Wechselwirkungen und die Rückkehr aus einer manuell gesetzten Sperre prüfen. Für die Ladefreigabe gibt es bisher keinen eigenen Schaltweg. Tim bestätigt am 29.12.2026, dass er die Ladefreigabe seines BMS mit der Overkill-App schalten kann. Für AutarPie das getrennte Schalten und Rücklesen beider Freigaben vorsehen. Den eigenen Schaltweg, die unveränderte jeweils andere Freigabe und die Wirkung an der Ladebuchse am Gerät prüfen.

Beide Freigaben lassen sich bereits getrennt aus dem BMS-Paket lesen. RollerStore liefert sie im Anlagenverbund. Bei der lokalen Anzeige auf dem Fahrhandy fehlen chargeEnabled und dischargeEnabled noch in LocalBms.displayReading(). Beide mit dem Messzeitpunkt bis zur Kachel weiterreichen. Änderungen über die Overkill-App nach Wiederverbindung aus dem aktuellen BMS-Paket übernehmen. Auch bei 0 A die tatsächlichen Freigaben anzeigen. Fehlende oder alte Statusdaten weder als Sperre noch als Freigabe werten.

Absicht bestätigen lassen, laufenden Auftrag als ausstehend anzeigen und erst nach aktueller Rückmeldung beide Schaltzustände aktualisieren. Bei unklarem Zustand keine Schaltung, keine fremde oder schutzbedingte Sperre aufheben, keine nachträgliche Ausführung nach Funkabbruch. Ein BMS-Auftrag startet weder einen 608PD-Vorgang noch eine Fahrt. Die Freigabe allein belegt keinen Ladestopp. Vorhandene Sperren bei aktiver Rückladung und fehlendem Stillstand erhalten.

Prüfen mit lokalem Fahrhandy und ohne Verbindung zur Zentrale, berechtigten Anzeigen im Verbund sowie Einzelbetrieb. Lokale Anzeige und zulässige Bedienung getrennt prüfen. Alle vier Kombinationen der beiden Freigaben, konkurrierende Aufträge, fehlende Berechtigung, veraltete Messung, Fahrt, Verbindungsabbruch und abweichende Rückmeldung berücksichtigen. Keine Hardwareprüfung oder Umsetzung erfolgt.

## 29.12.2026 · Offen in 3.7.1 · Drei unabhängige Energiezähler für den Roller

Tim möchte vor allem die an fremden Steckdosen gesammelte Energie sehen. Beide Richtungen am Wohnwagen getrennt summieren. Die frühere Idee einer Nettobilanz hat für diese Ansicht keine Priorität. Eine vorhandene Bilanzkachel und eigene Layouts bleiben erhalten.

- **Auswärts → Roller** zählt die am Rollerakku gemessenen Wh mit bestätigter Quelle „Auswärts“. Die Aufnahme an der Steckdose ist daraus nicht messbar. Schätzungen aus Funklücken getrennt ausweisen, offene Quellen erkennbar lassen.
- **Wohnwagen → Roller** zeigt die am Roller angekommenen Wh aus zugeordneten Wohnwagenladungen. Den wohnwagenseitigen Aufwand mit Kennzeichnung der Schätzung separat zeigen.
- **Roller → Wohnwagen** zeigt die vom zugeordneten 608PD an den Wohnwagen gelieferten Wh. Andere externe Ladequellen ausschließen.

Alle drei als wählbare Messwerte im gemeinsamen Kacheleditor anbieten. Jeweils mehrfach auf demselben Dashboard platzierbar. Pro Kopie eigene Beschriftung, Wh oder kWh und eigener Zeitraum mit „Heute“, „Letzte …“ (z. B. sieben Tage), letzter Kalenderwoche, „Freier Zeitraum“, „Seit Zurücksetzen“ und „Seit Beginn“. Für „Seit Beginn“ das früheste belegte Datum und mögliche Lücken zeigen. Manuelles Nullen setzt nur die Zeitmarke dieser Kachel. Andere Kopien, Gesamtsumme und Journal bleiben erhalten.

Dauerhafte Summen je Roller auch bei begrenzter sichtbarer Journalliste erhalten. Nachträgliche Zuordnungen, Synchronisation und Korrekturen dürfen keine Doppelzählung erzeugen. Bei einem Reset während der Ladung nur belegte Anteile im Zeitraum zählen. Erprobung mit zwei Kopien jedes Werts, unterschiedlichem Zeitraum, Nullung einer Kopie, Neustart, Geräteabgleich und mehr als 180 Abschnitten. Keine Vollständigkeit für frühere Zeiträume ohne Archivbeleg behaupten.

Im lokalen JavaScript-Test der vorhandenen Kacheln „Extern geladen“ und „Ladebilanz Roller“ blieben nach Duplizieren und erneutem Einlesen verschiedene Zeitmarken sowie sieben Tage neben einem Zähler seit Nullung erhalten. Die drei neuen Messwerte und „Seit Beginn“ sind vorgemerkt. Ein Gerätetest steht aus.

## 30.12.2026 · Wunsch · Verbrauchte Fahrenergie als vierter unabhängiger Rollerzähler

Tim möchte die mit dem Roller verfahrene Energie direkt sehen und nicht selbst aus einzelnen Fahrten berechnen. In 3.7.1 bietet das lokale Fahrtenbuch bereits „Zeitraum auswerten / Fahrten vergleichen“ (7 Tage, 30 Tage oder alle), mit Gesamtenergie und durchschnittlichem Wh/km, sofern Energie als Statistik gewählt ist. Die bisherige Summe erfasst vollständige bekannte Fahrtzusammenfassungen und kann bei fehlender Energie einer Fahrt unbekannt sein. Eine kumulierte frei konfigurierbare Fahrenergiekachel im AutarPie-Dashboard fehlt.

Für das spätere gemeinsame Update neben den drei Energierichtungszählern eine vierte unabhängige Kachel „Roller · Fahrenergie“ für die BMS-seitig erfasste Entnahme während aufgezeichneter Fahrten anbieten. Wh/kWh, frei wählbare Zeiträume, mehrere Kopien, „Seit Beginn“ und individuelle Nullung wie bei den drei vorhandenen Wünschen; optional tatsächliche Strecke und gewichtete Wh/km des gleichen Zeitraums in der Detailansicht. Auch im ScootPit AP zugänglich machen. Lokale abgeschlossene und laufende Fahrten bereits vor dem Zentralenabgleich berücksichtigen; eine laufende Fahrt nicht noch einmal zum abgeschlossenen Datensatz addieren. Zeitgrenzen innerhalb einer Fahrt nach hinreichend aufgelösten Messpunkten verteilen, bei fehlender Grundlage unvollständig markieren. Unbekannte Fahrenergie, Funklücken, Wiederherstellung und importierte Fahrten nachvollziehbar behandeln. Keine Rückspeisung zum Wohnwagen oder getrennte Standverbrauchsmessungen als Fahrenergie zählen. BMS-Entnahme während der Fahrt nicht als reine Motorleistung bezeichnen. Zeitmarken je Kachel und Rollerprofil unabhängig halten; Fahrtarchiv und Kilometerzähler unangetastet lassen. Kein automatischer Nettovergleich der vier Zähler. Noch nicht umgesetzt.

## 29.12.2026 · Offen in 3.7.1 · Letzte Sondernutzung beim Zusatzspeicher kenntlich machen

Bei aktueller lokaler Standladung zeigt die Ansicht neben Livewerten weiterhin „Geladen · gemessene Abschnitte“ und „Wohnwagenanteil · geschätzt“ der letzten bekannten Roller-Sondernutzung. Beide Werte stammen aus der Sitzung und bleiben auch nach deren Ende ohne Datumsangabe sichtbar. Im JavaScript-Test mit beendeter Sitzung und wechselndem lokalem Ladestrom blieben beide Energiewerte unverändert. Kein Gerätetest.

Beendete Vorgänge mit „Letzte Sondernutzung“ und Datum bzw. Zeitraum kennzeichnen. Die zugehörigen Messzeiten und Lücken eindeutig zuordnen. Den aktuellen Ladevorgang, die gemessene Energie am Roller und die geschätzte Entnahme aus dem Wohnwagen klar unterscheiden. Beim Test auch getrennte Zentrale, erneuten Abgleich, aktive Sondernutzung und fehlende Historie berücksichtigen.

## 29.12.2026 · Offen in 3.7.1 · Kurze Roller-Sondernutzung und Standladung abgleichen

Praxisrückmeldung zum Ladejournal ergänzt. Am 22.12. erschien „Wohnwagen“ im Detail, am 28.12. trotz berichteter kurzer Sondernutzung nicht. Die Tageszeile allein erklärt den Unterschied nicht. Ob der passende Sondernutzungseintrag auf Zentrale und Anzeige vorlag, ist offen.

In einem JavaScript-Test mit zwei aufeinanderfolgenden Abschnitten (Schätzung und Messung) genügte eine Sekunde Überschneidung mit einem gespeicherten Vorgang für „Wohnwagen“ im betroffenen Abschnitt. Ohne Vorgang oder bei nur angrenzenden Zeiträumen blieb die Quelle offen. Beim manuellen Beenden prüft RollerStore keine Mindestdauer. Die separate Startautomatik benötigt passende BMS-Messungen und einen zugeordneten Ladeweg.

Für die Prüfung kurze manuelle und automatisch erkannte Ladevorgänge getrennt betrachten. Start und Ende im Rollerjournal der Zentrale mit dem Stand am Fahrhandy vor und nach erneutem Abgleich vergleichen. Messabschnitte und Funklücken einzeln prüfen, auch bei Teilüberschneidungen. Fehlende Zuordnung nachvollziehbar anzeigen und keine zusätzliche Energie buchen. Ursache im konkreten Fall noch ungeklärt.

### Wochenvergleich für Auswärtsladung und Rückspeisung · 29.12.2026 · offen

Im Roller-Ladejournal für die letzte abgeschlossene Kalenderwoche und die letzten sieben Tage getrennt ausweisen, wie viel unterwegs in den Roller geladen wurde und wie viel der zugeordnete 608PD im selben Zeitraum an den Wohnwagen geliefert hat. Datumsgrenzen anzeigen. Als „Auswärts“ markierte Messungen summieren, geschätzte Zuwächse und offene Quellen separat zeigen. Im Stand 3.7.1 umfasst „Auswärts gemessen“ nur die angezeigten Abschnitte ohne Wochenfilter. Das 608PD-Journal fasst auch andere externe Wohnwagenladungen zusammen.

Den vorhandenen Prüffall über die Wochengrenze verwenden. Keine doppelte Buchung als externe Zufuhr und keine Zuordnung gemischter Akkuenergie zu einer bestimmten Quelle. Verbleibende Energie, Fahrverbrauch und Verluste können die beiden Mengen unterscheiden. Die Differenz ist kein Wirkungsgrad. Bei nachträglicher Kennzeichnung, Messlücken, Synchronisation und Abschnitten an der Wochengrenze die Summen prüfen.

### Gewünschte Dokumentation von Auswärtsladungen

Eine zusammenhängende externe Ladung soll im Journal auch bei mehreren Messabschnitten und Funklücken eindeutig als „Auswärts“ dokumentierbar sein. In 3.7.1 beginnt jeder neue Abschnitt mit „Quelle offen“. Die am Fahrhandy gespeicherte Kennzeichnung gilt nur für den jeweiligen Abschnitt. Für das Sammelupdate eine gemeinsame Bestätigung pro Ladevorgang prüfen. Fehlender Kontakt zur Zentrale oder ein fehlender Sondernutzungseintrag allein belegen keine externe Quelle. Später eintreffende Zuordnungen berücksichtigen, Messung und Schätzung getrennt halten und die Wohnwagenbilanz auf Doppelzählung prüfen.

## 29.12.2026 · Offen in 3.7.1 · Ladequelle im Tagesüberblick des Roller-Ladejournals

Die Tageszeile zeigt immer „auswärts“ mit einer Teilsumme oder einem Strich. Das wirkt wie eine Zuordnung der gesamten Ladung. In roller-ui.js zählt parkedJournal nur gemessene, ausdrücklich als auswärts markierte Abschnitte ohne Überschneidung mit einer Sondernutzung. Bei zeitlicher Überschneidung zeigt die Detailzeile automatisch „Wohnwagen“ und sperrt die Auswahl. Die manuelle Kennzeichnung ist eine Notiz ohne Auswirkung auf Akkustand und Wohnwagenbilanz.

Im Tagesüberblick die erkannten Quellen verständlich benennen. Die gemessene Auswärtssumme nur bei passenden Messwerten zeigen. Offene Quellen, gemischte Tage, Schätzungen und Sondernutzung unterscheidbar halten. Keine zusätzliche Buchung aus der Kennzeichnung ableiten.

Im JavaScript-Test mit sechs synthetischen Fällen erschien „auswärts —“ auch bei erkannter Sondernutzung, manueller Wohnwagenzuordnung, offener Quelle und reiner Schätzung. Nur die gemessene Auswärtsladung ohne Überschneidung lieferte eine Summe. Diese Fälle sowie gemischte Tage nach der Korrektur prüfen. Die Zuordnung im konkreten Gerätearchiv ist anhand der Tageszeile allein nicht prüfbar.

## 29.12.2026 · Offen in 3.7.1 · Letzten Rollerstand nach Rückkehr in den Anlagenverbund abgleichen

### 30.12.2026 · Ergänzung · Lokales Fahrtenbuch unmittelbar im Roller-Dashboard

Erneute Praxisrückmeldung: Zwei heutige Fahrten fehlen im E-Scooter-Dashboard des S20. Auf dem Fahrhandy stehen lokale Fahrtdaten unabhängig vom Zentralenabgleich zur Verfügung. In 3.7.1 bezieht rollerSnapshot im Viewerbetrieb den Rollerblock von LanSync; RideExchange.annotate ergänzt Ladungen und Abstellstand, lässt rideSummary jedoch unverändert. RideExchange.completed speichert regulär abgeschlossene Fahrten auch lokal. Diese Daten sowie geeignete lokal wiederhergestellte oder importierte Fahrten für das eigene Dashboard nutzen. Keine Voraussetzung, dass der Upload ans G5 bereits abgeschlossen ist. Die konkrete Ursache des fehlenden Abgleichs bleibt separat zu untersuchen.

Lokale und zentral empfangene Zusammenfassungen desselben Rollerprofils anhand stabiler Fahrtidentität zusammenführen und nach Ende sortieren. Den sichtbaren Status „lokal gespeichert · Abgleich ausstehend“ bis zur bestätigten Übernahme kennzeichnen. Abgleichstatus und gespeicherte Messdaten trennen. Lokale Historie auch bei unerreichbarer Zentrale und leerem Zentralencache anzeigen können. Nach der Rückkehr zur Zentrale denselben Eintrag ohne zusätzliche Zählung weiterführen. Den Import und die Wiederherstellung aus dem vorherigen Fahrabbruch berücksichtigen. Keine fehlenden Messwerte erfinden. Prüfen mit zwei neuen regulären lokalen Fahrten, älterer Liste vom G5, ausgeblendetem Netz, Neustart der Anzeige und anschließendem Abgleich. Noch nicht umgesetzt.

Nach etwa einer Stunde im gemeinsamen Hotspot zeigt die zweite Anzeige noch den morgendlichen Ladestand der Zentrale. Das Fahrhandy kennt bereits einen neueren Stand vom Abend. Beide Messungen sind als alt markiert. Die letzte Fahrt bestätigt den neueren Prozentwert. Der Live-Status der Wohnwagenmessung belegt keinen erfolgreichen Abgleich der Rollerwerte.

Nachtrag aus dem Gerätevergleich vom 29.12. Auf beiden Anzeigen einschließlich des Fahrhandys endet „Letzte aufgezeichnete Fahrten“ am Vortag. Im lokalen Fahrtenbuch des Fahrhandys sind mehrere regulär abgeschlossene Fahrten vom aktuellen Tag vorhanden, darunter Fahrten vor dem Abbruch. Die fehlende Abschlussdatei einer einzelnen Fahrt erklärt diese Abweichung nicht. Beide Anzeigen beziehen rideSummary von der Zentrale. RideExchange.annotate ergänzt lokale Standladungen und den Abstellstand, aber keine lokalen Fahrten. Ein lokal neuerer Akkustand auf dem Fahrhandy ist daher mit einer veralteten Fahrtenliste vereinbar.

Abgleich für bereits gespeicherte Fahrten prüfen. RideExchange.flush sortiert die Schlüssel, dadurch kommen bei ausstehenden Einträgen Ladeabschnitte vor Abstellstand und Fahrten. Der erste fehlgeschlagene Versand kann alle folgenden Meldungen aufhalten. Einen Einzelfehler isolieren und mit begrenzten Wiederholungen nachholen. Getrennt nach Meldungsart den Stand beim Fahrhandy, die Bestätigung der Zentrale und die Weitergabe an beide Anzeigen prüfen. Nach einem Ausfall müssen auch ältere ausstehende Fahrten genau einmal erscheinen. Den Test mit einer regulär abgeschlossenen kurzen Fahrt und einer früheren Fahrt desselben Tages durchführen. Importierte Teilfahrten separat beurteilen.

Geprüft an 3.7.1. Die Anzeige kann lokal neuere Werte aus LocalBms auswählen. Die Abstellmeldung in RideExchange überträgt für das zugeordnete BMS nur Prozentwert, Messzeit und Quelle. Ausstehende Übertragungen laufen über einen Hintergrundauftrag mit wachsendem Wiederholungsabstand. Ein bereits geplanter Auftrag wird bei schedule nicht vorgezogen. Ein Fehler einer früheren Meldung kann die folgenden Meldungen zurückstellen. Auch den Austausch des gesamten Rollerblocks bei abweichender sessionRevision in LanSync.accept prüfen. Wo der konkrete Datensatz ausblieb, ist offen.

Bei wiederhergestellter Verbindung zur bestätigten Anlage den neuesten gespeicherten BMS-Messpunkt priorisiert übertragen und den Empfang nach dauerhafter Speicherung bestätigen. Unabhängig von Fahrtenbuch, Ladejournal und erneutem Bluetooth-Kontakt nachholen. Alle Anzeigen nach BMS-Zuordnung und tatsächlicher Messzeit aktualisieren. Verfügbare Werte gemeinsam übertragen, fehlende Felder unbekannt lassen und ältere Daten nie unter einem neuen Zeitstempel anzeigen. Empfangszeit macht eine Messung weder frisch noch zur Schaltfreigabe. Diagnose mit letzter Messzeit, anstehender Übertragung und letzter Bestätigung vorsehen.

Prüfung der Anzeige mit simulierten Zeitständen bestanden. Auf den Geräten noch prüfen mit länger getrennter Zentrale, gesperrtem Fahrhandy als Hotspot, ausgeschaltetem Roller, ausstehendem Hintergrundauftrag, blockierter älterer Meldung und verspätetem älterem Datenpaket. Nach Rückkehr müssen alle Anzeigen denselben letzten Stand mit ursprünglicher Uhrzeit und Kennzeichnung als veraltet zeigen.

## 29.12.2026 · Wunsch · Erkannte Abwesenheiten nachvollziehbar anzeigen

Praxisfrage: Der Nutzer möchte erkennen, welche Zeiten die App bei der automatischen Anwesenheitserkennung tatsächlich erfasst hat und die sie zum Verbrauchslernen heranzieht. Der bisherige Dialog „Anwesenheit und Planung“ zeigt aktuellen Status und nicht abgeschlossene Planungen; die historische Ereignisliste wird im Dialog nicht angezeigt. PresenceStore hält Zustandswechsel für drei Jahre vor, soweit beobachtet; der Snapshot enthält bereits die letzten 30 Tage. Der tatsächliche Geräteverlauf ist noch nicht geprüft.

Die Einstellungskarte „Energieplanung“ wird in 3.7.1 aufgrund des Worts „Aufstellung“ im Kartentext automatisch der Gruppe „Solaranlage“ zugeordnet. Künftig eine explizite, nachvollziehbare Zuordnung der Anwesenheit und Energieplanung vorsehen, z. B. „Speicher & Energie“.

Vorschlag für das nächste Sammelupdate: historischer Verlauf mit Beginn, Ende, Dauer, laufender Abwesenheit und unklaren Abschnitten. Frei wählbarer Zeitraum, bekannte historische Zeiten sofort zeigen, ältere Zeiträume bei Bedarf laden. Geplante und erkannte Zeiten unterscheiden. Ausgangssignal (WLAN) als Erkennung kenntlich machen; keine unbekannten Zeiten als Abwesenheit ausgeben. Verbrauchsauswertung auf Anzeigehandys nur bei ausreichender Messabdeckung. Nachträgliche Korrektur als eigene Änderung mit Originalereignissen erhalten und betroffene Lernzeiträume gezielt neu bewerten, sofern der Nutzer die Funktion bestätigt.

## 29.12.2026 · Offen in 3.7.1 · Lokale Rollerwerte bei getrennter Zentrale

### Ergänzung am 29.12.2026 · Laufende Ladung unterwegs im Dashboard

Auch ohne Verbindung zum G5 die auf dem Fahrhandy verfügbaren Werte sofort auf dem aktiven Dashboard anzeigen. Praxisfall ist die Zugfahrt mit einem im Stand ladenden Roller. Die App muss dafür keine Rollerfahrt aufzeichnen. Die Aktualität je Messwert anhand der benötigten Quellen prüfen. Bei frischem lokalem BMS Akkustand, Spannung, Strom und Leistung farbig anzeigen. Schätzwerte wie Restladezeit und Reichweite nur mit ausreichender Grundlage aktualisieren. Die Meldung zur unerreichbaren Zentrale eindeutig auf die Zentrale beziehen.

Für den laufenden Ladevorgang die seit Ladebeginn am Roller gemessenen Wh fortlaufend anzeigen, auch vor der Zuordnung. Bei „Quelle offen“ als solche kennzeichnen und die Quelle direkt am Fahrhandy für den Vorgang bestätigbar machen. Nach Zuordnung zu „Auswärts“ bereits erfasste und neu eintreffende Messabschnitte in den passenden Zählerkacheln berücksichtigen. Keine automatische Zuordnung aufgrund der Trennung vom G5. Geschätzte Lücken separat halten. Fehlende Wohnwagenmessungen und unvollständige Archivstände mit ihrem tatsächlichen Datenstand kennzeichnen.

Prüfen mit mehreren Zeiträumen desselben Zählers, Funklücke, Ladepause, Handy-Neustart, nachträglich eingehender Sondernutzung und wiederholtem Abgleich. Keine doppelte Zählung oder Verwechslung mit der letzten Wohnwagenladung. Der erneute JavaScript-Test in 3.7.1 bestätigt die falsche Grau-Markierung bei Reichweite und Restladezeit. Er belegt keine vollständige Ausgrauung aller Kacheln am Gerät.

Bei aktuellen BMS-Daten aus dem lokalen Fahr-Cockpit erscheinen Restladezeit und Restreichweite grau mit „Letzter Stand“, sobald die Anzeige keine Verbindung zur Zentrale hat. Die direkten Messwerte bleiben farbig. Im JavaScript-Test mit identischen Eingaben und wechselndem Verbindungsstatus blieben beide Rechenergebnisse gleich. Nur ihre Aktualitätsanzeige wechselte. Kein Gerätetest.

In dashboard-core.js prüft dataStatus die BMS-Aktualität auch für berechnete Rollerwerte, nimmt bei getrennter Zentrale aber nur direkte Rollerwerte von der Offline-Markierung aus. Für Restladezeit und Reichweite die tatsächlich benötigten lokalen Daten berücksichtigen. „Geschätzt“ beibehalten. Bei veralteten Messungen, fehlender Ladeleistung oder unbekanntem Ziel keine aktuelle Ladezeit vortäuschen. Zentralenabhängige Werte weiter getrennt behandeln.

Abnahme mit und ohne Verbindung zur Zentrale, bei BMS-Ausfall und nach Wiederempfang. Status auch ohne neue Messung nach Ablauf der Gültigkeit aktualisieren.

## 30.12.2026 · Hohe Priorität · Solarvorschau und Soll-/Ist-Rückschau verlässlicher machen

Erneute Praxisrückmeldung unter 3.7.1: Sieben angezeigte Tage mit überwiegend stark zu hohem gewichteten Soll des festen Solarertrags. Die sehr trüben Tage weichen besonders deutlich ab, während ein anderer Tag ungefähr passt. Auch die aktuelle Tagesvorschau erscheint zu hoch. Der heutige Live-Ertrag ist allerdings als Teilsumme mit unvollständiger Messabdeckung gekennzeichnet. Die Screenshotwerte allein belegen weder einen vollständigen heutigen Tagesertrag noch die konkrete Ursache des historischen Fehlers. Private Messwerte und Screenshots bleiben außerhalb des Repositorys.

Quellprüfung: weather-history.js bildet das gewichtete Tages-Soll aus unveränderten ursprünglichen Ausgaben mit max(1,15−Vorlauftage). Die steilere Prüfvariante existiert, wird bislang nicht für das angezeigte Soll genutzt. solar-core.js mittelt vollständige verfügbare Modellprognosen. Das Ertragslernen verwirft Vergleichsintervalle unter 15 % beziehungsweise über 300 % der Prognose und begrenzt den standortbezogenen Faktor nach unten auf 0,5. Diese Filter schützen unter anderem vor ungeeigneten Beobachtungen, können bei wiederholt belegten sehr dunklen Tagen jedoch eine erforderliche Korrektur auslassen. Synthetischer JavaScript-Test im vorhandenen Code: Vier valide, vollständig abgedeckte Vergleichsintervalle mit Verhältnis unter 0,15 und drei weitere mit 0,8–1 ergeben Faktor 0,946 aus nur den drei übrigen Tagen; zehn geeignete Tage mit Verhältnis 0,2 ergeben Faktor 0,5. Damit ist der Mechanismus reproduziert. Ob genau diese Intervalle im privaten Archiv verworfen werden, ist noch offen.

Für das spätere gemeinsame Update priorisiert prüfen: Zeitraumexport der Originalprognosen mit Ausgabezeit, modellbezogener Einstrahlung, damals gültiger Geometrie, Korrekturfaktoren und wirklicher Messabdeckung; historische Ladebegrenzungen, fehlende Prognoseausgaben und alte Aktualisierungen prüfen. Vergleich von aktuellem Gewicht, steilerer Vorlaufgewichtung, Vortagsprognose und Zieltagprognose an denselben Originalen; systematische Abweichung und absoluten Tagesfehler anhand geeigneter Tage auswerten. Vorhersagefehler bei bedecktem Winterwetter von Hardware-, Schatten- und Messproblemen unterscheiden. Insbesondere die Untergrenze und den Ausreißerfilter für belegte schwache Tage untersuchen, ohne begrenzte oder lückenhafte Messungen als Lernbeleg zu behandeln. Wetterlagenabhängige, robuste Korrektur und ggf. empirisch belegte Modellgewichtung an getrennten Vergleichstagen prüfen. Das Ziel ist weniger tägliche Überschätzung bei erhaltener Prognosegüte für gute Solartage. Live-Vorschau und Rückschau getrennt bewerten; eine veränderte Rückschau allein verbessert keine künftige Prognose. Für den laufenden Tag Ist-bis-jetzt und erwarteten Restertrag intern mit ausreichender Messgrundlage berücksichtigen, Unsicherheit und konservative Akkuplanung prüfen. Keine pauschale Absenkung aller Vorhersagen. Ursprüngliche Prognosen, Messarchive, Lernwissen und vorhandene Soll-/Ist-Ansicht erhalten. Bestehende Testvarianten und die Präzisierung vom 19.12. berücksichtigen. Noch kein Geräteexport für diese Woche geprüft, keine Produktivänderung beauftragt.

**Verbindliche Ergänzung vom 30.12.2026:** Auch wiederholt sehr niedrige und tatsächlich gemessene Erträge (einschließlich unter 5 % des erwarteten Ertrags oder belegtem Nullertrag) müssen in die Prognosebewertung eingehen und bei geeigneter Messqualität zum Lernen beitragen. Die Abweichung allein darf kein Ausschlussgrund sein. Die bestehende Schwelle beträgt im Code 15 %, nicht 5 %. Fehlende Messungen, abgeregelte Erträge und tatsächliche Schwacherträge getrennt behandeln; keine fehlenden Werte als Nullertrag lernen. Die harte Faktoruntergrenze von 0,5 darf eine belegte stärkere Korrektur nicht dauerhaft verhindern. Bei der Abnahme auch wiederholt valide Verhältnisse von 0, 0,04 und 0,10 prüfen; gute Vergleichstage, Messlücken und Ladebegrenzungen als Gegenproben. Priorität hat eine verlässliche, ausreichend vorsichtige Energieplanung im Alltag, auch über mehrere trübe Tage. Für die Akku-/Verbrauchsplanung eine plausible niedrige Ertragsvariante aus dem nachweisbaren Fehlerverlauf prüfen und klar als Schätzung kennzeichnen; die zentralen Tagesprognosen und ihre ursprünglichen Vergleichswerte dabei erhalten. Keine Garantie für die Wetterentwicklung und keine Freigabe zur automatischen Ladung allein aus einer Prognose. Gesammelt, nicht umgesetzt.

## 31.12.2026 · Praxisprüffall · Wechsel von Ausrichtung und aktiven Solarkreisen

Bei wechselnder Aufstellung und vorübergehend weggepackten Modulen muss die Energieplanung dynamisch bleiben. In 3.7.1 erfasst PlantCommands vor und nach bestätigten Änderungen den Zeitpunkt und den Anlagen-/Aufstellungskontext (SolarPlanning.captureNative, MobileSolarDisplay.record); WetterClient aktualisiert die zugehörigen Einstrahlungsgrundlagen. Forecast berücksichtigt die aktiven Kreise. Bei gleichbleibender Hardwaredefinition bleibt der Schlüssel des allgemeinen Lernmodells bei Änderung von Aktivität und Ausrichtung bestehen; solarBuilder und forecastSingle unterscheiden standortspezifische Faktoren, übertragbares Anlagenwissen und Verbrauchsprofile. Das Löschen oder Ändern der Hardwaredefinition kann dagegen den systemKey ändern und die sofortige Nutzung des bisherigen Modells unterbrechen. Vorübergehend weggepackte Module bevorzugt deaktivieren, Kennungen und Konfiguration erhalten.

Grenze: Der aktuelle Tagesertrag in forecastSingle verwendet die aktuelle Aufstellung für den gesamten Tag; batteryForecast startet hingegen beim aktuellen SmartShunt-Stand und rechnet erst ab jetzt. In weather-history.js weightedForecast wird der Kontext der nächstliegenden Originalprognose gewählt und ältere Ausgaben anderer Kontexte werden nicht gemischt. Bei Aufstellungswechseln mitten am Zieltag ist ein vollständig zeitabschnittsgerechtes Soll-/Ist damit noch nicht belegt. Originalausgaben unverändert erhalten; ggf. eine getrennt gekennzeichnete aufstellungsbezogene Vergleichsrechnung oder Hinweis auf Anlagenwechsel vorsehen. Keine historischen Tage mit der heutigen Konfiguration neu bewerten, keine echten Messwerte ändern. Den laufenden Tag aus belastbarem Ist bis zum aktuellen Zeitpunkt und dem erwarteten Restertrag der neuen Aufstellung ableiten, ausreichende Messabdeckung vorausgesetzt. Temporär abgeschaltete Kreise ab dem Änderungszeitpunkt ausschließen; ihre vorherigen Erträge erhalten. Getrennt nach Hardware, Geometrie, Ort/Wetter und Aktivität fachlich passende frühere Erkenntnisse wiederverwenden, Verbrauchsmodell nicht unnötig neu lernen.

Prüfen: Wechsel mitten am Tag von mehreren aktiven Kreisen zu nur einem, gedrehte senkrechte Module, abgeschalteter ungemessener mobiler Kreis, Reaktivierung am selben und einem späteren Tag, unveränderte Geräte und Messwerte, fehlende Wettergrundlage sowie Wechsel der Hardwaredefinition. Keine künstliche Prognoseabweichung als Wetter- oder Ertragslernfehler interpretieren. Source-Befund, noch kein Gerätetest oder Produktivänderung; gemeinsam mit der Solarprognose bearbeiten.

## 30.12.2026 · Wunsch · Wetter-Tagesdetails als wischbares Großformat

Beim Antippen eines beliebigen Tages in der Wetter-/Sonnenstundenkachel den gewählten Kalendertag in einer großformatigen Tagesansicht öffnen. Innerhalb dieser Ansicht mit horizontalem Wischen zum vorherigen und nächsten Tag wechseln, ohne das Fenster zu schließen. Rückschau, heute und Vorschau sollen nahtlos aufeinanderfolgen, soweit Daten verfügbar sind. Als zusätzliche Bedienmöglichkeit sichtbare Zurück-/Weiter-Pfeile und „Heute“ vorsehen. Datum, Wochentag und tatsächlich zum Tag gehörender Wetterort klar anzeigen. Am Rand des verfügbaren Zeitraums keinen erfundenen Tag oder Sprung ans andere Ende.

Wichtige Wetter-, Sonnen- und Energiewerte über den gemeinsamen Kacheleditor für das Großformat frei auswählen, anordnen und hinsichtlich Größe und Farben soweit unterstützt gestalten; eigene gespeicherte Layouts je Gerät und Ausrichtung sowie unabhängig von der kompakten Wetterkachel. Verfügbare Werte u. a. Temperaturen, Wetterzustand, Sonnenstunden, Einstrahlung, Bewölkung, Niederschlag, Wind/Böen, Solar-Soll und Ist bzw. erwarteter Ertrag (feste und mobile Kreise getrennt), Verbrauch, Akkubilanz und Akkustand bei Sonnenuntergang; optional vorhandene Tageskurven. Tatsächliche Werte, Schätzungen, ursprüngliche Prognosen und Unsicherheit unterscheiden. Historische Aufstellung und Wettergrundlage beibehalten, fehlende Werte offen kennzeichnen. Detailinformationen der bisherigen Tagesfenster weiter zugänglich halten.

3.7.1: solar-ui.js openDay öffnet die Vorschau des gewählten Tages als einzelnes Modal. Navigation über gemeinsamen Kalendertag statt nur über den Index der künftigen Vorschautage vorsehen. Gespeicherte Tagesergebnisse sofort anzeigen, nur erforderliche Details für gewählten Tag gezielt nachladen, verspätete Antworten korrekt zuordnen. Vertikales Scrollen sowie vorhandene Diagramm- und Eingabegesten erhalten; horizontale Wischgeste nicht mit diesen verwechseln. Beim Schließen zur vorherigen Dashboardposition zurückkehren. Prüfen: Wechsel historische Tage/heute/Zukunft, Jahreswechsel, örtliche Kalendertage, Datenlücke, schneller mehrfacher Tageswechsel, Hoch-/Querformat, individuelle Einstellungen nach Neustart, keine vollständigen Archiv- oder Wetterabrufe bei jedem Wischen. Teil des zurückgestellten Sammelupdates, noch nicht umgesetzt.

## 24.12.2026 · Praxisbeobachtung zur Solarprognose

An drei aufeinanderfolgenden Tagen lagen die beiden schwächeren Erträge deutlich unter dem gewichteten Soll, der stärkste Tag deutlich darüber. Die Summe verdeckt die gegenläufigen Tagesfehler. Für die laufende Prüfung der Vorlaufgewichtung zusätzlich den absoluten Tagesfehler in Wh auswerten. Keine pauschale Korrektur aus drei Tagen ableiten.

Bei verfügbaren Originalen den gewichteten Anzeigewert, die gespeicherte Vortagsprognose, die erste Ausgabe am Zieltag und die steilere Testgewichtung für dieselben Tage gegenüberstellen. Vorlauf, Messabdeckung sowie mögliche Akku- und Reglerbegrenzungen prüfen. Den mobilen Schätzwert separat behandeln. Die Ursache ist offen. Keine privaten Ertragsdaten, Standorte oder Screenshots im Repository.

## 22.12.2026 · Offen nach 3.7.1 · Neustart der Zentrale bei ungenutztem 608PD

Der Ladeweg Roller → Step-down → 608PD → Wohnwagen ist für den seltenen Notfall vorgesehen. Im Alltag ist das Gerät meist abgesteckt. Ein gespeichertes, für Bluetooth aktiviertes Profil soll dafür keine dauerhafte Verbindung voraussetzen und allein den Neustart von der Anzeige aus nicht blockieren.

Befund unter 3.7.0, in 3.7.1 unverändert · CentralRestart.reason verlangt für jedes aktivierte Profil eine ungetrennte Rückmeldung unter zehn Sekunden mit Ruhemodus und 0 A. Schon „keine Rückmeldung“ blockiert den Neustart. Ein Test schreibt dieses Verhalten bisher ausdrücklich fest. Übergangsweise kann bei sicher beendetem und abgestecktem Lader die Bluetooth-Verbindung im gespeicherten Profil ausgeschaltet werden. Vor der nächsten Verwendung wieder aktivieren.

Prüfziel · Ein unbenutztes Profil von einer begonnenen, überwachten oder noch ungeklärten Ladung unterscheiden. Auch nach einer Funklücke oder einem App-Neustart darf ein unbestätigter Stopp nicht als Ruhe gelten. Eine fehlende Verbindung darf nie selbst als Entwarnung dienen. Schutz bei laufendem Archivabruf, aktiver Reglersteuerung, gültigem Ladeplan, aktiver Sondernutzung und Überwachung erhalten. Prüfungen für mehrere Profile, beide Anzeigen, abgesteckten Lader im Alltag, Abbruch während der Ladung und bestätigtes Ende vorsehen. Keine Änderung der Ladestartfreigabe.

## 22.12.2026 · Rückfrage zu den drei Energiekacheln

Die Ladebilanz zählt aus Sicht des Wohnwagens nur zugeordnete Rückladung abzüglich geschätzten Wohnwagenbedarfs für die Rollerladung. „Extern geladen“ enthält auch andere zugeordnete 608PD-Quellen zum Wohnwagen. Die externe Ladeleistung ist ein Momentanwert. Zeitabdeckung, Teilsumme und Schätzung getrennt erklären. Bei der Beschriftung prüfen, ob der allgemeine Hinweis „mit mobilem Modellanteil“ bei geschätztem Roller-Ladebedarf fälschlich mobile Solarenergie nahelegt. Keine Doppelzählung der Rückladung.

### Vorgemerkte Kachelnamen für die beiden Energierichtungen

- Roller → Wohnwagen · Leistung (W)
- Roller → Wohnwagen · Energie (Wh)
- Wohnwagen → Roller · Energie (Wh)
- Roller · Energiebilanz (Wh)

Die ersten beiden Bezeichnungen passen nur zu Werten, die eindeutig vom Roller stammen. Bei weiteren externen Quellen die allgemeine Summe separat erkennbar lassen. Schätzungen und zeitliche Abdeckung verständlich ausweisen. Die vier Vorschläge sind gesammelt. Der Updateumfang ist noch offen.

## 22.12.2026 · Akutfix 3.7.1 · Speicherfehler beim Auswerten der Solarhistorie

Drei Prozessabbrüche auf einem Anzeigehandy sind als OutOfMemoryError bei 256 MiB Java-Heap belegt. Die Aufrufkette führt von SolarPlanning.request über HistoryDb.planningObservations und EnergyIntegral.powerIntervals zu SampleTimeline.intervals. Der Prozessabbruch beendet auch das geöffnete Fahr-Cockpit. Die Moduswahl „Fahrbetrieb · auch unterwegs“ ist korrekt. Der spätere Befund ersetzt den anfänglichen Verdacht auf einen Fehler im Modusdialog.

[Korrektur für 3.7.1](changes-3.7.1.md) · Messreihen und Intervalllisten je lokalem Kalendertag verarbeiten. Zeitliche Randwerte für die Leistungsberechnung erhalten. Kein Kürzen der Historie, kein Zurücksetzen der Lernstände. Die bisherige Transaktion übernimmt die Ergebnisse erst nach vollständiger Berechnung.

Synthetische Prüfung mit SQLite, sieben Tagen und 256 MiB Java-Heap · Die bisherige Fassung scheitert beim Aufbau der Batterie-Messreihen. Die korrigierte Fassung berechnet 21 Zeitabschnitte einschließlich Zeitumstellung und Messlücke. Ein Test auf dem betroffenen Handy mit seinem eigenen Archiv steht noch aus. Private Protokolle bleiben außerhalb des Projekts.

Prüfstand 5e80e0e · Alle 245 Prüfungen des lokalen Archiv- und Speichertests bestanden, darunter 77 zur Solarplanung. Ein zusätzlicher Vergleich mit dem veröffentlichten Rechenweg ergab 38 identische Auswertungsabschnitte bei gemischten Live- und Archivwerten, verschobenen Startzeiten und beiden Zeitumstellungen. Der Langzeittest mit begrenztem Speicher verwendet synthetische Messwerte. Die JVM-Prüfung umfasst keinen Android-Gerätebetrieb. Den veröffentlichten Stand belegt das zugehörige GitHub-Release.

Der freigegebene Akutfix beschränkt sich auf den Speicherfehler. Für die graue Rollerbilanz und den Wirkungsgrad fehlen weiter vergleichbare Messungen. Die optionale Fernbedienung mit dunklem Zentraldisplay bleibt wegen der noch offenen Sperrgeste zurückgestellt. Alle unten genannten Praxistests bleiben offen.

## 22.12.2026 · Sammelupdate 3.7.0

[Änderungen und Prüfschritte](changes-3.7.0.md). Zwischenstände e834e00, 8265789 und ca32917. Der Release belegt die Veröffentlichung. Die folgenden Einzelmeldungen bleiben als Verlauf erhalten.

- Im Quellstand bearbeitet sind die Wiederanmeldung, Abbruchdiagnose, Status- und Zeitangaben, Alarm- und Stoppgrenzen, Schaltaufträge über das bevorzugte Fahrhandy, die Bedienung an der Zentrale, die Trennung von Step-Up und Lastausgang sowie die Anzeige kleiner Teilabdeckungen.
- Tims spätere Rückmeldung bestätigt die Gerätesuche mit ausgeschaltetem Display nach Bluetooth-Freigabe. Kein neuer Scanfilter. Ein Neustart nach Updates ist eine Diagnoseoption. Die Fernbedienung mit weiterhin dunklem Zentraldisplay bleibt wegen der gewünschten Sperrgeste optional.
- Noch zu prüfen sind der reale Ladebetrieb bei Funklücken, mehrere 608PD, der Weg vom gesperrten Fahrhandy und die Bilanz über den ganzen Tag. Die genaue Ursache der grauen Rollerbilanz ist offen. Der Wirkungsgrad der Kette folgt nach Messung. Keine rechnerische Anpassung der Rollerprozente ohne erneuten Befund. Offene Praxisprüfungen zu 3.4 bis 3.6 und die Prüfung der Solar-Testgewichte an geeigneten Tagen bleiben erhalten.

## 22.12.2026 · Offen nach 3.6.0 · Aktuellen Ladestand und Grenzen klar benennen

Tim sieht in der Spalte „Akku · aktuell“ unter „Wohnwagenziel“ den aktuellen Ladezustand. Das wirkt wie eine Zielvorgabe. In beiden Laderichtungen im E-Scooter-Dashboard und bei den Ladegeräten die Zeilen nach dem jeweiligen Akku benennen. Vorschlag für die Spalten „Akku“, „Aktuell“, „Alarm“ und „Stopp“, mit „Roller“ und „Wohnwagen“ als Zeilen. Auf schmalen Displays kann der aktuelle Prozentwert direkt unter dem Gerätenamen stehen. Die niedrige Grenze der Quelle und die hohe Grenze des Ziels eindeutig unterscheiden. Manuelle Stopps, gespeicherte Werte, Zuordnung und Schaltlogik erhalten. Beide Richtungen mit unterschiedlichen Ist-, Alarm- und Stoppwerten prüfen.

## 22.12.2026 · Offen nach 3.6.0 · 608PD bei kurzen Unterbrechungen zuverlässig bedienen

Praxistest · Die erneute Suche fand den Lader mit eingeschaltetem G5-Display. Auch das Häkchen für Bluetooth war inzwischen gesetzt. Eine Ursache des ersten Fehlschlags ist damit nicht isoliert. Die Einrichtung gelang. Um 15:34 meldete die Anzeige gültige 608PD-Werte im Ruhemodus. Tim stellte die Ladung ein und tippte auf Start. Anschließend zeigte die Anzeige um 15:41 Bluetooth-Status 133 und fehlende Laderdaten. Direkt am Lader stellte Tim anschließend Ruhemodus fest, einen Ladestart beobachtete er nicht. Ob der Startauftrag den Lader erreicht hat und was den Verbindungsabbruch ausgelöst hat, ist ungeklärt. Die grüne Zeile zum Wohnwagenakku zeigt die Nettostromrichtung am Shunt.

Fortsetzung · Die Anzeige wechselte zwischen grauen und farbigen Werten. Beim Versuch um 15:45 meldete sie „Lader oder Datenstand geändert. Bitte neu auswählen.“ In 3.6.0 beendet sendPd diesen Versuch bereits auf dem Anzeigehandy vor der Übergabe an die Zentrale. Die konkrete Bedingung ist aus dem Sammelhinweis nicht ersichtlich. Tim bestätigte beim dritten Anlauf zügig. Um 15:47 zeigten der gemeldete Ladebetrieb und der gemessene Strom passend zum Auftrag, dass der Start gelang. Ob kurze Funkunterbrechungen, verzögerte Datenübertragung oder andere Zustandswechsel die vorigen Probleme verursacht haben, bleibt offen.

Hohe Priorität · Um 15:48 nach bestätigtem Ladebeginn waren die Laderwerte weg. Die Anzeige meldete eine Trennung mit Status 22 (0x16, lokale Seite) bei gleichzeitig angezeigter SmartShunt-Synchronisation. Tim meldete zunächst, dass der PD weiterlud, und kurz darauf, dass er nicht mehr lädt. Der spätere Screenshot zeigt für 15:48:32 den Grund „608PD-Status fehlt“ und die Bestätigung „608PD im Ruhemodus · 0 A“. Ein gesendeter Stopp ist daraus allein nicht nachweisbar. Die aktuelle Anzeige um 15:50 meldet wieder Ladebetrieb. Tim hat anschließend den erneuten Start und die Änderung des Ladestroms beschrieben. Die letzte Überwachungsmeldung optisch vom aktuellen Betriebszustand trennen und als vergangenes Ereignis kennzeichnen. Auslöser der Trennung, Dauer und Zustellung des Alarms bleiben offen. Die gleichzeitig laufende Synchronisation belegt keine Ursache. ChargeWatch in 3.6.0 merkt bei überfälligem PD-Status während der Überwachung die Stoppanforderung vor. Erst mit erneutem aktuellen Ladezustand kann das G5 den Stopp senden. Beim Ausfall müssen der fehlende Stoppnachweis und die Aufforderung zur Prüfung am Lader sofort deutlich im Ladebereich sichtbar sein. Trennungsursache, Zustandswechsel und erneuten Stoppversuch am G5 zeitlich nachvollziehbar protokollieren. Mit und ohne Archivabruf prüfen. Keine Verlängerung der Schutzfristen als Ersatz für die Verbindungsdiagnose.

Praxistest Stromänderung · Um 15:51 bestätigt der gemessene Ladestrom die Umstellung von 0,5 A auf 2 A. Zugleich erscheint Bluetooth-Status 40. Um 15:52 sind die Messwerte durch Striche ersetzt, um 15:53 steht dort Status 22. Tim meldet anschließend das Ladeende. Der konkrete Auslöser des zweiten Stopps ist noch ungeklärt.

Praxistest nach gemeinsamem Neustart · Tim hat G5, S10 und S20 neu gestartet. Danach wirkte der Betrieb stabiler. Die Anzeige dokumentiert um 16:04 den Start mit 0,5 A und um 16:06 sowie 16:09 Stromänderungen auf 4 A und 10 A mit passenden Rückmeldungen. Das belegt die getesteten Einstellungen an diesem 608PD, keine Dauerlastprüfung und keine Aussage über alle Zwischenstufen. Die pauschale Meldung „Über 4 A … nur simuliert“ beim nächsten Update an den Prüfstand anpassen. Eine feste Lüfterschwelle wurde nicht nachgewiesen. Die Anzeige zum alten Stopp wegen fehlender plausibler Akkudaten blieb trotz laufender neuer Ladung sichtbar.

Abgleich Anzeige · Externe Ladeleistung war getrennt von mobiler Solarleistung sichtbar. Verlauf und rückwirkende Zuordnung gesondert prüfen. Zeitversetzte Kachel- und Detailwerte für Kapazität und Laufzeit, „0 % erfasst“ trotz externer Teilmenge sowie graue Ladebilanz Roller bei aktuellen Leistungswerten prüfen. Für Messabdeckung unter einem Prozent zwischen positiver Teilabdeckung und fehlenden Daten unterscheiden.

Neustart als Diagnosehinweis · Die Beobachtung nach Updates und neuen Bluetooth-Geräten als Vergleich für Wiederanmeldung, Datensynchronisation und Verbindungszustände aufnehmen. Getrennt nach Gerät testen. Kein automatischer Neustart und keine generelle Neustartpflicht. Ziel ist eine stabile Wiederherstellung im laufenden Betrieb.

Befund 3.6.0 · ChargeWatch wertet einen mindestens zehn Sekunden alten PD-Messwert als fehlend. Bei überwachter Ladung merkt es dann einen Stopp vor. ChargerBle.close plant den regulären Wiederverbindungsversuch erst nach 15 Sekunden. Dadurch kann schon eine einzelne Trennung den Stopp auslösen, bevor der erste Wiederverbindungsversuch beginnt. Frühen, begrenzten Wiederverbindungsversuch und erneuten Statusabruf bei laufender Ladung prüfen. Echte Bluetooth-Trennung, reine Verzögerung am Anzeigehandy und längeren Überwachungsausfall getrennt behandeln und testen. Keine Lockerung der Schutzgrenzen oder Wiederaufnahme einer gestoppten Ladung.

Anzeige · In den Kacheln und im Gerätedetail die letzten bestätigten Werte je 608PD bei Empfangslücken lesbar erhalten, einschließlich Spannung, Strom, Leistung, Kapazität, Laufzeit und letztem Betriebszustand. Beim Abbruch direkt „Letzter Stand“ mit Messzeit und Verbindungsstatus anzeigen. Kurze Aktualisierungsverzögerungen ohne ständiges Flackern darstellen. Striche nur für tatsächlich unbekannte Werte. Letzte Messungen weder als aktuelle Ladebestätigung noch für eine Schaltfreigabe, Energieintegration oder laufende Hochrechnung verwenden. Wechsel zwischen mehreren Ladern prüfen.

Wunsch · Zeit zum Einstellen lassen. Bei einer kurzen Datenlücke die Eingaben für denselben Lader erhalten, aktuelle Werte anfordern und deutlich zwischen Warten, geänderter Verbindung und Gerätewechsel unterscheiden. Nur mit frischen, plausiblen Werten und gültigen Grenzen einen ausdrücklich bestätigten Start zulassen. Einen veralteten Auftrag niemals nachträglich ausführen. Beim Gerätewechsel keine Eingaben übertragen.

Prüfen · Langsames Bestätigen bei laufenden Messwerten, kurze Lücke, geänderte Sitzung, parallele Synchronisation, Zeitversatz zwischen Anzeige und G5, doppelte Eingaben sowie Abbruch im Ladebetrieb. Zeitpunkt der letzten gültigen Antwort, Übermittlung des Startbefehls, Verbindungsabbruch, Wiederanmeldung und tatsächlich bestätigten Betriebszustand abgleichen. Messausfall und Stoppanforderung vor und nach der ersten Ladebestätigung getrennt testen. Keinen automatischen Neustart der Ladung auslösen. Bei fehlenden Laderdaten den unbestätigten Zustand deutlich anzeigen.

## 22.12.2026 · Offen nach 3.6.0 · 608PD bei ausgeschaltetem Zentraldisplay suchen

Die am S10 ausgelöste Suche der Zentrale meldete trotz eingeschaltetem 608PD keinen Treffer. Tim möchte jeden weiteren Lader per Suche auswählen können, ohne seine Bluetooth-Adresse einzutippen. Der Displayzustand beim ersten Versuch und die Ursache sind noch offen.

Im gestrigen Mitschnitt des S10 liegen sowohl BLE-Werbepakete mit passender Herstellerkennung und Modellbytes als auch Scanantworten mit 608PD im Namen vor. Beide Varianten passen zur nachträglichen Prüfung in ChargerDiscovery. Der tatsächliche Empfang auf dem G5 ist damit offen. 3.6.0 startet den 15-Sekunden-Scan mit leerer Filterliste. Android kann ungefilterte Scans bei ausgeschaltetem Bildschirm anhalten. Siehe [BluetoothLeScanner](https://developer.android.com/reference/android/bluetooth/le/BluetoothLeScanner).

Für das Update geeignete Android-Scanfilter und die Erkennung über Herstellerdaten und Namen prüfen. Ausbleibenden Empfang von nicht passenden Ergebnissen unterscheiden, ohne fremde Geräte offenzulegen. Vergleich am G5 mit Display an und aus, Suche über die Anzeige, weitere Geräte ohne bekannte Adresse, getrennte Profile und bestehende Verbindungen prüfen. Erkennung, Kopplung und erste gültige Messwerte getrennt bestätigen.

## 22.12.2026 · Offen nach 3.6.0 · Rollerladung an allen Geräten im Anlagenverbund bedienen

Tim sperrt das Roller-BMS nach dem Parken bewusst. Zum Rückladen vom Roller in den Wohnwagen soll der gesamte Ablauf direkt im Ladebereich jeder berechtigten Anzeige (S10, S20) und an der Zentrale (G5) möglich sein. Dazu gehören die Freigabe des BMS-Lastausgangs, Start, Stromeinstellung, Überwachung und Stopp des 608PD sowie das erneute Sperren des BMS. Kein Wechsel ins Fahr-Cockpit, kein Fahrtstart und kein Griff zu einem zweiten Handy erforderlich.

Der Bedienort ändert die Bluetooth-Zuständigkeit nicht. Das G5 steuert den 608PD. Das S20 bleibt bevorzugtes Fahrhandy und führt BMS-Aufträge auch bei ausgeschaltetem Display aus. Bei Bedienung an einer anderen Anzeige vermittelt das G5 den Auftrag an das S20. Bei Bedienung direkt am G5 entfällt der erste Übertragungsweg. Bei Bedienung am S20 die eigene BMS-Verbindung nutzen. Den bisherigen Ausfallbetrieb erhalten. Ein Schaltwunsch allein löst keine Übergabe aus.

Stand 3.6.0 · Die Anzeige sieht den gemeldeten Zustand. RollerHandover verwaltet die Zuständigkeit. Der Weg für einen bestätigten BMS-Schaltauftrag aus dem Ladebereich über das G5 zum S20 fehlt. Die Bildschirmfernsteuerung des G5 reicht dafür nicht aus.

Für die Umsetzung prüfen · Berechtigung und Zielgerät prüfen, widersprüchliche Aufträge mehrerer Geräte verhindern. Vor Ort aktuellen Zustand, Stillstand, Schutzmeldungen und bestehende Schaltbedingungen prüfen. Keine Freigabe bei unklarer Lage. Die Entladefreigabe gilt für den Roller insgesamt und ist getrennt vom Start des Laders zu bestätigen. Bei laufender Rückladung zuerst den Ladestopp prüfen, vor dem Sperren geringe Last bestätigen. Auftragsannahme, BMS-Bestätigung und frisch zurückgelesenen Zustand unterscheiden und den aktuellen Status auf allen Geräten anzeigen. Bei Verbindungsverlust keine verspätete Ausführung oder automatische Wiederholung.

Praxistest · Geparkter, manuell gesperrter Roller, S20 als Hotspot mit BMS-Verbindung. Den Ablauf jeweils am S10, am G5 und am S20 prüfen. Bei Bedienung vom S10 oder G5 bleibt das S20-Display aus. Abbruch, ausbleibende Bestätigung, Schutzmeldung und konkurrierende Aufträge mitprüfen.

## 22.12.2026 · Praxistest 3.6.0 · Fernsteuerung über den S20-Hotspot

Tim hat die Bildübertragung vom G5 zum S20 über dessen Hotspot bestätigt. Nach dem Ausschalten des G5-Displays blieb das Fernbild zunächst schwarz. Das S20 zeigte anschließend „Verbindung beendet“. Beim erneuten Verbinden ohne neuen QR-Code ging das Display des G5 wieder an und der Android-Startbildschirm erschien auf dem S20. Die Ursache des Sitzungsendes ist offen. Der Doppeltipp im Fernbild löst die am G5 eingerichtete crDroid-Geste aus. Das G5 sperrt sich und schaltet sein Display aus. Das S20 bleibt an, nur das übertragene Bild wird schwarz. Tim kann die Sitzung dann über „Schließen“ beenden. Dieses Verhalten ist gewünscht.

Optional · niedrige Priorität · Tim ist mit der Fernsteuerung im Alltag zufrieden. Bei Gelegenheit prüfen, ob das G5-Display während der Sitzung aus bleiben kann, während das S20 das Livebild weiterhin anzeigt und Eingaben überträgt. Die bisherige Bedienung einschließlich der crDroid-Sperrgeste soll erhalten bleiben.

## 22.12.2026 · Praxisbeobachtung · Ladezustand Joyor T6e Pro

Beim erneuten Vergleich stimmten Rollerdisplay und BMS-Prozentwert in AutarPie bis einschließlich 9 % überein. Anschließend wurde der Roller geladen. Die frühere Abweichung von 13 % am Roller gegenüber 0 % in AutarPie trat im beobachteten Bereich nicht erneut auf. Ein festgehaltener Anzeigewert am Roller ist möglich. Der Bereich unter 9 % und die Ursache der früheren Abweichung bleiben ungeklärt. Aus diesem Vergleich ergibt sich kein Anlass, die BMS-Anzeige rechnerisch anzupassen.

## 22.12.2026 · Offen nach 3.6.0 · Direkten Step-Up als eigenen Ladeweg erhalten

Tim lädt den Roller direkt aus dem Wohnwagen über den Step-Up. Trotz aktiver automatischer Sondernutzung und 268 W am BMS war keine Sondernutzung aktiv. Im Profil standen Lastausgang, 126 W und 0,9. Nach Auswahl von „Anderer Ladeweg“ und „Profil speichern“ lief die Zuordnung wieder. Der genaue Auslöser des Profilwechsels ist offen.

Im Quellstand 86bfb9f überschreibt EnergyStore.configure beim vollständigen Speichern der Lastausgangskonfiguration mit Zuordnung E-Scooter auch Ladeweg, Leistung, Wirkungsgrad, Grundbedarf und Ziel im Rollerprofil. Der Vorschlag von 140 W mal 0,9 ergibt genau 126 W. Das ist ein Indiz. Ein Update als Auslöser ist nicht belegt. Bei „Lastausgang“ erwartet RollerStore zudem frische Ausgangsmesswerte. Erneutes Speichern des Profils setzt auch eine manuelle Automatikpause zurück.

Für das nächste Sammelupdate den direkten Step-Up ausdrücklich auswählbar machen und eine unbeabsichtigte Änderung des gewählten Ladewegs samt Profilwerten verhindern. Herkunft des Wirkungsgrads sichtbar machen. Mit automatischer Zuordnung, wechselnder BMS-Leistung, Auswärtsladung, Speichern der Ausgangseinstellungen, Synchronisation und Neustart prüfen. Die Zuordnung zu Wohnwagen oder fremder Quelle ist getrennt von der gemessenen Ladeenergie zu prüfen.

## 22.12.2026 · 3.6.0 · Zentrale und lokale Fernsteuerung

[Umsetzung und Bedienweg](changes-3.6.0.md). Die nachfolgenden Entwicklungswünsche vom 22.12. sind im Quellstand 3.6.0 enthalten. Veröffentlichung und Prüflauf sind anhand des Releases zu prüfen. Die historischen Einträge bleiben zur Nachvollziehbarkeit erhalten.

Noch am Gerät zu prüfen

- Erst die Zentrale, dann die Anzeigen aktualisieren. Fernsteuerung am G5 für das S20 getrennt freigeben. Hotspot, Bild bei ausgeschaltetem Display, Tippen, Wischen, Texteingabe und Sperrbildschirm prüfen. S10 ohne Freigabe, Entzug, Sitzungsende und Wiederanmeldung testen.
- Nach Neustart oder Eigenupdate Versionsanzeige, Erreichbarkeit, laufende bzw. bewusst pausierte Aufzeichnung und neue Zeitstempel je Gerät kontrollieren. Android kann bei Installation eine lokale Bestätigung verlangen.
- Die Praxisprüfungen für 3.4 und 3.5 zu 608PD, BMS und Solartrennung bleiben offen. Unbelegte Fremdladezeiten und mehrtägige Lücken bleiben bis zu belastbaren Messgrundlagen zurückgestellt.

## 22.12.2026 · Rückmeldung zu 3.5.0 und offene Wünsche

Praxistest bestätigt · Der vom S20 ausgelöste Neustart des G5 verlief laut Tim sauber. Ob die Aufzeichnung und der Liveempfang danach selbstständig wieder anliefen, ist noch offen.

- „Zentrale neu starten“ direkt auf der ersten Einstellungsseite des Anzeigehandys anbieten. Vorhandene Bestätigung, Freigabe am G5 und Schutzbedingungen beibehalten. Den Grund einer Sperre direkt dort erläutern.
- Bildschirmfernsteuerung des G5 direkt in AutarPie · Tim hat den Umfang bestätigt. Auf dem gekoppelten Anzeigehandy den gesamten Android-Bildschirm der Zentrale live sehen und per Berührung bedienen, einschließlich Android-Einstellungen, Automate und anderer Apps. Für das nächste Update vorgemerkt. Technisch zu prüfen sind die Bedienung bei ausgeschaltetem oder gesperrtem Display, geschützte Ansichten und eine gesonderte, widerrufbare Freigabe am G5.
- Anwendungsfall für die Fernsteuerung · Vom S20 aus App-Updates am G5 bedienen, einschließlich AutarPie selbst. Lokale Verbindung für ausdrücklich freigegebene Geräte vorsehen. Als technische Grundlage scrcpy prüfen. Beim Eigenupdate mit Sitzungsabbruch rechnen. Nach der Installation den neuen Versionsstand, Erreichbarkeit, tatsächlichen Aufzeichnungsstatus und frische Messwerte getrennt prüfen. Eine gewollte Pause erhalten. Prüfen, ob Android einzelne Installationsdialoge nur direkt am G5 zulässt. Ein Verbindungsabbruch bestätigt kein Update.

- Unter „Zentrale & Verbindungen“ wirkt „Aufzeichnung, Archiv & Autostart“ wie eine Überschrift. Als Schaltfläche erkennbar gestalten, etwa mit kontrastierendem Blau und Pfeil. In beiden Designs prüfen. Den vollständigen Pfad zum Neustart in der Anleitung nennen.
- Bei erreichbarer Zentrale und erteilter Freigabe war „Zentrale neu starten“ gesperrt. Die Sammelmeldung verrät die Ursache nicht. Den konkreten Sperrgrund mit betroffenem Gerät und Datenalter anzeigen. Bei einem aktivierten 608PD ohne frische Ruhemeldung greift die Sperre auch bei ausgeschaltetem Lader. Im gemeldeten Fall war die direkte Step-Up-Alarmüberwachung aktiv. Nach ihrem Ende wurde der Neustart freigegeben. Es war kein 608PD eingerichtet. Aktive Überwachung, Ladeplan, laufenden Abruf und fehlende Laderdaten getrennt prüfen. Schutzbedingungen beibehalten.

## 22.12.2026 · Sammelupdate 3.5.0

Die nachstehenden Punkte vom 21.12. sind im gemeinsamen [Änderungsstand](changes-3.5.0.md) bearbeitet. Maßgeblich für die Freigabe ist der GitHub-Release. Der 50-Wh-Fall ist als Regressionstest enthalten. Die Schätzung wird durch einen unbekannten Überschuss nicht angehoben. Die Gesamtbilanz bleibt unverändert. Rückschau und Messjournal weisen Teilwerte getrennt aus. Dashboard-Reihenfolge und Sperre der BMS-Auswahl sind umgesetzt.

Offene Praxisprüfung nach Installation auf Zentrale und Anzeigen

- 608PD am G5 einrichten. Tägliche Messabschnitte, tatsächliche Laderückmeldung und paralleles Mobilsolar vergleichen.
- S20 im Stand mit gesperrtem Display, wechselnder Stromstärke, Verbindungsabbruch und Rückkehr prüfen. Überlappende Schätzungen werden zugunsten von Messungen ganz verworfen. Die Quelle bleibt bis zur Zuordnung offen.
- Lokale Superuser-Freigabe, vollständigen Gerätestart und Wiederaufnahme der Aufzeichnung am G5 prüfen. Bei unbekanntem Status eines aktivierten Laders bleibt die Funktion gesperrt.
- Diagrammabrufe bei laufender Synchronisierung beobachten. Die Häufung grauer Kacheln am Gerät ist ungeklärt.

Zurückgestellt bleiben die manuelle Umbuchung ungemessener Fremdladezeiten am Wohnwagen und eine Aufteilung mehrtägiger Funklücken. Ohne eindeutige Messgrundlage wäre die zeitliche Zuordnung spekulativ. Die historische Sammlung folgt zur Nachvollziehbarkeit.

## 21.12.2026 · Fehler in 3.4.0 · Externe Wohnwagenladung als mobiler Solarertrag

Offen für das nächste Sammelupdate. Beim manuellen 608PD-Test wurde laut Rückmeldung externe Ladung als mobiler Solarertrag angezeigt. Die Trennung war bereits vereinbart. Der heutige Fehlbetrag ist unbekannt. Die Zuordnung zu einem konkreten Lader lässt sich aus dem SmartShunt allein nicht ableiten.

**Befund und reproduzierbarer Test.** ChargerJournal erfasst die externe Ladung getrennt und liefert Zeitfenster für das Verbrauchslernen. SolarPlanning.displayModel übergibt der Mobilberechnung jedoch keine externen Ladewerte. ViewerAnalysis überspringt charger_raw beim normalen Abruf der Energiekurven. MobileSolarAccounting kann so die Differenz zwischen Shunt, Regler und Grundbedarf der mobilen Anlage zuschreiben. Softwaretest mit Quellstand 3.4.0 am 21.12.2026, eine Stunde bei Tag, 100 W mobile Nennleistung, Solarregler in Phase 3, 0 W gemessen und 0 W mobiles Modell, 4 W Grundbedarf aus der Vornacht. Bei 50 Wh externer Ladung und +46 Wh Shuntbilanz erschienen fälschlich 50 Wh Mobilsolar. Ohne Ladung bei −4 Wh Shuntbilanz ergab sich 0 Wh Mobilsolar. Die neun bisherigen MobileSolarAccounting-Tests bestanden. Der neue Fall ist als Regressionstest aufzunehmen.

**Vorgabe für die Korrektur**

- Gemessenen Victron-Ertrag, geschätzten mobilen Solarertrag und externe Wohnwagenladung getrennt darstellen. Auch bei gleichzeitigen Quellen keinen externen Anteil als Solar verbuchen. Die SmartShunt-Nettobilanz unverändert übernehmen, nichts doppelt zählen.
- Externe Ladung anhand zeitgleicher Messungen auf der Akkuseite und des Energiepfads zuordnen, auch bei manuell gestartetem 608PD. Roller, Powerbank und weitere externe Ladegeräte berücksichtigen. Fehlt ein belastbarer Herkunftsnachweis, die ungeklärte Zufuhr offen ausweisen. Keine Zuschreibung eines ungeklärten Überschusses an Mobilsolar, keine erfundenen Nullwerte. Eine nachträgliche Markierung externer Ladezeiten für ungemessene Quellen prüfen.
- Verlauf, Tageswerte, Solarvergleich, Geräteverbrauch und Lernen abgleichen. Messlücken und gleichzeitige Verbraucher beachten. Nachgelieferte Messungen sollen gezielt betroffene Zeiträume korrigieren. Anzeige und Einzelbetrieb mit und ohne Ladejournal prüfen, einschließlich unterbrochener Übertragung und paralleler mobiler PV.

### Beide Laderichtungen getrennt auswerten · Präzisierung vom 21.12.2026

- **Roller → Wohnwagen.** Bei bestätigtem Ladeweg die am Ausgang des 608PD gemessene Leistung über die Zeit zu gelieferten Wh integrieren. Sie zählt einmal als externe Zufuhr. Die vom Roller-BMS gemeldete Entnahme separat ausweisen. Bei zeitgleicher Messabdeckung und ohne weitere Rollerlasten lässt sich der Wirkungsgrad bis zum PD-Ausgang als abgegebene Wh geteilt durch entnommene Wh bestimmen. Die Differenz bei unbekannten Nebenverbrauchern offenlassen. Shunt-Nettofluss, PD-Eingang und PD-Ausgang getrennt halten. Bei fehlendem BMS bleiben gültige PD-Abschnitte auswertbar, bei fehlendem PD ist die Abgabe unbekannt.
- **Wohnwagen → Roller über direkten Step-Up.** Geladene Wh aus den BMS-Messwerten für Spannung und Strom berechnen. Energiebedarf am Wohnwagen als Schätzung ausweisen. Für zugeordnete Abschnitte die geladenen Wh durch den Wirkungsgrad dieses Ladewegs teilen. Separat erfasste Leerlaufleistung mal aktive Stunden nur hinzurechnen, wenn der verwendete Wirkungsgrad sie noch nicht enthält. Den bereits im SmartShunt enthaltenen Verbrauch einmal als Sonderverbrauch zuordnen. Eine externe Rollerladung ohne Wohnwagenbezug bleibt außen vor.
- Wirkungsgrade je Richtung getrennt halten. Messabdeckung und Schätzungen kennzeichnen. Bestehende Berechnung in RollerEnergy und RollerLedger für die Hinladung berücksichtigen. 14 bestehende RollerEnergy-Tests unter 3.4.0 bestanden. Zusätzliche Prüffälle für gleichzeitige Lasten, Teilmessungen, falsche Quellenzuordnung und getrennte Wirkungsgrade vorsehen.

### Frei wählbare Kacheln für externe Ladung · 21.12.2026

Als Ergänzung zur Quellentrennung im gemeinsamen Kacheleditor vormerken. Arbeitstitel aus Sicht des Wohnwagens:

- **Externe Ladeleistung (W)** zeigt die aktuelle Leistung aus zugeordneten externen Ladewegen in den Wohnwagen, etwa vom Roller über den 608PD. Die vorhandene gerätespezifische Kachel „608PD · Akkuleistung“ bleibt erhalten.
- **Extern geladen (Wh)** summiert die über diese Wege zugeführte Energie im gewählten Zeitraum, zum Beispiel heute. Quelle und Messabdeckung kenntlich machen. Festes und mobiles Solar sowie ungeklärte Zuflüsse bleiben getrennt.
- **Ladebilanz Roller (Wh)** als zusätzliche Option für beide Richtungen. Aus dem Roller an den Wohnwagen gelieferte Energie abzüglich der aus dem Wohnwagen für die Rollerladung entnommenen Energie im selben Zeitraum. Positiv bedeutet einen Gewinn für den Wohnwagen. Bei geschätzter Entnahme auch die Bilanz als Schätzung kennzeichnen. Keine fremden Ladevorgänge einbeziehen.

Auswahl, Position, Größe und Darstellung wie bei den bisherigen Kacheln individuell speichern. Keine automatische Änderung bestehender Dashboards. Fehlende Messwerte offenlassen und Teilsummen kennzeichnen. Die Kacheln werten bestehende Energieflüsse aus, ohne sie erneut auf die Akkubilanz zu buchen.

### Rückschau und externe Rollerladungen · 21.12.2026

In 3.4.0 trennt die Tages- und Wochenrückschau in weather-history.js den gemessenen festen Solarertrag von der mobilen Schätzung. Eine bereits fehlerhaft zugeordnete externe Ladung kann über mobileWh in die Rückschau gelangen.

- Tagesrückschau und Kalenderwochen sollen Solar fest, Solar mobil, externe Wohnwagenladung, Akkubilanz und Ladebilanz Roller klar auseinanderhalten. Ein Akkuplus von 500 Wh belegt keinen Solarertrag. Ladebeiträge weder beim Solar-Soll-Ist-Vergleich noch beim Lernen als Solar zählen.
- Unterwegs aus anderer Quelle geladene Energie im Rollerjournal und in der Rollerrückschau gesondert ausweisen. Die am BMS beobachtete Aufnahme zählt am Tag der Ladung. Den tatsächlichen Rollerladezustand berücksichtigen. Keine Entnahme beim Wohnwagen ansetzen. Bei unklarer Herkunft die Quelle offenlassen.
- Für die Ladebilanz Roller aus Wohnwagensicht nur den tatsächlichen Austausch mit dem Wohnwagen im gewählten Zeitraum verrechnen, unabhängig davon, wo der Roller aufgeladen wurde. Prüffall über eine Wochengrenze mit 100 Wh Entnahme aus dem Wohnwagen, 500 Wh auswärts in den Roller geladen und 186 Wh später vom Roller an den Wohnwagen geliefert. Saldo über beide Wochen +86 Wh, auswärts geladen separat 500 Wh, Solar aus diesen Vorgängen 0 Wh. Die 186 Wh sind Teil der externen Wohnwagenladung und dürfen nicht erneut addiert werden. Bei gemischter Herkunft keine konkrete Aufteilung der Rücklieferung behaupten.
- Bei nachgelieferten Zuordnungen betroffene Tage, gespeicherte Wochen und abgeleitete Werte gezielt neu berechnen. Originalprognosen und Messwerte bewahren. Fehlende Messabschnitte als Lücken kennzeichnen.

### Fehlende Erfassung auswärtiger Rollerladungen auf dem Fahrhandy · 21.12.2026

Quellprüfung 3.4.0. Das S20 kann mit direkter BMS-Verbindung unterwegs Ladeleistung, Strom und Ladestand anzeigen. BmsMonitorService zählt während aufgezeichneter Fahrten die Entnahme in Wh für Messabstände bis acht Sekunden. RideExchange speichert Fahrtzusammenfassungen und den letzten BMS-Ladestand für die Übergabe an die Zentrale. Für eine auswärtige Ladung fehlt bisher die lokale Erfassung als eigener Wh-Vorgang mit späterem Abgleich. Der letzte Prozentwert kann diesen Verlauf nicht rekonstruieren.

Für die Rückschau auf dem Fahrhandy auch abseits des G5 beobachtete Ladeabschnitte aus BMS-Spannung, positivem Strom und Zeit lokal speichern. Standbetrieb bei gesperrtem Display prüfen. Die am Rollerakku erfasste Energie von der Steckdosenenergie unterscheiden. Unklare Quelle korrigierbar lassen, auch bei fehlendem WLAN. Fahrtentnahme, mögliche Rekuperation, Wohnwagenladung und auswärtige Ladung getrennt führen. Datenlücken kenntlich machen und beim Wiederverbinden doppelte Zeitabschnitte vermeiden. Test mit auswärtiger Ladung, anschließender Fahrt, Rückkehr zur Zentrale und Rücklieferung über den 608PD. Den Rollerbestand nach dem aktuellen BMS-Wert anzeigen, ohne die bereits enthaltenen Bewegungen nochmals aufzuschlagen oder abzuziehen.

### Roller abgestellt · Akkuzuwachs während einer Funklücke schätzen · 21.12.2026

**Hohe Priorität für das nächste Sammelupdate.** Den Ladestrom für jeden Vorgang neu aus stabilen BMS-Messwerten ermitteln. So funktioniert die Erfassung auch mit wechselnden Ladegeräten. 1,7 A ist ein Rechenbeispiel. Bei einem Wechsel während einer Funklücke bleibt der Zeitpunkt unbekannt.

Gemessene Abschnitte im Ladeverlauf durchgezogen darstellen, plausible Schätzungen gestrichelt mit dem Hinweis „Geschätzt“. Bei unzureichenden Daten eine Lücke lassen. Für Wh im beobachteten Ladeverlauf die gemessene Spannung über die Zeit berücksichtigen. Bei Funklücken die Spannungsentwicklung nur bei plausiblen Randwerten schätzen. Den näherungsweisen Nettozuwachs im Akku und die zugeführte Energie auseinanderhalten. Prüffälle mit unterschiedlichen Ladeströmen, sinkendem Strom zum Ladeende und unterbrochener Ladung vorsehen.

Das Fahrhandy erhält Rest- und Vollkapazität in Ah vom BMS. In 3.4.0 speichert RideExchange beim Abstellen nur den letzten Prozentstand mit Zeit und Zuordnung. Für das nächste Update vor einem Kontaktverlust den letzten gültigen Messpunkt dauerhaft sichern und mit dem ersten plausiblen Messpunkt desselben Akkus bei Rückkehr vergleichen.

- Bei beobachtetem Ladestart mehrere frische Strom- und Spannungsmessungen nach dem Anlaufen auswerten. Einen stabilen Ladestrom vor der Funklücke festhalten. Bei Rückkehr prüfen, ob der Ladestrom noch ähnlich hoch, bereits geringer oder die Ladung beendet ist.
- Bei stabilem Verlauf den erwarteten Zuwachs in Ah aus Strom mal Dauer der Funklücke schätzen und mit der tatsächlichen Differenz der BMS-Restkapazität abgleichen. Im Beispiel ergeben 1,7 A über zwei Stunden 3,4 Ah. Beide Größen betreffen denselben Abschnitt und dürfen nicht addiert werden. Bei abweichenden Werten bleiben reduzierter Strom, Unterbrechung oder früheres Ladeende möglich. Keinen genauen Endzeitpunkt ableiten. Ohne stabile Anfangswerte nur die plausiblen Randwerte nutzen. Konstanter Strom bedeutet bei wechselnder Spannung keine konstante Leistung.
- Für eine plausible Ladung im Stand die Differenz der Restkapazitäten in Ah mit der Nennspannung aus dem Rollerprofil multiplizieren. Als geschätzten Nettozuwachs während der Funklücke getrennt von beobachteten Ladeabschnitten ausweisen. Beispiel mit 10 Ah Zuwachs bei 48,1 V ergibt etwa 481 Wh.
- Die Messpunkte begrenzen die Funklücke. Ladebeginn, Ladeende, Leistungskurve, gelieferte Bruttoenergie und Herkunft bleiben ohne weitere Belege unbekannt. Zeiträume ohne Kontakt nicht als gemessene Kurve darstellen. Keine automatische Zuordnung zu Wohnwagen, externer Quelle oder Solar.
- Bei Hinweisen auf Fahrt, Akkuwechsel, BMS-Korrektur oder unplausible Werte die Ladezuordnung offenlassen. Bei mehrtägiger Lücke keine erfundene Tagesverteilung. Bei mehreren Lücken, App-Neustart und später eintreffenden Messwerten Doppelzählung verhindern. Nur nicht abgedeckte Abschnitte schätzen, Schätzungen durch bessere Daten ersetzen und den BMS-Endstand unverändert übernehmen.

## 21.12.2026 · Vorgemerkt · Reihenfolge im Roller-Dashboard

In 3.4.0 fügt AutarPie „Ladegrenzen“ fest vor „Zusatzspeicher“ ein. Beide Bereiche lassen sich im Kacheleditor derzeit nicht umsortieren.

Gewünschte Reihenfolge im E-Scooter-Dashboard, auch beim Update bestehender Ansichten ohne eigene Blockreihenfolge:

1. Eigene, einzeln konfigurierbare Kacheln in ihrer bisherigen Anordnung
2. Zusatzspeicher
3. Ladegrenzen

Übergreifende Bedienvorgabe für alle Dashboards. Auch neue Blöcke sollen individuell sortierbar bleiben. Die drei Bereiche im bestehenden Editor verschiebbar machen und die Auswahl je Gerät und Ausrichtung erhalten. Kachelauswahl, Größen, Farben und Positionen innerhalb des Kachelbereichs unverändert lassen. Prüfen, dass die Reihenfolge nach erneutem Öffnen, Drehen und Aktualisieren der Messwerte erhalten bleibt. Die Ansicht unter „Ladegeräte“ bleibt unverändert.

## 21.12.2026 · Vorgemerkt · G5 vom Anzeigehandy aus neu starten

Gewünscht ist ein vollständiger Neustart des Zentralhandys. Auf dem gekoppelten Anzeigehandy soll „G5 neu starten“ nach ausdrücklicher Bestätigung einen einmaligen Auftrag an die erreichbare Zentrale senden. Der Benutzer soll den Neustart direkt in AutarPie auslösen können. Als ersten Schritt prüfen, welche Berechtigung das G5 für einen vollständigen Geräteneustart bereitstellt. Eine normale App-Installation erhält die Android-Berechtigung REBOOT nicht. Die technische Umsetzung ist offen.

Praxistest am 21.12.2026 um 21:36 Uhr laut Rückmeldung. Nach dem Wechsel von [Device restart](https://llamalab.com/automate/doc/block/device_restart.html) auf [Device reboot](https://llamalab.com/automate/doc/block/device_reboot.html) startete das G5 bei zuvor gesperrtem Display im Akkubetrieb vollständig neu. Automate und AutarPie starteten wieder, AutarPie war im Vordergrund sichtbar und die Kacheln waren wieder farbig. Der tägliche Neustart ist nun für 04:00 Uhr als vollständiger Neustart eingerichtet. Der nächste planmäßige Durchlauf steht noch aus.

Die Schaltfläche in AutarPie soll unabhängig von den bestehenden Automate-Routinen für Neustart und WLAN funktionieren. Den vorhandenen Autostart von AutarPie erhalten. Die für AutarPie selbst erforderliche Berechtigung und das Verhalten bei gesperrtem Bildschirm prüfen. Vor einem bestätigten Neustart ausstehende Messwerte und Journaländerungen speichern. Der frühere Soft-Neustart birgt laut Hersteller ein Risiko für Datenverlust. Ein tatsächlicher Verlust ist nicht belegt.

Bei fehlender Verbindung keinen Auftrag für später speichern. Keine automatische Wiederholung. Eine laufende Ladeüberwachung vor Unterbrechung schützen. Den Auftrag, die erneute Erreichbarkeit und die wieder aktive Aufzeichnung getrennt anzeigen. Prüfen, ob das G5 tatsächlich neu gestartet wurde. Eine bloße WLAN-Rückkehr reicht als Beleg nicht aus.

## 21.12.2026 · Praxisbeobachtung in 3.4.0 · Graue Diagramme trotz Livewerten

Offen. Laut Rückmeldung werden die Diagramme seit dem Update schneller und häufiger grau. Um 21 Uhr zeigen Solarleistung und Solarertrag (jeweils fest und mobil), Geräteverbrauch und Akkubilanz gleichzeitig „Lädt“. Einzelwerte bleiben farbig, Victron meldet „Live“. Die Aufnahme zeigt weder die Dauer noch den Auslöser.

Nachtrag vom selben Abend. Beim Wechsel zwischen Grau und Farbe überwog zunächst Grau. Parallel lief ein Datenabgleich. Nach einem manuell angestoßenen G5-Neustart wurden unerwartet viele Daten synchronisiert. Nach einiger Zeit waren die Kacheln laut erster Rückmeldung wieder überwiegend farbig, einzelne zeitweise grau wie zuvor. Der Zusammenhang mit Update, Neustart, Datenlücken oder Dauer der Synchronisation bleibt offen. Auch nach dem vollständigen Neustart um 21:36 Uhr waren die Kacheln wieder farbig. Beim Vergleich laufenden und abgeschlossenen Datenabgleich sowie Vordergrund und gesperrtes Display getrennt betrachten.

Abgleich mit 3.3.3 ergibt unveränderte Fristen und Abruflogik der Diagramme. 45 Tests für Abrufe und erneute Versuche sowie beide Browserprüfungen für Energieverläufe und graue Kacheln bestanden. Die gemeldete Häufung am Gerät ist ungeklärt. Beim nächsten Abgleich Öffnen der Übersicht und durchgehend sichtbare Übersicht getrennt prüfen. Wartezeit, Abrufdauer, Verbindungswechsel und Grund für die Graudarstellung je Verlauf erfassen. Aktuelle Ergebnisse beim Nachladen farbig halten und überalterte Werte kenntlich lassen.

## 21.12.2026 · Nach 3.4.0 vorgemerkt · Freigaben für das Roller-BMS

Offen für das nächste Sammelupdate. Im Dialog „Bluetooth-Zugriff zum Roller-BMS“ bei einem bevorzugten Fahrhandy alle darunterliegenden Kontrollkästchen einschließlich „Alle Geräte im Anlagenverbund“ ausgrauen und gegen Änderungen sperren. Die bisherigen Häkchen bleiben sichtbar und gespeichert. Bei „Bisherige Verteilung“ gelten wieder die bisherigen Bedienregeln. Die Bluetooth-Übergabe bleibt unverändert.

Prüfen beim Öffnen, beim Wechsel in beide Richtungen und nach Speichern und erneutem Öffnen. Auch Abbrechen muss die gespeicherten Freigaben unverändert lassen.

## 21.12.2026 · 3.4.0 freigegeben für Bau und Veröffentlichung

Tim hat das vollständige Sammelupdate einschließlich 10 A freigegeben und um Vorrang des Fahrhandys ergänzt. Die Zentrale kann ein bevorzugtes Gerät wählen, bei Ausfall übernehmen und wieder abgeben. Die anderen Anzeigen bleiben im Verbund reine Empfänger des Rollerzustands. Umgesetzt auf dem Vorbereitungsbranch bis `f53759e`. Details und Prüfgrenzen in [3.4.0](changes-3.4.0.md). Über die Veröffentlichung entscheidet der tatsächliche Release-Lauf.

Die früheren Vormerkungen unten dokumentieren den Auftragsverlauf. Offen bleiben die reale Übergabe, der Abgleich der niedrigen Prozentwerte, der Alarm unter Android und die physische Ladeprüfung. Die steilere Solargewichtung und Lernkorrektur warten auf Vergleichsdaten. BMS-Schalteingriffe, neue automatische Starts, ScootPit und F-Droid bleiben aus den unten genannten Gründen zurückgestellt.

## 21.12.2026 · Ursprünglicher Umfang zur Freigabe

Vorschlag für das Sammelupdate nach 3.3.3. Stand von main `d91aba0`,
Vorbereitung bis `67815c5`. Bau und Veröffentlichung sind noch offen.

- Vorbereitete 608PD-Steuerung einschließlich Ladejournal und Umbenennung
  übernehmen. Die erste Fassung unterstützt manuell bestätigtes LiFe 4S
  mit 0,5–10,0 A und 3,50 oder 3,55 V je Zelle. Am 21.12. wurde der
  gewünschte höhere Strombereich für Start, Änderung und Platz 5 ergänzt.
  277 Java- und 419 JavaScript-Tests, 131 Bluetooth-Simulationsprüfungen
  und beide Browseransichten bestanden. Die Mitschnitte belegen
  Ladeaufträge bis 4 A. Höhere Werte am Gerät sind noch ungeprüft.
  Das G5 verbindet sich per Bluetooth, die Anzeigen über das lokale Netz.
- Beide Ladewege im E-Scooter-Dashboard bedienen. Beim passenden
  608PD-Rollerprofil dieselben Grenzen und den laufenden Vorgang auch
  unter Ladegeräte zeigen und bearbeiten. Je Richtung eine gemeinsame
  Einstellung, eine Überwachung und ein Journaleintrag pro Vorgang.
  Aktuelle Werte, Alarm und Stopp direkt nebeneinander anzeigen.
- Bei direktem Step-Up Alarm zum Abstecken, beim 608PD zusätzlich
  wählbarer automatischer Stopp. Am zugeordneten Reglerausgang bestehende
  Reserveprüfung auch bei manuell gestarteter Rollerladung berücksichtigen.
  Hintergrundbetrieb, Schwellwerte, Verbindungsabbrüche, ausbleibende
  Bestätigung und Abgleich zwischen beiden Ansichten prüfen.
- BMS-Abweichung bei niedrigem Ladestand untersuchen und die Anzeige beim
  Laden präzisieren. Den gemeinsamen PV-Abrufschalter unter Solaranlage
  einbinden. Den sporadischen Testfehler der Wetterpalette nachprüfen.

Zurückgestellt bleiben ein Eingriff in die BMS-Ladefreigabe ohne
Gerätenachweis, zusätzliche Ladeprofile ohne passende Erprobung
sowie neue automatische Starts bis zur Prüfung der
Abschaltwege. Für die Solar-Lernkorrektur fehlen unabhängige Vergleichstage.
ScootPit bleibt Reserve zum integrierten Fahrdienst, F-Droid ein getrennter
Vertriebsweg. Der reale Test am 608PD mit G5 und Anzeigehandys steht aus.

## 21.12.2026 · Restladung in beiden Richtungen schützen

**Wunsch und nächster Entwicklungsschritt, noch offen.** Stand 3.3.3
und vorbereitete 608PD-Steuerung bis `25101c5`. Für jede Richtung getrennt
einstellen, wie viel Prozent im abgebenden Akku bleiben sollen und bis
wohin der empfangende Akku geladen wird. Für Alarm und automatischen
Stopp gilt jeweils die zuerst erreichte Grenze.

**Bedienwunsch vom 21.12. · Alarm und Abschaltung**
Direkt im E-Scooter-Dashboard beim Zusatzspeicher eine kompakte Karte
„Ladegrenzen“ vorsehen. Oben die Laderichtung wählen, darunter zwei
Zeilen für Reserve und Ladeziel mit aktuellem Akkustand und den Spalten
„Alarm bei“ und „Stopp bei“. Prozentwerte direkt antippen und ändern,
ohne Untermenü. Je Richtung getrennt speichern, aktive Überwachung und
gespeicherte Werte auch auf Anzeigehandys eindeutig zeigen. Bei sinkender
Reserve liegt der Voralarm über der Stoppgrenze, bei steigendem Ladeziel
darunter. Gleichzeitige Auslösung ermöglichen.

Beim direkt angeschlossenen Step-Up zunächst **nur alarmieren**. Zum
manuellen Abstecken einen hörbaren Alarm und eine Benachrichtigung auch
bei gesperrtem Display vorsehen, z. B. „Roller bei 85 % – bitte abstecken“.
Beim 608PD zusätzlich den automatischen Stopp wählbar machen. Nach
bestätigtem Stopp auf Wunsch ans Abstecken erinnern. Stopp nur bei
geprüftem Schaltweg anbieten, sonst den Grund direkt anzeigen.
Quittieren beendet nur den Alarm. Bei Messausfall oder unbestätigtem
Stopp gesondert warnen. Bestehende Schutzfunktionen bleiben wirksam.
Im Test auch bereits überschrittene Schwellen, Änderung im Betrieb,
Alarmquittierung, Schwankungen um die Grenze und fehlende Berechtigung
für Benachrichtigungen berücksichtigen.

- **Wohnwagen → Roller** nutzt die vorhandene Mindestreserve laut
  SmartShunt und das Rollerziel laut BMS. Die Überschussautomatik am
  zugeordneten Lastausgang prüft beides bereits. Bestehende Werte erhalten.
  Bei einer von Hand gestarteten Rollerladung fehlt diese laufende Prüfung.
  Andere Verbraucher am Lastausgang und externe Rollerladungen ausnehmen.
  Beim direkt von Hand angeschlossenen Step-Up kann der Regler die
  Versorgung nicht trennen. Für diesen Aufbau die **Ladefreigabe** des
  Roller-BMS als Stoppmöglichkeit prüfen. AutarPie liest sie bereits aus,
  schaltet bisher aber nur die Fahrfreigabe. Am konkreten BMS prüfen, ob
  sich der Ladestrom an der Buchse separat unterbrechen lässt und die
  Fahrfreigabe unverändert bleibt. Eine Sperre anzeigen, die bewusste
  Wiederfreigabe klären und fremde Sperren nie aufheben. Stopp nur mit
  frischer Rückmeldung und beendetem Ladestrom bestätigen. Der Step-Up
  selbst bleibt versorgt. Bei direktem Anschluss kann der Strom schon
  vor dem Start der Überwachung fließen.
- **Roller → Wohnwagen** braucht eine eigene Rollerreserve laut BMS und
  ein eigenes Ladeziel laut SmartShunt. Das bisherige Tagesziel der
  Solarprognose hat eine andere Aufgabe. Den Stopp am 608PD auslösen und
  anhand des Gerätestatus und Ladestroms prüfen. Die Fahrfreigabe ist
  kein belegter Trennschalter für die Rückspeisung über die Rollerbuchse.
  30 % Rollerreserve und 80 % Wohnwagenziel sind Beispiele, keine Vorgaben.

**Vorgeschlagene Reihenfolge.** Zuerst manuell starten und überwachen.
Bei bereits erreichter Stoppgrenze einen durch die App gesteuerten
Start verhindern. Bei direktem Anschluss sofort warnen. Gegenläufige
Ladevorgänge gegenseitig sperren. Auf dem G5 oder im Einzelbetrieb auch bei
geschlossener Anzeige die Grenzen überwachen. Frische Daten eines stabilen
BMS-Lesers wie dem S20 übernehmen. G5 bevorzugt für den 608PD vorsehen.
Bei fehlenden oder veralteten Messwerten, unplausiblen BMS-Angaben sowie
verletzten Temperatur- oder Spannungsgrenzen keinen Start freigeben und
für laufende überwachte Vorgänge Stopp anfordern. Die Abweichung im unteren
Roller-Ladebereich und die geeigneten Grenzwerte vor Freigabe prüfen.

Auftrag, bestätigtes Ende und unbestätigten Stopp bei Funkverlust
unterscheiden. Grund und Zeitpunkt im Journal anzeigen. Nach Reserve- oder
Zielstopp kein selbsttätiger Neustart durch schwankende Prozentwerte.
Automatische Starts erst separat über gültige, befristete Anzeigepläne
freigeben. Die vorhandene Überschussautomatik weiterhin berücksichtigen.

**Prüffälle** umfassen beide Richtungen, Grenzwerte exakt erreicht und
überschritten, manuellen Start, gesperrtes Display, Wechsel des BMS-Lesers,
Funkabriss zum Lader bzw. Regler, veraltete Shuntdaten und Neustart.
Keine Mehrfachzählung im Journal oder in der Energiebilanz.

## 21.12.2026 · 608PD auslesen und manuell steuern

**Als Quellcode vorbereitet und lokal geprüft** auf
[vorbereiten/608pd-steuerung-20261221](https://github.com/Tim-Gurke/AutarPie/tree/vorbereiten/608pd-steuerung-20261221),
Prüfstand `c0e857d`. [Bedienung, Protokoll und Prüfgrenzen](608pd-steuerung.md).

- „Modellbau“ heißt in der Navigation und den Einstellungen „Ladegeräte“.
  Bestehende Layouts und Kopplungen behalten ihre Kennungen.
- 608PD über die Zentrale oder im Einzelbetrieb auslesen und bedienen.
  LiFe 4S manuell starten, Strom beim Laden übernehmen und stoppen.
  Sollwert, tatsächliche Messwerte und Bestätigungen getrennt anzeigen.
- Fünf Gerätevoreinstellungen lesen, Platz 5 im Ruhemodus speichern und
  zurücklesen, Ton ändern. Zwei optionale Eingangskacheln und erweiterte
  Journalprüfung für Stromwechsel.
- Noch offen sind die reale AutarPie-Prüfung am Lader und die spätere
  automatische Steuerung mit BMS-Grenzen. Kein APK-Bau und keine
  Veröffentlichung für diesen neuen Umfang freigegeben. Die folgenden
  Vormerkungen bleiben für die gemeinsame Umfangsentscheidung bestehen.

## 21.12.2026 · Roller im unteren Ladebereich prüfen

**Praxisbericht zu 3.3.3, Ursache offen.** Die Prozentanzeige weicht im
unteren Ladebereich ab. Nach Anschluss des Ladegeräts wurde eine Null
beobachtet. Ladezustand (%) und Leistung (W) getrennt prüfen.

Die beiden BMS-Decoder übernehmen den gemeldeten Ladezustand direkt.
Das Leistungsinstrument im Fahr-Cockpit zeigt nur die Entladeleistung
und damit während einer Ladung 0 W. Die BMS-Batterieleistung im
E-Scooter-Bereich enthält auch die Ladeleistung.

Zum Vergleich zeitgleich BMS-Prozent, Rest- und Vollkapazität, Strom,
Datenalter und Quelle bei Stillstand und beim Laden erfassen. Mit der
Rolleranzeige und, wenn verfügbar, der BMS-Referenzanzeige abgleichen.
Echte 0 %, fehlende Messungen und alte Werte getrennt behandeln.
Keine pauschale Korrektur des BMS-Prozentwerts. Die Bedeutung der
Watt-Anzeige beim Laden verständlicher kennzeichnen.

## 20.12.2026 · PV-Eingangsspannung unter Solaranlage

**Praxisbefund zu 3.3.3 geklärt.** Nach Aktivieren von „PV-Spannung und
Lastausgang aktiv auslesen“ erschien der Livewert wieder. Die Ursache des
fehlenden Werts ist damit für diesen Fall geklärt. Keine weitere Fehlersuche
und keine Änderung der bisherigen Frist für die Graudarstellung vorgesehen.

**Für das nächste Sammelupdate vorgemerkt.** Den gemeinsamen Schalter unter
Einstellungen → Solaranlage direkt zugänglich machen. Den bestehenden
Standard „ein“ und ausdrücklich gespeicherte Entscheidungen beibehalten.
Im bisherigen Dialog kann ein Verweis zur Solaranlage stehen. Es soll nur
eine gemeinsame Einstellung geben. Kurz erklären, dass sie das Auslesen
beider Werte betrifft. Das Ändern darf weder den Lastausgang schalten noch
eine Ladeautomatik freigeben.

Prüfen, dass sich der Abruf im Solarmenü aus- und wieder einschalten lässt,
die Auswahl nach einem Neustart erhalten bleibt und die Anzeigen nach
Bestätigung durch die Zentrale denselben Stand zeigen.

## 19.12.2026 · Sammelupdate 3.3.3

Der folgende historische Anforderungstext beschreibt den Ausgangspunkt bis 3.3.2. Die Umsetzung und die Grenzen der fünf Themen sowie des 608PD-Ladewegs sind in [3.3.3](changes-3.3.3.md) dokumentiert. Freigabe für alle Geräte und die GitHub-Veröffentlichung am 19.12. erteilt. Der tatsächliche Veröffentlichungsstand richtet sich nach dem Release.

Weiter offen bleiben die Auswertung der steileren Gewichte und wetterabhängige Lernkorrekturen. Dafür fehlen noch geeignete Originalserien und unabhängige Vergleichstage. Bestehende Wetteransicht erhalten. Die separate ScootPit-Erweiterung bleibt als Reserve zurückgestellt, weil der integrierte Fahrdienst die Daten liefert. F-Droid ist ein eigener Vertriebsweg außerhalb dieser GitHub-Freigabe. Praxisprüfung mit G5, S20, S10, 608PD und gesperrtem Display steht aus.

## 3.3.3 · Externe Rollerladung in AutarPie anzeigen

**Priorität von Tim am 18.12.2026:** Die Ladeanzeige unterwegs zuerst
bearbeiten. Bei einer externen Ladung mit unerreichbarem G5 und frischen
BMS-Daten im Fahr-Cockpit sollen die vorhandenen Roller-Kacheln auf dem S20
Ladestand, Ladestrom und Ladeleistung laufend anzeigen. Diesen Ablauf
unabhängig von der Übernahme in Reichweite der Zentrale prüfen.

Am 18.12.2026 lädt Tim den Roller unterwegs am 230-V-Netz. Das Fahr-Cockpit
auf dem S20 empfängt die BMS-Werte. Im normalen E-Scooter-Bereich und auf
den AutarPie-Kacheln sollen Ladestand, Ladestrom und Ladeleistung ebenfalls
sichtbar sein, auch wenn das G5 gerade nicht erreichbar ist.

In 3.3.2 ergänzt der Anlagenverbund auf diesem Anzeigehandy aus dem
Fahr-Cockpit nur den letzten Akkustand. Tim hat am 18.12.2026 präzisiert,
dass die vorhandenen Roller-Kacheln auf dem S20 ihre Werte automatisch
wechseln sollen. Ist das G5 nicht erreichbar, verwenden Kacheln und
E-Scooter-Bereich frische Messwerte desselben Rollers aus der vorhandenen
BMS-Verbindung des Fahr-Cockpits. Die Kachelanordnung bleibt erhalten.

Im Verbund zeigen die Kacheln frische Werte vom Gerät mit der bestätigten
BMS-Verbindung. Kommt das G5 wieder in Reichweite, bleibt eine stabile
Verbindung des S20 bestehen. Übernimmt das G5 tatsächlich und liefert
frische Messwerte, verwenden die Kacheln dessen Werte. Ohne frische
Messwerte erscheint der letzte bekannte Stand mit Zeitstempel und
Kennzeichnung als veraltet. Die Erreichbarkeit des G5 und die Auswahl des
BMS-Lesers ändern den Anlagenstandort nicht.

Die Energiezuordnung zum Wohnwagen setzt seinen bestätigten Ladeweg voraus.
Eine ausdrücklich als extern zugeordnete Ladung bleibt bei der
Wohnwagenbilanz und beim Lernen des Wohnwagenbedarfs außen vor. Die
Ladeleistung im Roller ergibt sich aus BMS-Spannung und positivem Ladestrom.

## 3.3.3 · Zu optimistische Solarprognose bei bedecktem Winterwetter

Am 07.12.2026 unter AutarPie 3.3.2 beobachtet. Die Solarvorschau zeigte auch
nach beobachteter Aktualisierung mehrere Sonnenstunden, während ein anderer
Wetterdienst für denselben Ort keine Sonnenstunden erwartete. Am Vortag lag
der angezeigte feste Ist-Ertrag unter einem Zehntel des gewichteten Solls.
Messabdeckung, mögliche Ladebegrenzung und exakte Wetter-Ausgabezeit am
Gerät sind zur Einordnung separat zu prüfen.

Seit 3.2.0 ergänzt der direkte Internetabruf die Standardvorhersage um
DWD ICON, ECMWF IFS und NOAA GFS. Beim Weiterleiten vom Anzeigehandy an die
Zentrale fehlt diese Ergänzung seit Einführung dieses Abrufwegs in 3.3.0
und auch in 3.3.2. Der Abruf über das S20 liefert nur Open-Meteos
Standardvorhersage. Die 61 Prüfungen der Solarberechnung, darunter die
Berechnung je Modell mit anschließender Mittelung, sind erfolgreich.
Der Abrufweg zum G5 wurde am Gerät noch nicht geprüft.

Die vorhandene Modellabfrage auch beim Wetterabruf des Anzeigehandys
verwenden. Den Basisabruf zügig bereitstellen und verfügbare Modellwerte
nachreichen.

**Präzisierung von Tim am 19.12.2026:** Die vorhandene Wetter- und
Solaransicht einschließlich Soll-/Ist-Balken beibehalten. Keine zusätzliche
Morgenprognose, kein weiterer Balken und keine neue Aufteilung nach
Tageszeit in der Anzeige. Ziel ist eine verlässlichere Schätzung der
verfügbaren Solarenergie in Wh je Kalendertag mit der vorhandenen Anzeige.

Den bestehenden Diagnoseexport um einen auswertbaren Solarvergleich für
einen gewählten Zeitraum ergänzen. Je Zieltag ursprüngliche Prognosen mit
Ausgabezeit, Wetterabrufweg, verfügbaren und verwendeten Wettermodellen,
damals verwendeter Einstrahlung, Anlagenparametern und Korrekturfaktoren
festhalten. Daneben erwartete Wh, angezeigtes gewichtetes Soll und
tatsächliche Wh mit Messabdeckung und beobachteter Ladebegrenzung
exportieren. Festen Ertrag und mobile Schätzung getrennt ausweisen.
Bereits gespeicherte Originale übernehmen und fehlende historische
Wettergrundlagen oder Modellherkunft ausdrücklich als fehlend kennzeichnen.

Der Quellstand 3.3.2 lernt standortbezogene Ertragsfaktoren für drei
Tagesabschnitte. Sehr große Abweichungen werden als Lernwerte gefiltert,
unter anderem bei weniger als 15 Prozent des erwarteten Intervallertrags.
Das ist keine Aussage darüber, welche Tage aus Tims Übersicht tatsächlich
verworfen wurden. Im Export die verwendeten Lernfaktoren, geeigneten
Messabschnitte und Ausschlussgründe nachvollziehbar machen.

Mit dem Export zuerst Wetterfehler von Fehlern bei der Umrechnung in Wh
unterscheiden. Dafür insbesondere starke Abweichungen vom 5.–18.12.2026
prüfen, soweit ihre Originalgrundlagen noch vorhanden sind. Beim
Vorhersageverfahren prüfen, ob getrennte Korrekturen für trübe und sonnige
Wetterlagen den Tagesertrag verbessern. Solche Wetterlagen mit den vor
der Ausgabe verfügbaren Wetterdaten einordnen und die Verbesserung an
geeigneten Tagen prüfen, die nicht zum Ermitteln der Faktoren dienten.
Messlücken und Ladebegrenzung berücksichtigen. Keine pauschale Absenkung
aller Tagesprognosen und keine nachträgliche Änderung historischer Originale.


**Diagnose des bestehenden Exports · 19.12.2026:** Die bereitgestellte ZIP
endet in der chronologisch geschriebenen Verlaufs-CSV. Der JSON-Teil ist
vollständig und prüfsummengültig. Er enthält Lernprognosen nach Intervallen,
aber der Exportpfad übernimmt das gemeinsame Tagesprognosearchiv der
Rückschau nicht. Für den gewählten Zeitraum deshalb die gemeinsamen
Tagesprognosen und Tagesmesswerte gezielt exportieren und den Exportstatus
prüfbar machen. Ein Zeitraumexport soll ohne vollständigen Rohdatenverlauf
auskommen können.

Eine Vergleichsrechnung mit der unveränderten Solarberechnung, der
damaligen Aufstellung und später verfügbaren modellierten Einstrahlung
lag an der Mehrzahl der Tage näher am sichtbaren Ist-Ertrag. Das stützt
die Prüfung der Wettergrundlage sowie des Einflusses älterer Prognosestände.
Der spätere Wettercache enthält mehrere Modelle für die Vorschau. Die
Modellherkunft der ursprünglich ausgegebenen Prognosen bleibt ungeklärt.
Die exportierten Lernvergleiche decken den Beispielzeitraum nicht ab.
Die Vergleichsrechnung ersetzt weder ursprüngliche Prognosen noch eine
Validierung mit Wetterdaten, die bereits zur Vorhersage verfügbar waren.


**Prüfvariante zur Gewichtung:** Tim berichtet von etwa zwei bis drei Tagen
Abwesenheit. Umfang und Auswirkung etwaiger Abruflücken sind anhand der
Originale zu prüfen. Den Wettermodellmix beim Abruf über das S20 ergänzen.
Für jedes verfügbare Modell den Tagesertrag in Wh mit der Anlagenkonfiguration
berechnen und die Tageserträge mitteln.

Für die Rückschau zusätzlich eine steilere Vorlaufgewichtung prüfen. Gewichte
für Zieltag und 1 bis 6 Tage Vorlauf: 20, 15, 10, 8, 6, 4, 2. Für 7 bis
14 Tage Vorlauf jeweils 1. Ältere Originale im Archiv erhalten. Fehlende
Ausgaben überspringen, verfügbare Gewichte je Zieltag normalisieren und die
Gewichte den tatsächlichen Vorlauftagen zuordnen. Bei 15 Ausgaben steigt der
Anteil der jüngsten drei von 35 auf rund 62 Prozent. Für 7 bis 14 Tage
Vorlauf sinkt der Anteil von 30 auf rund 11 Prozent.

Die Variante mit 3.3.2 an identischen ursprünglichen Prognosen vergleichen.
Modellmix und Vorlaufgewichtung getrennt prüfen. Geeignete Tage nach
Wetterlage und nach vorhandenen beziehungsweise fehlenden kurzen Vorläufen
auswerten, Messlücken und Ladebegrenzung beachten. Je Zieltag berücksichtigte
Ausgaben und Gewichte im Diagnoseexport festhalten. Die Variante ist ein
Vorschlag für die Auswertung. Die Wetteransicht erhält keine weiteren Balken.

## 3.3.3 · Fahr-Cockpit öffnet die falschen Benachrichtigungskanäle

Am 05.12.2026 blieb auf dem Fahrhandy beim Betrieb mit gesperrtem Display
die erwartete Energiespar-Umschaltung aus. Die Ursache der fehlenden
Aufzeichnung am Gerät ist offen.

In AutarPie 3.3.2 öffnet das Benachrichtigungsmenü des Fahr-Cockpits noch
die ScootPit-Kanal-IDs `monitor` und `ride_events`. Der Fahrdienst sendet
auf `fahr-cockpit-monitor` und `fahr-cockpit-events`. Das Menü kann
dadurch gleichnamige Kanäle anlegen, die der Fahrdienst nicht verwendet.

Menü und Fahrdienst sollen dieselben Kanal-IDs verwenden. Die Wechselanleitung
soll die separaten Android-Freigaben für AutarPie und die Umstellung des
App-Absenders in vorhandenen Samsung-Routinen erklären. Nutzerdefinierte
Titel und Texte der Routine-Nachrichten bleiben beim Profilimport erhalten,
soweit sie im Export enthalten sind.

Prüfen auf dem Fahrhandy mit gesperrtem Display. Fahrtbeginn und Fahrtende
senden über den im Menü geöffneten Kanal. Ausgeblendete Dauerbenachrichtigung
und aktivierte Routine-Signale sind unabhängig. Fahrtenbucheintrag und
Energiespar-Umschaltung jeweils prüfen.

## 3.3.3 · Tageswert-Kacheln werden bei laufender Verbindung grau

Am 05.12.2026 unter AutarPie 3.3.2 auf dem S20 beobachtet. Der Anlagenverbund
zeigte einen aktuellen Datenstand. Mehrere Tageswerte mitsamt Kurven wurden
trotzdem wiederholt grau dargestellt. Die Dauer und die Ursache jedes
einzelnen Auftretens am Gerät sind offen.

Mit dem veröffentlichten Quellstand nachgestellt. Bei einer normalen
Hintergrundaktualisierung kann der lokal gespeicherte Zwischenstand ein
noch aktuelles, fertig berechnetes Ergebnis verdrängen. Solarertrag,
Geräteverbrauch, Akkubilanz und mobiler Solarertrag werden dann grau,
obwohl die Verbindung besteht und kein neuer Fehler gemeldet wurde.

Gewünschtes Verhalten. Ein aktueller Wert bleibt beim Nachladen farbig.
Ist noch kein aktueller Stand verfügbar, bleiben gespeicherte Werte und
Kurven mit Kennzeichnung sichtbar. Ein tatsächlicher Verbindungsabbruch,
ein Abruffehler oder veraltete Daten werden weiterhin angezeigt.

Eine mögliche Korrektur wurde im JavaScript geprüft. Der nachgestellte Fall
und die 38 bestehenden Prüfungen der Abruflogik waren erfolgreich.
Die Korrektur steht noch aus. Eine Geräteprüfung ist weiterhin offen.

## 3.3.3 · Überlappende Meldungen bei fehlender Bestätigung

Am 05.12.2026 auf einem Anzeigehandy mit AutarPie 3.3.2 beobachtet.
Die Meldung „Keine Bestätigung vom Hauptgerät“ erscheint unten als
Statusleiste und erneut als Kurzmeldung. Die beiden Hinweise überdecken sich.

Der Befehlsstatus zeigt den Fehler bereits an. Der Aufrufer kann denselben
Fehler zusätzlich als Kurzmeldung ausgeben. Das Ergebnis eines Steuerauftrags
soll einmal lesbar angezeigt werden. Die Rückmeldung muss bei einer fehlenden
Bestätigung weiterhin erkennbar sein. Prüfen bei Zeitüberschreitung und
abgelehntem Auftrag sowie mit geöffneter Eingabemaske.

## 3.3.3 · Bedarfsgesteuerte BMS-Suche der Aushilfe

Am 04.12.2026 wurde auf einem Anzeigehandy wiederholte BMS-Suche im Abstand
der konfigurierten Suchpause beobachtet. Im Fahr-Cockpit startet derzeit jede
aktive Bereitschaft ihre eigene BLE-Suche. Die Freigabe der Zentrale wird erst
beim Verbindungsversuch geprüft. Benachrichtigungsrechte beeinflussen die
Anzeige des Suchstatus.

**Präzisierung von Tim:** Eine stabile BMS-Verbindung darf beim S20 oder
beim G5 bleiben, auch wenn der Roller am Wohnwagen steht und lädt. Ist
noch kein Leser verbunden, darf die Zentrale zuerst suchen. Sobald ein
Gerät zuverlässig frische Werte desselben Rollers liefert, nutzt der
Verbund dessen Daten. Das andere Gerät versucht in dieser Zeit keine
Übernahme. Eine Rückkehr in Reichweite oder kurzfristig schwankende
Signalstärke lösen keinen Wechsel aus.

Bricht die Verbindung ab oder bleiben frische Messwerte anhaltend aus,
stimmen die Geräte die Übergabe ab. Höchstens ein freigegebenes Gerät
erhält ein befristetes Suchfenster. Die Freigabe des bisherigen Lesers
beziehungsweise das Ablaufen seiner Berechtigung vor der neuen Verbindung
berücksichtigen. Ohne Treffer folgt eine Pause. Außerhalb des
Anlagenverbunds bleibt eine reine Aushilfe inaktiv. Das Fahr-Cockpit arbeitet
unterwegs direkt weiter. Der bestehende Vorrang eines ausdrücklich
bestätigten Schaltwunsches bleibt wirksam.

Prüffälle: stabile Verbindung auf G5 und S20 beim Laden, Rückkehr des
jeweils anderen Geräts, kurze Funklücke und anhaltender Ausfall, Übergabe
in beide Richtungen, zwei erreichbare Anzeigen, Roller abwesend,
WLAN-Wechsel und bestätigter Schaltwunsch während der Aushilfe.

## 04.12.2026 · AutarPie 3.3.2 veröffentlicht

### Soll-Gewichtung

Für jeden Zieltag zählt pro Ausgabetag die erste gültige Originalprognose. Für den
Zieltag selbst ist das möglichst die erste gültige Ausgabe vor Sonnenaufgang.

| Vorlauf der Originalprognose | Gewicht |
|---|---:|
| Am Zieltag selbst | 15 |
| 1 Tag vorher | 14 |
| 2 Tage vorher | 13 |
| 3 bis 13 Tage vorher | 12 bis 2, je Vorlauftag eins weniger |
| 14 Tage vorher und ältere verfügbare Ausgaben | 1 |

In den Soll-Mittelwert gehen nur verfügbare Originalprognosen ein. Fehlt die
Prognose vom Zieltag, behalten die übrigen Ausgaben ihre Gewichte.

## Letzte Dashboardwerte ohne Verbindung

Am 04.12.2026 auf dem Anzeigehandy beobachtet. „Letzter Stand“ zeigte mehrere
leere Victron-Kacheln und Solarkurven. Die Anzeige behält im Quellcode jetzt
zuordenbare letzte Messwerte und vorhandene Kurven mit Zeitstempel bei einem
Verbindungsabbruch. Die Kacheln bleiben als veraltet gekennzeichnet.

Der [Android-Prüflauf 47284222004](https://github.com/Tim-Gurke/AutarPie/actions/runs/47284222004) für `4b2909d69f74987466634ebeaa842442ec9e1fd9` war erfolgreich. Der Browsertest hat den Verlust der Verbindung simuliert. Die Prüfung am tatsächlichen Anlagenverbund steht aus. Der öffentliche Download stimmt bytegenau mit der APK mit Originalsignatur überein. [Release 3.3.2](https://github.com/Tim-Gurke/AutarPie/releases/tag/v3.3.2).

## 03.12.2026 · AutarPie 3.3.1 veröffentlicht

Das Akutupdate priorisiert bestätigte Schaltwünsche des Fahrhandys vor der
BMS-Aushilfe und großen Archivabrufen. Die Zentrale meldet sich nach einem
Netzwechsel erneut an. Die Anzeigen können den Datenabruf nach einem Ausfall
über ihre vorhandene Kopplung fortsetzen.

[Freigabelauf 47194205816](https://github.com/Tim-Gurke/AutarPie/actions/runs/47194205816)
für `5737e10f4587f2094f45ceddd116caa590941ada` bestanden. Im Test erreichte
das Fahrhandy die Zentrale trotz belegter Archivarbeiter. Nach unterbrochener
Verbindung waren Solarertrag, Geräteverbrauch und Akkubilanz erneut abrufbar.
Die öffentliche APK wurde bytegenau geprüft. Paketkennung und Originalsignatur
stimmen. Die beiden Abläufe stehen an Tims Geräten noch zur Praxisprüfung aus.
[Release und APK](https://github.com/Tim-Gurke/AutarPie/releases/tag/v3.3.1).

## 03.12.2026 · AutarPie 3.3.0 veröffentlicht

Das gemeinsame Update enthält das integrierte Fahr-Cockpit,
Startbildschirm-Verknüpfung, Logo, Profil- und Fahrtenbuchimport, BMS-Sperre im
bestätigten Stillstand, gespeicherte Fahrten- und Ladestandübergabe sowie die
freigabegesteuerte BMS-Aushilfe. Die 608PD- und Rollerjournal-Ansichten verwenden
stabilere Abrufgrenzen. Die Ladebegrenzung fragt weiterhin gezielt das
Tageslichtfenster des geöffneten historischen Tages ab. Das separate
ScootPit-Zulieferupdate wird auf eigenem Branch vorbereitet. Bluetooth, GPS
und WLAN sind noch auf den Geräten zu prüfen.
[Einrichtung, Umfang und Prüffälle](fahr-cockpit.md).

Im Update sind zwei Navigationssymbole enthalten. Das Rollersymbol
im E-Scooter-Bereich öffnet das Fahr-Cockpit. Das AutarPie-Logo im Cockpit führt
zurück, auch bei direktem Einstieg über den Startbildschirm. Die Kopfzeile
und die Info-Seite zeigen ebenfalls das aktuelle Logo mit Straße.

Für Tims Wechsel ist die Update-APK mit dem Originalzertifikat freigegeben.
Die Paketkennung `de.wattpit.app` ermöglicht die Weiterverwendung der Daten
der Bestandsinstallation. ScootPit bleibt auf dem S20 als Rückweg installiert,
bis BMS-Empfang und Fahrtaufzeichnung bei gesperrtem Display in AutarPie
praktisch bestätigt sind. Nur die jeweils getestete Fahrbereitschaft aktivieren.
[Ablauf für den Wechsel](fahr-cockpit.md#wechsel-von-scootpit-zum-integrierten-fahr-cockpit).

Der [Freigabelauf 47048332170](https://github.com/Tim-Gurke/AutarPie/actions/runs/47048332170)
für `f06637228d3b5d43b33550a9d0929d296c43c73d` ist bestanden. Die öffentlich
heruntergeladene APK wurde mit der geprüften Datei verglichen. Paketkennung,
Version, Prüfsumme und Originalsignatur stimmen überein.
[Release und APK](https://github.com/Tim-Gurke/AutarPie/releases/tag/v3.3.0).

## Praxismeldung aus 3.3.0 · Roller lässt sich am Container nicht entsperren

Am 03.12.2026 auf dem S20 beobachtet. Direkt am abgestellten Roller meldet
das Fahr-Cockpit „Roller-Verbindung wird übernommen“. Nach 20 Sekunden
folgt „Übernahme abgelaufen“. Das S10 liegt als Aushilfe im Wohnwagen und
zeigt Suchläufe. Daraus lässt sich keine aktive BMS-Verbindung des S10
ableiten. Der konkrete Netzwerk- und Besitzstatus beim Fehlschlag ist offen.

**Weitere Praxismeldung am 18.12.2026:** Tim berichtet, dass die
BMS-Übernahme auf dem S20 erst klappt, wenn er außer Reichweite geht.
Welche Verbindung dabei abreißt und weshalb die Übernahme vorher scheitert,
ist bisher ungeklärt. Fehler bei erreichbarer Zentrale und erfolgreiche
Übernahme nach dem Reichweitenwechsel als zwei Zustände prüfen. Die
Liveanzeige externer Ladungen auf dem S20 hat derzeit Vorrang.

Im veröffentlichten Quellstand verfällt der Einschaltwunsch nach 20 Sekunden.
Nach Verlust der Netzwerkverbindung zur Zentrale kann die direkte Verbindung
auf dem Fahrhandy bis zu 60 Sekunden gesperrt bleiben. Bei erreichbarer
Zentrale kann außerdem eine bestehende Reservierung der Aushilfe die
Übernahme des Fahrhandys zurückweisen, bis sie endet. Die generische Meldung
zum Ablauf unterscheidet diese Fälle nicht.

Ab 3.3.1 erhält der bestätigte Schaltwunsch vom Fahrhandy
Vorrang. Das G5 gibt seine Verbindung frei. Eine aktive Aushilfe bestätigt
zuerst, dass sie Bluetooth geschlossen hat. Nur ein kompatibles Hilfsgerät
verwendet die kürzere Reservierung und verliert lokal frühzeitig seine
Berechtigung, wenn es das G5 nicht mehr erreicht. Das Fahrhandy versucht
nach einem erkannten Netzwerkausfall unmittelbar die Verbindung vor Ort.
Zum Schalten braucht es frische Werte vom selben Roller und den noch
gültigen Wunsch. Die Sicherheitsbedingungen bleiben wirksam.

Prüffälle: WLAN-Kontakt nach erfolgreichem Abgleich im Container verlieren,
bei weiter erreichbarem G5 aus aktiver oder bereits abgebrochener Aushilfe
übernehmen und bei später Funkrückkehr den verfallenen Schaltwunsch verwerfen.
Reale Schaltbestätigung am stehenden Roller prüfen.

Die Anzeigehandys zeigten beim Praxistest direkte Victron-Livewerte, aber
keinen vollständigen Solarertrag, Geräteverbrauch und keine vollständige
Akkubilanz. Der Anlagenverbund meldete „Hauptgerät nicht erreichbar“.
Die Ursache des Verbindungsverlusts auf den Geräten ist noch offen.
3.3.1 bearbeitet große Archivanfragen auf separaten
Verbindungen, damit Fahranfragen auch bei belegten Archivarbeitern ankommen.
Das G5 meldet nach WLAN-Wechsel oder fehlgeschlagener Anmeldung seine
Netzwerkadresse erneut. Die Anzeigen können auch bei fehlgeschlagenem
Datenabruf beziehungsweise aus dem Fahr-Cockpit neu suchen. Messdaten,
Kopplung und Archive werden für die Wiederverbindung weiterverwendet.

## Roller-Ladestand nach dem Abstellen übernehmen

**Bestätigte Anforderung vom 02.12.2026.** Tim stellt den Roller in einem
Stahlblechcontainer ab. Das Roller-BMS ist per Bluetooth nur auf kurze
Distanz erreichbar. Tim schaltet am Container den BMS-Lastausgang aus,
beendet dann die ScootPit-Bereitschaft und geht zum Wohnwagen. AutarPie
auf dem S20 soll den letzten Roller-Ladestand lokal übernehmen und bei
späterem WLAN-Kontakt automatisch an das G5 weitergeben.

**Geprüfter Stand:** ScootPit gibt derzeit nur frische BMS-Daten weiter und
leert beim Ende der Bereitschaft den Live-Puffer. AutarPie hält den zuletzt
bereits empfangenen Wert vor. Auf dem S20 im Anzeigemodus fehlt die lokale
Übernahme des gespeicherten Ladestands mit anschließender Zustellung ans G5.

ScootPit hält den jüngsten gültigen BMS-Ladestand pro Roller aus der noch
bestehenden Verbindung fest. Beim Ausschalten der Bereitschaft oder bei
abreißendem Bluetooth sichert es diesen Wert vor dem Leeren des Puffers.
Trifft nach dem Abschalten des Lastausgangs noch ein neuer Messwert ein,
hat dieser Vorrang. Bei einem sofortigen Funkabbruch gilt die letzte tatsächlich
empfangene Messung mit ihrer ursprünglichen Uhrzeit. ScootPit übergibt den Stand auf
demselben S20 aktiv an die lokale App-Schnittstelle von AutarPie, auch wenn
dessen Anzeige geschlossen ist. AutarPie speichert ursprüngliche Messzeit
und Herkunft sofort. Ausstehende lokale Übergaben bleiben bei ScootPit
gesichert und können später nachgeholt werden. Die Anzeige zeigt den lokalen
Stand beim Öffnen, auch bei beendetem ScootPit und ohne Kontakt zum G5.

AutarPie merkt die Weitergabe dauerhaft im Hintergrund vor. Bei erreichbarer
Zentrale übernimmt das G5 einen neueren Wert des passenden Rollers und
verteilt ihn an die Anzeigen. Die geplante Aufgabe benötigt keine dauerhaft
geöffnete Anzeige und keine durchgehende Bluetooth-Suche. Offene Zustellungen
bleiben bis zur Speicherbestätigung bestehen und werden auch beim Öffnen der
App versucht. Die Übergabe erteilt keine Steueraufträge.

Prüffall für das Sammelupdate: Roller am Container fern vom G5 abschalten,
während AutarPie auf dem S20 im Hintergrund ist, und ScootPit-Bereitschaft
beenden. Auch nach Bildschirm-Aus und WLAN-Rückkehr mit geschlossener
AutarPie-Anzeige soll das S10 den neuen Stand mit ursprünglicher Messzeit
erhalten. Zusätzlich Bluetooth direkt beim Abstellen unterbrechen und vor
dem Wiederkontakt zum G5 neu starten. Der letzte empfangene Wert bleibt
übertragbar. Wiederholte Zustellung ist folgenlos. Ein bereits neuerer Stand
hat Vorrang.

## 02.12.2026 · Vorhandene Ergebnisse sofort anzeigen

**Veröffentlicht am 02.12.2026:** AutarPie 3.2.5 (versionCode 103).
Der geprüfte Quellstand `5acdddf` ergänzt den zentralen Speicher,
die Kopien der Anzeigen, die gemeinsame Nachprüffrist und den automatischen
Solarwetterabruf durch eine online verbundene Anzeige.
[Android-Freigabelauf 46903883508](https://github.com/Tim-Gurke/AutarPie/actions/runs/46903883508) und
[Veröffentlichungslauf 46905786147](https://github.com/Tim-Gurke/AutarPie/actions/runs/46905786147)
sind bestanden. GitHub dokumentiert 411 JavaScript-Tests,
1236 Integrationsprüfungen und 16 Android-Oberflächenprüfungen.
Der öffentliche Download stimmt mit der APK mit Original-Updatesignatur
überein. SHA-256 `771e73e348c2fd381b8960e4f379ae72c1b03c389faef5aa7ab52d92dcabe6b0`.
Veröffentlicht sind 3.2.5, 3.2.4 und 3.2.3. Der Praxistest am G5, S20 und S10
steht aus. [Änderungen und Updateweg](changes-3.2.5.md).

**Leitsatz für die Rückschau: „Was war, war.“** Historische Tages- und
Wochenergebnisse werden einmal berechnet, auf dem G5 gespeichert und auf
den Anzeigehandys lokal vorgehalten. Beim Öffnen und Wischen kommen die
vorhandenen Werte direkt aus dem lokalen Speicher. Im Hintergrund holt das
Anzeigehandy nur neue oder ergänzte Ergebnisdatensätze von der Zentrale.
Die Berechnung übernimmt ein Anzeigehandy. Die Zentrale speichert und verteilt.

Der laufende Tag kann sich ändern. Vollständige Tageswerte werden beim
Abschluss fest gespeichert. Bei fehlenden oder unvollständigen Tageswerten
prüft der gesamte Verbund ausschließlich am Folgetag höchstens dreimal,
mit mindestens drei Stunden Abstand zwischen zwei Versuchen. Die Zentrale
hält Anzahl und Zeitpunkte fest. Bei voller Abdeckung enden die Prüfungen
sofort. Nach dem dritten Versuch oder spätestens am Ende des Folgetags
bleibt der Stand endgültig. Teilwerte behalten ihre Kennzeichnung, fehlende
Werte bleiben offen.

Bereits berechnete Wochenwerte werden ebenfalls auf dem G5 gesichert und
lokal vorgehalten. Eine Woche ändert sich nur, wenn innerhalb der vereinbarten
Frist einer ihrer Tageswerte ergänzt wird. Sind die Tagesstände endgültig,
bleibt die Woche fest gespeichert. Abruf, Gerätewechsel und Durchscrollen
lösen keine erneute Berechnung aus.

Tim meldet für 3.2.4 spürbar längere Ladezeiten. Die Ursachen am Gerät wurden
noch nicht gemessen. Im Quellstand fordert die Wetterleiste beim Scrollen
eine allgemeine Energieauswertung für bis zu 14 Tage an. Beim Antippen
kommt eine weitere Abfrage für den einzelnen Tag hinzu. Beide nutzen
dieselbe Warteschlange wie die normalen Verlaufsdaten. Der mobile Ertrag
wird dort aus denselben Grundlagen wie in der laufenden Ertragskachel
ermittelt. Die gespeicherten Tagesdaten des festen Reglers sind bereits
direkt verfügbar.

3.2.5 übernimmt den vorhandenen Mobilertrag aus
der Tagesauswertung bei Sonnenuntergang oder zum Tagesende samt Abdeckung
und erfassten Zeiträumen. Das Anzeigehandy oder Einzelgerät liest für die
Rückschau sein lokales Archiv. Fehlende Tage kann es im Hintergrund
ergänzen. Tage ohne belegbaren Wert bleiben offen. Noch vorhandene
Originalprognosen bleiben unverändert. Fehlt für gestern die davor
ausgegebene Prognose, wird sie später nicht aus der heutigen Prognose
rekonstruiert.

Wochen errechnen aus den vorhandenen Tageswerten den Tagesdurchschnitt und
multiplizieren ihn mit sieben. Fehlende Tage fallen aus dem Nenner, ein
belegter Nullwert zählt. Bei Soll und Ist werden dieselben Vergleichstage
verwendet. Die Anzeige nennt Anzahl und Hochrechnung, die mobile
Schätzung kennzeichnet enthaltene Tages-Teilwerte.

| Bereich | Befund und Stand |
|---|---|
| Aktives Dashboard | Zwei Aktualisierungspfade zeichneten im normalen Poll dasselbe Dashboard. In 3.2.5 läuft die reguläre Aktualisierung einmal. Energie-Kacheln teilen bereits eine Flow-Antwort bei übereinstimmendem Abfragefenster. Zeitraumgrenzen bleiben bei unterschiedlichen Auswertungen relevant. |
| Solar und Wetter | Der Soll- und Lernstand wird bereits gespeichert. Die neue Rückschau ergänzt vorhandene Tagesbalken ohne erneute Solarprognose. Der Abruf der Ladebegrenzungsdetails kann weiterhin eine eigene Archivabfrage auslösen. Er ist ein eigener Prüffall für die nächste Optimierung. |
| Gas und Wasser | Gespeicherte Lernfaktoren werden gemeinsam für Bestand und Prognose verwendet. In 3.2.5 lösen reine Darstellungsänderungen keine erneute Bedarfsauswertung aus. Zeitabhängige Vorräte werden weiterhin fortgeschrieben. |
| Roller und 608PD | Die Journale nutzen zeitlich und nach Gerät abgegrenzte Verlaufsabfragen. Abgeschlossene Ergebnisse können im lokalen Ergebnis-Cache vorliegen. Eine eigene Prüfung bleibt, ob bei Wiederaufruf alter Vorgänge vermeidbare Abgleiche vor dem Cache-Treffer stattfinden. Das Roller-Lernmodell benötigt weiterhin andere Eingaben als ein einzelner Journalwert. |
| Anlagenverbund | 3.2.5 speichert Tageswerte, Wochenwerte und ursprüngliche Soll-Prognosen auf der Zentrale und spiegelt sie lokal bei den Anzeigen. Die Zentrale koordiniert Einzelauswertung und Nachprüffrist. |

Die natürliche WLAN- und Mobilfunkverbindung am Moto G5 und an den Anzeigen
bleibt als Geräteprüfung offen.

**Veröffentlicht am 01.12.2026:** AutarPie 3.2.4 (versionCode 102).
Die Wetterkachel zeigt gleich breite Balkenspuren mit innen stehenden Werten,
festen und mobilen erwarteten Ertrag auf einer gemeinsamen Wh-Skala und mobile
Teilwerte in der Rückschau. Gültige ursprüngliche Reglerprognosen werden auch
bei Lücken im mobilen Wetter gespeichert. Der
[Android-Freigabelauf 46745571510](https://github.com/Tim-Gurke/AutarPie/actions/runs/46745571510)
für `c8c226b` und der [Veröffentlichungslauf 46747077966](https://github.com/Tim-Gurke/AutarPie/actions/runs/46747077966)
sind bestanden. 409 JavaScript-Tests, 1.228 Integrationsprüfungen und 16
Android-Oberflächenprüfungen sind dokumentiert. Original-Updatesignatur und
öffentlicher APK-Download sind geprüft. SHA-256
`f1144a1ab53cc03d850ab7de494ffebf0cd86874cb59f96453888bf5f6c50a3e`.
Veröffentlicht sind 3.2.4, 3.2.3 und 3.2.2. Praxistests auf Tims Geräten stehen aus.
[Änderungen und Updateweg](changes-3.2.4.md).

**Veröffentlicht am 01.12.2026:** AutarPie 3.2.3 (versionCode 101).
[Android-Freigabelauf 46696278787](https://github.com/Tim-Gurke/AutarPie/actions/runs/46696278787)
für `e9e5d7c` und [Veröffentlichungslauf 46738305787](https://github.com/Tim-Gurke/AutarPie/actions/runs/46738305787)
sind bestanden. Gas, Wasser, Wetter und Solar rechnen am bestätigten Ort
bis zur nächsten ausdrücklichen Ortsänderung weiter. Praktische Gerätetests
stehen aus. [Änderungen und Updateweg](changes-3.2.3.md).

**Veröffentlicht am 01.12.2026:** AutarPie 3.2.2 (versionCode 100) mit
einheitlichen Wetterbalken, 15 Vorschautagen und optionaler mobiler
Ertragsschätzung für Wochenvorschau und Rückschau. Alle sieben Jobs im
[Android-Freigabelauf 46684883057](https://github.com/Tim-Gurke/AutarPie/actions/runs/46684883057)
für `695f517` sind bestanden. [Veröffentlichungslauf 46687064921](https://github.com/Tim-Gurke/AutarPie/actions/runs/46687064921)
und Original-Updatesignatur sind geprüft. Der öffentliche APK-Download stimmt
bytegenau mit dem signierten Paket überein (SHA-256 `5cc3a64d77aeb0cc7937830f60765477779912783d7a8925f6378e9789fcf0a1`).
Unmittelbar nach diesem Release waren 3.2.2, 3.2.1 und 3.2.0 veröffentlicht.
[Änderungen und Updateweg](changes-3.2.2.md).

**Veröffentlicht am 01.12.2026:** AutarPie 3.2.1 mit Wetter-Zeitachse und Kalenderwochen. Der Android-Lauf 46647316098 für `4808d38` ist vollständig bestanden. Die veröffentlichte APK trägt die ursprüngliche Updatesignatur. Der Download stimmt per SHA-256 mit dem signierten Build überein. Nach der Veröffentlichung sind drei Releases gelistet. [Änderungen und Updateweg](changes-3.2.1.md).

**Freigabe 30.11.2026:** Tim hat den vollständig besprochenen Gesamtumfang
einschließlich APK-Bau und Veröffentlichung ausdrücklich freigegeben.
Das Sammelupdate ist als 3.2.0 veröffentlicht.
[Arbeitsstand und vollständiger Umfang](update-3.2.0-progress.md).
Die nachfolgenden historischen Planungs-/Freigabehinweise ersetzen diese
spätere ausdrückliche Freigabe nicht.

Abgleich am 25.11.2026 mit dem veröffentlichten Stand **3.1.6**
(`fff10877c42f90e667105b87b31ae58504221b27`). Dies ist die Planung, keine
Behauptung einer bereits implementierten Korrektur oder neuen Veröffentlichung.

Ergänzungen am **27.11.2026**: mehrere Wettermodelle für Wetter und Solarertrag
mit nachvollziehbarem Mittelwert und Modellspanne sowie automatische 608PD-Erfassung
als Sonderverbrauch und als externe Ladequelle in den Wohnwagenakku. Beide Punkte
bleiben zur Sammlung.

Ergänzungen am **28.11.2026**: grafischer Langfristtrend mit Bewölkung,
Modellmix und echten Kalenderwochen von Montag bis Sonntag, zusätzlich als frei
platzierbare Wochenkachel; außerdem den ergebnislosen 608PD-Journalaufruf prüfen,
Ladeziel/Zeit/Menge darin nachvollziehbar machen und die vorhandene Tageswetter-
Kachel um Temperatur und weitere Wettergrößen ergänzen.

Weitere Praxisbestätigung am **28.11.2026**: aktives VPN verhindert bei Tim den
Zugriff auf AutarPie; lokale Netzführung und Diagnose als eigenen Punkt aufnehmen.

Abgleich der anderen Projektchats am **30.11.2026**: unbefristet bestätigter
Wetterstandort, gezielte frische Standortanfragen an freigegebene Anzeigehandys,
einstellbarer Toleranzradius und kleine nicht blockierende Wetterlücken ergänzt.
Der nachfolgende Abgleich kennzeichnet veröffentlichte Änderungen und die noch offenen Geräteprüfungen. Ältere Abschnitte halten die damalige Planung fest.

## Praxisbefund vom 01.12.2026 · Warst du weiterhin hier?

Tim meldet eine erneute Gas-/Wasser-Ortsabfrage für die letzte halbe Stunde.
Der produktive Fragenpfad in `supplies-travel.js` zeigt unbekannte Zeit ab
15 Minuten an. Eine rückwirkende Bestätigung endet am bestätigten Zeitpunkt.
Bei abgelaufenem letzten GPS-Intervall entsteht dadurch direkt danach wieder
eine laufende Lücke. Mit neutralen Daten reproduziert: 30 Minuten bestätigen,
30 weitere Minuten ohne neue Ortsaufzeichnung, erneute Abfrage am selben Ort.
Welche Gerätegrundlage Tims konkrete Lücke ausgelöst hat, ist offen.

Tim hat am 01.12.2026 präzisiert, dass die App bei unklarem aktuellem
Aufenthalt höchstens einmal am Tag nachfragen darf. Auf dem
[Vorbereitungsbranch](https://github.com/Tim-Gurke/AutarPie/tree/prepare/ortsrueckfrage-20261201)
ist dafür ein gleitender Abstand von 24 Stunden umgesetzt. Eine laufende
Ortslücke kann ab 24 Stunden die Frage „Bist du weiterhin in …?“ auslösen.
Eine gespeicherte Antwort deckt den angezeigten Zeitraum ab. Erst nach
24 weiteren Stunden unbekannter Ortszeit kann die Frage erneut erscheinen.
Frische Ortsbelege beenden die laufende Lücke.

Abgeschlossene Lücken bis einschließlich 60 Minuten bleiben bei plausibel
gleichem Ort ohne Nachfrage. Größere historische Lücken und Hinweise auf
tatsächliche Ortswechsel können wie bisher gezielt korrigiert werden. Die
Fragenlogik verändert die Orts- und Wetterabdeckung des Archivs nicht.
Für [Quellstand `6c78ac7`](https://github.com/Tim-Gurke/AutarPie/commit/6c78ac7ff241fe3cd1a55a6b12d84e14c82c06eb)
sind 406 JavaScript-Tests und die Browserprüfung der Ortsbestätigung
einschließlich der 24-Stunden-Regel bestanden. Prüfung am realen GPS,
APK-Bau und Veröffentlichung für die weiter ergänzte 3.2.3 sind am 01.12.2026 freigegeben.

### 3.2.3 · Freigegebener Akutfix

Tim hat den Umfang präzisiert. Der bestätigte Stellplatz gilt in Gas,
Wasser, Wetter und Solar bis zur nächsten bewusst gespeicherten
Ortsänderung. GPS-Empfangslücken erzeugen keine Lücken in dieser
Ortsannahme und keine automatischen Weiterhin-hier-Fragen. Die frühere
24-Stunden-Regel ist nur eine Rückfallregel für ältere Zentralen.
Die Zentrale behält rohe GPS-Belege und stellt der Anzeige den Verlauf
der bestätigten Wetterorte zur Verfügung. Angaben zu früheren
Aufenthalten bleiben als Korrekturen nutzbar. Neue Wetterorte ändern
die Solarkreise, Ausrichtung und Verschattung nicht.
Die übrigen Punkte bleiben in der folgenden Sammlung.

## Entwicklungsstand und offene Prüfungen

| Punkt | Gewünschtes Ergebnis | Stand |
|---|---|---|
| PV-Eingangsspannung | Echte Spannung des ausgewählten Reglers abrufen, speichern und bis zur Kachel übertragen. Quelle und Datenstand korrekt zeigen; keinen Batterie- oder errechneten Ersatzwert als PV-Spannung ausgeben. | 3.2.0 verwendet die Spannung des zugeordneten Reglers und ihren Zeitstempel. Registerabruf am realen SmartSolar weiter praktisch prüfen. |
| Sonneneinfluss beim Gaslernen | Historische Sonneneinstrahlung und vorhandenen PV-Ertrag als ergänzende Grundlage betrachten, einen belegten Einfluss auf den Heizbedarf lernen und in einer Gas-Lernnotiz erklären. Fertige Faktoren speichern und für neue Vorhersagen anwenden. | Seit 3.2.0 berücksichtigt das Modell geeignete Wetter- und Verbrauchsdaten. Ein Sonneneinfluss setzt eine belegte Verbesserung voraus. Die Anzeige hängt vom verfügbaren Flaschenverlauf ab. |
| Wetterrückblick: 14 Tage mit gewichtetem Prognosevergleich | Je vergangenem Tag den gewichteten Mittelwert der ursprünglich für genau diesen Zieltag ausgegebenen Prognosen aus den 14 Tagen davor mit dem tatsächlichen Solarertrag vergleichen. Vorlauf 14–8 Tage schwach, 7–4 stärker, letzte drei Tage am stärksten gewichten; tatsächlichen Akkustand erhalten. | Seit 3.2.0 für Anlagen mit einem Regler verfügbar. 3.2.4 speichert die gültige ursprüngliche Reglerprognose auch bei fehlender mobiler Prognose. Tage ohne Original bleiben offen. [Soll-Gewichtung seit 3.3.2](#soll-gewichtung). |
| Mehrere Wettermodelle für Wetter und Ertrag | Vorhersagen verschiedener Wetterzentren für denselben Ort und Zeitraum getrennt abrufen; Wettergrößen und daraus berechnete Solarerträge zu einem nachvollziehbaren Mittelwert mit Modellspanne zusammenführen. | Seit 3.2.0 werden verfügbare DWD-, ECMWF- und NOAA-Prognosen berücksichtigt. Modellverfügbarkeit und Spanne stehen in den Details. |
| 608PD automatisch als Sondernutzung und externe Ladequelle | Vorhandene Bluetooth-/Journalwerte je Lader für beide Energierichtungen automatisch übernehmen: Wohnwagen → Modellbauakku als Sonderverbrauch; externe Energie → 608PD → Wohnwagenakku als externe Ladung. Schnellwahl „Modellbauakku laden“ / „Wohnwagenakku laden“ direkt beim Lader vorsehen, da derselbe Lader beide Aufgaben übernimmt. Nutzung, Energie, passende Lernfaktoren und Tagesbilanz ohne erneute manuelle Erfassung verbinden. | Seit 3.2.0 mit Wahl des Ladeziels, separat angezeigter Energie auf der Akkuseite und Berücksichtigung beim Verbrauchslernen. Praktische Prüfung mit den realen Ladern steht aus. |
| Langfristtrend: Kalenderwochen, Diagramme, Bewölkung und Modellmix | Zusätzliche frei platzierbare Wettertrend-Kachel neben der Tageswetter-Kachel, mit wischbaren Wochen und Detailaufruf. Vorschau nach ISO-Kalenderwochen Montag–Sonntag mit KW-Nummer und Datum; ausgewählte Werte grafisch mit beschrifteten, vergleichbaren Skalen darstellen; Inhalte ebenso wie bei der Tageskachel einzeln wählen und getrennt speichern. Bewölkung mit passenden Symbolen und Messgröße ergänzen; mehrere geeignete Modelle als Mittel und erkennbare Spanne berücksichtigen. | Wochenkachel und Modellvergleich seit 3.2.0, kompakte Wochen in der Wetterleiste seit 3.2.1. 3.2.4 trennt festen und mobilen erwarteten Ertrag. |
| 608PD-Journal: Aufruf und sichtbarer Inhalt | Das gespeicherte Lade-/Powerbankjournal zuverlässig und gut auffindbar öffnen; je Vorgang zeigen, welcher Lader welches Ziel/Akku wann und mit welcher Energiemenge geladen hat. Bei Ladezustand, fehlenden Einträgen, Offlinebetrieb oder Fehlern immer verständliche Rückmeldung; gespeicherte Historie auch ohne aktuellen Bluetooth-Empfang anzeigen. | 3.2.0 zeigt gespeicherte Vorgänge mit Ladeziel, Zeit, Energie und Lücken. Direkte Prüfung mit Tims Ladern steht aus. |
| Tageswetter-Kachel: Temperatur und vollständigeres Wetter | In der vorhandenen Tageswetter-/Solarvorschau Temperaturminimum/-maximum direkt je Tag anzeigen; Wetterzustand/Bewölkung, Niederschlag und Wind ergänzen. Sonnenstunden, Solarertrag und Akkubalken erhalten; weitere Details beim Antippen, übersichtliche Darstellung mit einzeln wählbarem Temperaturmittel, Minimum, Maximum und weiteren Wetterbestandteilen je Kachel. | Wählbare Wetterfelder seit 3.2.0. In 3.2.2 kam die Option hinzu, Temperaturen neben den Sonnenstunden anzuzeigen. |
| VPN und lokaler Zugriff auf die Zentrale | Lokale Zentrale möglichst über das passende physische WLAN-/Hotspot-Netz erreichen, ohne Internetverkehr pauschal am VPN vorbeizuführen. VPN-Adressen nicht mit echten LAN-Adressen verwechseln; bei Sperren verständliche Diagnose und Hinweise anbieten. | Seit 3.2.0 nutzt der lokale Zugriff ein geeignetes WLAN, soweit Android und das VPN die Route erlauben. Prüfung mit Tims VPN steht aus. |
| Bestätigter Standort sowie Orts-/Wetterlücken | Bestätigten Wetterstandort ohne Ablaufdatum erhalten, bis ein anderer bestätigt wird. Kleine GPS-/Wetterlücken tolerant behandeln und mit gespeichertem Wissen weiterrechnen. Einstellbaren Ortsradius, vorgeschlagen zunächst 10 km, berücksichtigen; wesentliche Abweichungen zur Bestätigung anbieten und nur betroffene Ergebnisse korrigieren. | Seit 3.2.3 gilt der bestätigte Stellplatz für das gesamte System bis zur bewussten Ortsänderung. GPS-Aussetzer erzeugen dabei keine Rückfragen. Wetterabdeckung bleibt eine eigene Datengrundlage. 3.2.0 überbrückt einzelne Wetterlücken gekennzeichnet, wenn Nachbarwerte vorhanden sind. |
| Frische Standortanfrage an freigegebene Anzeigehandys | Die Zentrale darf über den lokalen Anlagenverbund ausdrücklich freigegebene Anzeigehandys gezielt um eine frische Standortmessung bitten. Alte/gecachte Positionen ablehnen; bei Fehlschlag bestätigten Wetterort erhalten. | Seit 3.2.0 mit freigegebenem, geöffnetem Anzeigehandy. Die Zentrale fragt vor der Übernahme nach. Praxisprüfung am Gerät steht aus. |
| Wetterort und Winkeländerungen: Prognose erhalten | Einen Wechsel GPS ↔ manueller Wetterort ohne Zurücksetzen von Ausrichtung, Verschattung oder aktiven Solarkreisen ermöglichen. Bei Winkeländerungen nur die betroffene Solarberechnung aktualisieren; gespeicherten Verbrauch und übertragbares Solarwissen weiterverwenden, frühere aufstellungsspezifische Lernstände erhalten und letzte Ergebnisse nachvollziehbar zeigen. | Seit 3.2.0 bleiben Aufstellung und bisheriges Verbrauchswissen bei bloßer Ortsauswahl erhalten. Modelle früherer Aufstellungen bleiben nutzbar. 3.2.3 verwendet den bestätigten Standort systemweit. |
| Eigenes Wetter-Dashboard | Einen eigenen Wetterbereich mit Aktuell, Tagesverlauf, Tagesvorschau, wochenweisem Langzeittrend, 14-Tage-Rückblick und Standort anbieten. Wetterkacheln, einzelne Inhalte, Farben und Anordnung frei gestalten und für Hoch-/Querformat erhalten. | Seit 3.2.0 im Menü mit sechs Wetterkacheln und eigener Auswahl je Kachel verfügbar. |

Vor dem Bau einmal abstimmen: **gesammelte Punkte im gemeinsamen Update** oder
**einen ausdrücklich gewählten Akutfix vorziehen**. Einen
zurückgestellten Punkt mit Begründung hier erhalten. Tim möchte diese Frage
**beim Vorbereiten des nächsten Updates**; bis dahin wird weiter gesammelt.
Noch keine neue
Versionsnummer oder neue Bau-/Veröffentlichungsfreigabe für diese Auswahl ableiten.

## Präzisierung: Prognosequalität im 14-Tage-Rückblick

- Die Ansicht zeigt **14 vergangene Kalendertage** mit dem bereits verfügbaren
  tatsächlichen Solarertrag und Akkustand.
- Für jeden Zieltag D die damals tatsächlich ausgegebenen Ertragsprognosen für
  **denselben Tag D** aus D−14 bis D−1 heranziehen. Der gewünschte Mittelwert
  bezieht sich auf diese früheren Prognosestände.
- **Gewichteter Mittelwert:** D−14 bis D−8 schwach, D−7 bis D−4 stärker,
  D−3 bis D−1 am stärksten. Positive Gewichte mit dieser verbindlichen
  Reihenfolge bei der Umsetzung festlegen; konkrete Zahlen sind noch nicht
  vorgegeben. Mit der Summe der verwendeten Gewichte normalisieren.
- Einen nachvollziehbaren Prognosestand je Vorlauftag verwenden. Häufiges
  Aktualisieren an einem Tag darf dessen Gewicht nicht zusätzlich vergrößern.
  Datum/Zeit der Ausgabe und Zieltag erhalten; nur vor dem Zieltag ausgegebene
  Prognosen in diesen Vorabvergleich aufnehmen.
- Je Zieltag **gewichtete damalige Prognose, tatsächlichen Ertrag und Abweichung**
  in Wh sowie, soweit sinnvoll, Prozent zeigen. Prognosestände und ihr Vorlauf
  sollen im Detail nachvollziehbar bleiben.
- Originale Prognosestände dauerhaft speichern und vorhandene Historie nutzen.
  Der Vergleich bleibt ein Vergleich mit dem damals verfügbaren Wissensstand.
  Die tatsächlichen Erträge anderer Tage, neu berechnete historische Prognosen
  und der tatsächliche Ertrag des Zieltags bilden keine Ersatzprognosen.
- Fehlende Prognosestände offen lassen und beispielsweise **9 von 14** verfügbare
  Vorlauftage nennen. Mit vorhandenen Gewichten normalisieren; einen Vergleich
  ohne Grundlage als unbekannt zeigen. Bei Prognose null eine Prozentabweichung
  nicht durch Division erzeugen.
- Für den vollständigen Rückblick samt maximalem Vorlauf sind ursprüngliche
  Prognosestände über mindestens **28 Kalendertage** erforderlich. Aufbewahrung,
  Ortszeit und Vergleich derselben Anlage/Ertragsgröße bei der Umsetzung beachten.

### Voller Akku und abgeregelter Ertrag

Der tatsächlich geerntete Ertrag kann durch einen vollen Akku und geringe
Abnahme begrenzt sein. Wetter-/Anlagenpotenzial und tatsächlich gelieferte
Energie unterscheiden. Ein solcher Tagesunterschied allein belegt keinen
Prognosefehler.

- Tatsächliche Wh und tatsächlichen Akkustand unverändert anzeigen. Bei belegter
  Begrenzung beispielsweise **„Ertrag begrenzt – Akku voll“**, bei unklarer
  Grundlage **„Begrenzung unklar“** ergänzen.
- **Wann und wie lange begrenzt wurde:** beobachteten Beginn, Ende und Dauer
  je Phase beziehungsweise Tag festhalten. Messlücken als unbekannte Zeit
  erhalten. Erkennbare Begrenzungszeiten und unbekannten zusätzlichen möglichen
  Ertrag getrennt darstellen; aus der Dauer allein keine verlorenen Wh ableiten.
- Aktuelle Ladezustands-, Ladephasen-, Spannungs-/Strom- und Reglergrundlagen
  gemeinsam beurteilen. 100 % SoC oder Float allein messen keine abgeregelten Wh;
  laufende Verbraucher können auch bei vollem Akku Solarleistung abnehmen.
- Bei ausreichender zeitlicher Auflösung ursprüngliche Prognose und Messung
  ausschließlich über dieselben nachgewiesen unbegrenzten Stunden vergleichen.
  Abgeregelte oder unklare Abschnitte nicht als Minderertrag zum Herunterlernen
  des Sonnen-/Ertragsmodells verwenden.
- Ist nur der Tageswert verfügbar, den Tag als **eingeschränkt vergleichbar**
  markieren. Keine scheinbar belastbare Fehlerquote für den möglichen
  Solarertrag aus dem begrenzten Tagesertrag ableiten.
- Ungenutzten möglichen Ertrag höchstens mit eigener belegter Grundlage als
  Schätzung ausweisen. Die gesamte Differenz zwischen Prognose und Messung ist
  kein gemessener Verlust durch Abregeln. Eine aus derselben Prognose ergänzte
  fiktive Ertragsmenge darf diese Prognose nicht selbst bestätigen.
- Bereits in der Anlagenprognose berücksichtigte Reglerlimits von der
  zusätzlichen Begrenzung durch den Ladezustand unterscheiden.
- Auch beim geplanten Gaslernen ist niedriger gemessener PV-Ertrag unter
  Abregelung kein Beleg für wenig Sonnenwärme. Ortsbezogene Einstrahlung bleibt
  die fachliche Hauptgrundlage für den Sonnen-Heizeinfluss.

Im Stand 3.1.6 schützt die bestehende Solarkalibrierung ihre Lerngrundlage bereits
konservativ: native `unrestricted()`-Prüfung und als unbegrenzt belegte
`yieldParts`, danach passende ursprüngliche Zeitintervall-Prognosen. Das ist
keine Messung ungenutzter Energie und noch keine fertige Kennzeichnung im
geplanten 14-Tage-Rückblick.

Herstellergrundlage: [Victron-Handbuch](https://www.victronenergy.com/media/pg/Manual_SmartSolar_MPPT_75-10_up_to_100-20/en/troubleshooting.html),
Abschnitt 8.5.1 „Battery is full“.

## Mehrere Wettermodelle für Wetter und Solarertrag · 27.11.2026

Tim möchte weitere Wetterdienste beziehungsweise Vorhersagegrundlagen einbeziehen
und daraus einen Mittelwert für Wetter und Ertragsprognose erhalten. Dies ist
ein zusätzlicher gesammelter Entwicklungspunkt; kein neuer APK-Bau ist beauftragt.

Am 28.11.2026 ergänzt Tim den Wunsch ausdrücklich auch für die Langfristtrend-
Ansicht. Die unten beschriebene Darstellung nach Kalenderwochen übernimmt
geeignete zusätzliche Modelle je tatsächlich verfügbarem Horizont und Messgröße.
Kurzfristmodelle nicht künstlich auf 46 Tage verlängern.

**Geprüfte technische Grundlage:** Der bisherige `WeatherClient` verwendet
Open-Meteo ohne explizite Modellauswahl. Open-Meteos automatische Best-Match-Auswahl
verbindet bereits regionale und globale Grundlagen je Verfügbarkeit. Sie ersetzt
aber keinen ausdrücklich nachvollziehbaren Vergleich getrennter Modellprognosen.
Über dieselbe Schnittstelle lassen sich auch einzelne Modelle verschiedener
Wetterzentren abrufen. Vorschlag für den Einstieg: DWD ICON, ECMWF IFS und
NOAA GFS. Ein Modell mehrfach über verschiedene Dienste abzurufen erzeugt keine
zusätzliche unabhängige Stimme. Auch verschiedene Modellfamilien sind nicht
vollständig statistisch unabhängig.

**Vorgeschlagene Umsetzung:**

- Gleichen Ort, gleiche Anlage, Größen, Einheiten, Zeitzone und Gültigkeitsintervalle
  vergleichen. Temperatur, Wind und Einstrahlung numerisch verarbeiten; Wettercodes
  nicht arithmetisch mitteln. Ein Wettersymbol aus den fachlich passenden Größen
  beziehungsweise einer nachvollziehbaren Kategorienentscheidung ableiten.
- Für jedes geeignete Modell den Solarertrag mit derselben Anlagenkonfiguration
  und den bereits gespeicherten Kalibrierfaktoren berechnen. Regler- und Anlagenlimits
  pro Modell berücksichtigen, danach vergleichbare Ertragswerte mitteln. Das
  Mitteln von Wetter und anschließende Begrenzen liefert bei nichtlinearen
  Begrenzungen nicht zwingend denselben Ertragsmittelwert.
- Zunächst gleiche Gewichte je Modellfamilie für vorhandene geeignete Werte
  vorschlagen. Einen nach Ort, Vorlauf und Zielgröße erlernten Gewichtsvorteil erst
  übernehmen, wenn er an zurückgehaltenen tatsächlichen Vergleichsdaten belastbar
  besser abschneidet. Keine pauschale Überlegenheitsgarantie des Mittelwerts.
- Mittelwert, Anzahl nutzbarer Modelle und deren Spanne nachvollziehbar anzeigen.
  Eine Min-/Max-Modellspanne ist kein statistisch kalibriertes Vertrauensintervall.
  Große Unterschiede als unsichere Vorhersage erkennbar machen.
- Nur für den jeweiligen Vorhersagezeitpunkt tatsächlich vorhandene Modellwerte
  verwenden und Gewichte darauf normalisieren. Fehlende oder abgelaufene Werte
  nicht als null zählen. Bei nur einer brauchbaren Quelle deren eingeschränkte
  Grundlage zeigen. Ohne aktuelle Grundlagen letzten gespeicherten Stand mit
  Alter/Fehlerstatus erhalten; keine Live-Aktualität vortäuschen.
- Vorhersagelängen sind verschieden: ICON global ungefähr 7,5 Tage, regionale
  ICON-Modelle kürzer; ECMWF IFS bis 15, GFS bis 16 Tage laut geprüfter
  Dokumentation. Deshalb nicht für sämtliche 16 Tage drei Modelle behaupten.
  Teilweise abgedeckte Tage nicht unbemerkt als vollständigen Tagesertrag mitteln.
  Konkrete Varianten, verfügbare Felder und API-Bedingungen vor Umsetzung prüfen.
- Ursprüngliche Einzelprognosen sowie den damals verwendeten gemeinsamen
  Prognosewert dauerhaft mit Ausgabe-/Abrufzeit, Modellherkunft, Gültigkeitszeitraum,
  Ort und Gewichtung speichern. Für den geplanten 14-Tage-Rückblick gilt der
  damalige ausgegebene Gesamtwert; Einzelmodelle bleiben nachvollziehbar.
  Modellgewichtung und Gewichtung früherer Vorhersagetage sind getrennte Schritte.
- Modellgüte nur an passenden tatsächlichen Grundlagen bewerten. Durch vollen
  Akku oder sonstige Begrenzung verfälschte Ertragsabschnitte nicht als Beleg
  schlechterer Wetterprognosen heranziehen. Keine nachträglich neu berechneten
  historischen Prognosen zum eigenen Gütenachweis verwenden.
- Zentrale erfasst, speichert und synchronisiert die begrenzten Wettergrundlagen;
  Anzeigehandy/eigenständiger Betrieb berechnet Mischung, Ertrag und gegebenenfalls
  Gewichte. Cache zuerst anzeigen, Hintergrundabrufe begrenzen; kein Neulernen
  aller Rohdaten bei jedem Modellabruf. Bestehende Gas-Untergrenze, Ortszuordnung,
  Rohdaten und Nutzereinstellungen erhalten.

**Prüfbedarf bei Umsetzung:** Normalisierung/Nullwerte, fehlende Modelle oder
Variablen, veraltete Läufe, unterschiedliche Horizonte und Tagesabdeckung,
Zeitumstellung, doppelte Modellfamilien, Ertragsbegrenzung vor Mittelwert,
kategorische Wettercodes, persistierte ursprüngliche Prognosen und Wiederanlauf
ohne vollständigen neuen Lernlauf. Es wurden hierfür noch keine App-Funktionstests
oder Hardwaretests ausgeführt.

Geprüfte Schnittstellenunterlagen:
[Open-Meteo / Modellauswahl](https://open-meteo.com/en/docs),
[DWD ICON](https://open-meteo.com/en/docs/dwd-api),
[ECMWF](https://open-meteo.com/en/docs/ecmwf-api),
[NOAA GFS](https://open-meteo.com/en/docs/gfs-api).

## 608PD automatisch als Sondernutzung lernen · 27.11.2026

Tim weist auf den vorhandenen direkten Bluetooth-Zugriff auf seine Modellbaulader
hin. Er erwartet wie beim Roller automatische Erkennung und Lernen statt
erneuter manueller Eingabe derselben Ladeenergie. Der bisherige manuelle
Sondernutzungseintrag ist dafür nur ein vorhandener Umweg, keine vollständige
Lösung dieses Wunsches. Die automatische Verbindung ist noch nicht implementiert.

### Geprüfter vorhandener Stand

- `EnergyProtocol.ChargerSample` decodiert Betriebsart, Akkuspannung, Akkustrom,
  Laufzeit, Kapazitätszähler und Zellen. Daraus entsteht keine unabhängig gemessene
  USB-/Wohnwagen-Eingangsenergie.
- `ChargerJournal` speichert Grundlagen getrennt nach Quelle und physischem Lader.
  Aktive Messungen werden ungefähr alle fünf Sekunden und Zustandswechsel sofort
  gespeichert. Die Auswertung auf Anzeige/eigenständigem Handy erkennt Vorgänge
  und integriert geeignete Spannung-/Stromabschnitte als `batteryWh`.
  Fehlender Beginn, fehlendes Ende, Zählerrücksetzung und Messlücken bleiben erkennbar.
- Das allgemeine Sondernutzungslernen in `special-use-core.js` nutzt für
  Nicht-Roller derzeit die manuell erfassten `config.events`. Es übernimmt keine
  608PD-Journalvorgänge automatisch. `SpecialUses.windows()` und der entsprechende
  Verbrauchslernpfad in `SolarPlanning` kennen dafür ebenfalls noch keine
  automatisch aus den Laderjournalen abgeleiteten Nutzungsfenster.

### Gewünschte Verbindung der vorhandenen Funktionen

- Je eingerichteten physischen 608PD eine stabile Zuordnung zur Sondernutzung
  bereitstellen, aus vorhandenen Geräteprofilen und Journalgrundlagen ableiten.
  Umbenennen und wechselnde Auswahl erzeugen keine neuen Verbraucher. Geräte-
  und Anlagenherkunft erhalten; mehrere Lader getrennt lernen. Bewusst gewählte
  Einstellungen und vorhandene manuelle Nutzungseinträge bei Migration erhalten.
- Beginn, laufende Nutzung, Ende und beobachtete Energie automatisch aus
  passenden Betriebszuständen übernehmen. Derselbe Vorgang darf nach Neustart,
  erneutem Abgleich oder nachgelieferten Rohdaten nicht doppelt zählen.
  Nachgelieferte Werte korrigieren gezielt den bestehenden Vorgang.
- Bedarf je ausreichend beobachteter Ladung und tatsächliche übliche Häufigkeit
  getrennt lernen, vorhandene Rollermechanismen nach fachlicher Eignung
  wiederverwenden. Nicht ganztägigen Bluetooth-Empfang als Voraussetzung für
  jede einzelne verwertbare Ladung verlangen.
- Fehlende Zeitabschnitte sind keine Nullnutzung. Für eine verlässliche Häufigkeit
  braucht es ausreichend belegte Beobachtungs-/Versorgungszeiten, einschließlich
  belegter Nichtnutzung. Ein ausgeschalteter oder nicht erreichbarer Lader allein
  belegt keinen verbrauchsfreien Tag. Bis zur ausreichenden Grundlage
  Energie je Ladung und noch unbekannte Häufigkeit getrennt anzeigen; eine
  freiwillige Annahme bleibt ausdrücklich eine Annahme.
- `608PD-Akkuseite` und `Wohnwagenversorgung` unterscheiden. Ladeenergie des
  angeschlossenen Modellbauakkus automatisch messen beziehungsweise aus passenden
  Messintervallen integrieren. Für den Wohnwagenbedarf Wandlungsverluste und
  gegebenenfalls Leerlaufanteil berücksichtigen: nur mit geeigneter unabhängiger
  Eingangsgrundlage als gemessen bezeichnen, sonst eine nachvollziehbare
  konfigurierbare Schätzung verwenden. Kein pauschaler fester Wirkungsgrad als
  Messwert; die gesamte Shuntleistung allein isoliert keinen Laderwirkungsgrad.
- Den wirklichen Energiepfad beachten. Nur vom Wohnwagen versorgte Ladevorgänge
  sind dort Sonderverbrauch. Externe Versorgung und `house-source` beziehungsweise
  Powerbank → 608PD → Wohnwagenakku als Quelle einordnen. Powerbank-/Entlademodus
  und unbekannte Richtung nicht automatisch zum Wohnwagenverbrauch addieren.
  Vorhandene Profilzuordnungen nutzen; unklarer Energiepfad bleibt offen.
- Geeignete bekannte Ladefenster beim normalen Verbrauchslernen berücksichtigen,
  damit dieselben Ladungen nicht zugleich als Grundbedarf und zusätzlich unter
  „Mit Extras“ eingeplant werden. Ausschluss/Zuordnung auf betroffene Zeitfenster
  begrenzen, benachbarte normale Messgrundlagen erhalten. Der tatsächlich am Shunt
  gemessene Gesamtverbrauch wird dadurch weder überschrieben noch nochmals erhöht.
- Aus gespeicherten Faktoren die übliche zusätzliche Nutzung für „Mit Extras“
  ableiten. Konkrete geplante Nutzung oder eine nachvollziehbare laufende Ladung
  für den betreffenden Zeitraum anstelle desselben pauschalen Ansatzes verwenden.
  Nicht aus Akkuspannung allein ein exaktes Ladeziel oder eine Restladeenergie
  erfinden; fehlendes Ziel beziehungsweise unzureichende Beobachtung kennzeichnen.
- Fertige Faktoren mit Herkunft, Qualität und Eingangsrevision dauerhaft speichern
  und inkrementell ergänzen. Neue Rohpakete müssen nicht sämtliche alten Ladungen
  erneut auswerten. Zentrale bleibt Sammler und Synchronisationsgerät; Auswertung,
  Lernen und Prognose auf Anzeigehandys/eigenständig.
- Manuelle Sondernutzung bleibt als Ergänzung/Korrektur möglich. Eine bestehende
  manuelle Eintragung und derselbe automatisch erkannte Vorgang dürfen keinen
  doppelten Bedarf erzeugen. Automatisch angelegte Zuordnung und Lernbasis
  verständlich im Lader-/Extrasbereich anzeigen.

### Externe Energie über den 608PD in den Wohnwagenakku

**Präzisierung von Tim am 27.11.2026:** Wenn er anderweitig Energie beschafft
und über einen Modellbaulader in die Wohnwagenbatterie lädt, soll dieser
Vorgang automatisch aufgezeichnet und als Energiezufuhr verbucht werden.
Das ist ausdrücklich Teil derselben automatischen 608PD-Anbindung.

**Bestätigter Einsatz von Tim am 19.12.2026:** Außerhalb geladener
Rollerakku → Step-down → 608PD → Wohnwagenakku. Im 608PD-Ladeprofil den
Wohnwagenakku als Ziel zuordnen. Die vom 608PD erfassten Wh als externe
Energiezufuhr für diesen Zeitraum verbuchen. Die Energie fließt nur, wenn
der Roller dafür zur Verfügung steht. Der gemessene Nettofluss am
SmartShunt enthält diesen Beitrag bereits. Die Quellzuordnung dient der
Auswertung und darf weder dessen Akkubilanz erhöhen noch eine zukünftige
Ladung allein aus dem Profil voraussetzen.

Die Richtung richtet sich nach dem tatsächlich gewählten Energiepfad:

| Energiepfad | Buchung |
|---|---|
| Wohnwagenversorgung → 608PD → Modellbauakku | Sonderverbrauch am Wohnwagen; Akkuseitenenergie und gegebenenfalls geschätzte Eingangsverluste getrennt. |
| Externer Energiespeicher / externe Versorgung → 608PD → Wohnwagenakku | Externe Batterieladung mit eigener Quellenzuordnung und beobachteter gelieferter Energie. |

- Die Auswahl **Modellbau → Einrichten → Energiepfad → „Powerbank → 608PD →
  Wohnwagenakku“** ist im vorhandenen Geräteprofil bereits vorgesehen
  (`role=house-source`). Das vorhandene Journal speichert die Rolle zu jedem
  Messpunkt; ein beobachteter Rollenwechsel beendet beziehungsweise trennt den
  zugehörigen Vorgang. Diese Grundlagen weiterverwenden.
- Pro beobachtetem Rückladevorgang Lader, Quelle/Energiepfad, Beginn, Ende,
  Messabdeckung und gelieferte Wh automatisch speichern beziehungsweise auf der
  Anzeige aus den gespeicherten Rohdaten ableiten. Tageswerte als beispielsweise
  **„Externe Ladung · 608PD“** ausweisen; diese Energie nicht als Dach-/Mobilsolarertrag
  oder als Sonderverbrauch buchen.
- Wenn der Wohnwagenakku an der Akkuseite des 608PD geladen wird, ist dessen
  Akkuseitenleistung die gemeldete elektrische Abgabe in diesen Ladepfad.
  Dafür aus geeigneten Spannung-/Stromintervallen die beobachteten gelieferten Wh
  verwenden. Nicht erneut den Wirkungsgradaufschlag des umgekehrten Modellbau-
  Ladefalls auf diese abgegebene Energiemenge anwenden. Verbrauch des externen
  Speichers und etwaige Leitungs-/Speicherverluste sind damit nicht separat gemessen.
- Die Beschaffung oder Aufladung einer externen Powerbank allein erzeugt noch
  keine verbuchte Wohnwagenladung. Maßgeblich ist der tatsächlich beobachtete
  Energiefluss in den Wohnwagen-Ladepfad. Eine erst geplante Rückladung bleibt
  eine kenntliche Planungsannahme und verändert keine historischen Messwerte.
- Beide Geräte können im Betriebszustand „Laden“ sein: Die Betriebsart oder die
  Akkuspannung allein unterscheiden Modellbauakku und Wohnwagenakku nicht sicher.
  Den tatsächlichen Energiepfad bei geänderter Verwendung richtig zuordnen.
  Frühere Vorgänge behalten ihre damalige Zuordnung; nicht rückwirkend mit der
  heutigen Profilrolle umdeuten. Unklare Richtung bleibt unbekannt.
- Der SmartShunt meldet den Nettofluss des Wohnwagenakkus. Sofern der zusätzliche
  Ladepfad dort korrekt erfasst ist, steckt sein Einfluss bereits im Messwert und
  Ladezustand. Den Quellenanteil separat nachweisen, aber denselben Zufluss nicht
  nochmals auf SoC, Akkuenergie oder die gemessene Akkubilanz aufaddieren.
- Laufende Verbraucher können einen Teil der extern zugeführten Energie sofort
  nutzen. Gelieferte Wh des Laders und Netto-Wh am Wohnwagenakku müssen deshalb
  nicht identisch sein. Bei vollständigen, auf dieselbe Systemgrenze normierten
  Grundlagen gilt: Verbrauch = Solarzufuhr + externe Zufuhr − Netto-Akkuladung.
  Fehlt eine Grundlage, daraus keinen vollständigen Verbrauch erfinden.
- Neutrales Beispiel: Der 608PD liefert 200 Wh, andere Verbraucher benötigen
  gleichzeitig 50 Wh. Dann sind 200 Wh externe Zufuhr und etwa 150 Wh Netto-
  Akkuladung möglich. Nicht zusätzlich 200 Wh auf die bereits gemessenen
  150 Wh aufschlagen und daraus 350 Wh Akkuzuwachs behaupten.
- Die zusätzliche Quelle bei Verbrauchslernen, Energieherkunft und korrigierten
  Tagesauswertungen berücksichtigen. Eine Akkuzunahme durch externe Ladung darf
  weder als zusätzlicher Solarertrag noch als geringerer normaler Verbrauch
  gelernt werden. Bei fehlender Zuordnung betroffene Lernintervalle offen lassen.
- Für Prognosen den aktuellen tatsächlichen SmartShunt-Ladezustand als Grundlage
  verwenden. Künftige extern beschaffte Energie nicht allein aus früheren
  Rückladungen als sicher verfügbar einplanen. Eine ausdrücklich geplante Menge
  bleibt eine Annahme mit eigener Herkunft.
- Nachgelieferte Daten und unterbrochene Verbindungen nur gezielt ergänzen.
  Beobachtete Teilenergie erhalten, fehlende Wh nicht aus dem späteren SoC
  rückwirkend einem bestimmten Lader zuschreiben. Rohdaten und vorhandene
  Profile bleiben erhalten; Neustart und erneute Replikation erzeugen keine
  zweiten Buchungen.

### Schnellwahl für einen Lader mit wechselnder Verwendung

**Präzisierung von Tim am 27.11.2026:** Er verwendet zunächst denselben
physischen 608PD sowohl für Modellbauakkus als auch für das Laden des
Wohnwagenakkus. Dafür eine direkt erreichbare Schnellwahl vorsehen und prüfen,
ob sich die Verwendung künftig zuverlässig automatisch erkennen lässt.

- Auf der Laderkarte eine klar beschriftete, mit einem Tipp erreichbare Auswahl
  **„Modellbauakku laden“** / **„Wohnwagenakku laden“** vorsehen. Zugeordneten
  Lader und aktuell gespeicherte Richtung sichtbar lassen; Bedeutung nicht
  ausschließlich durch Farbe vermitteln. Kein wiederholter Weg durch die
  vollständige Geräteeinrichtung.
- Dieselbe physische Gerätekennung, private Verbindung und das bestehende Journal
  weiterverwenden. Weder erneut koppeln noch zwei konkurrierende physische
  Geräteprofile für dieselbe Adresse anlegen. Die bisherige Option „Andere
  Anwendung“ und bewusste bestehende Einstellungen bei der Erweiterung erhalten.
- Auswahl gerätebezogen dauerhaft speichern. Beim Umschließen passend umstellen;
  solange dieselbe Aufgabe bleibt, ist keine erneute Auswahl pro Ladung nötig.
  Vom Anzeigehandy gilt die neue Auswahl erst nach Speicherbestätigung der
  Zentrale als gespeichert. Fehler oder unerreichbare Zentrale sichtbar
  behandeln, keine erfolgreiche Umstellung vortäuschen.
- Die Schnellwahl ändert die fachliche Zuordnung für folgende beobachtete
  Energieabschnitte. Sie betätigt keinen physischen Umschalter, startet oder
  beendet keine Ladung und setzt kein Ladeprogramm am 608PD. Dafür bleiben
  die tatsächliche Verkabelung und die getrennten Bedienfunktionen maßgeblich.
- Umschaltzeitpunkt und Herkunft speichern; eine laufende Beobachtung am
  Rollenwechsel nachvollziehbar teilen. Bereits aufgezeichnete Vorgänge behalten
  ihren damaligen Energiepfad. Unsichere Übergangszeiten oder fehlende
  Messabschnitte nicht willkürlich einer der Richtungen zuschreiben.
- Automatische Erkennung als gesonderten Prüfpunkt behandeln: feststellen, ob
  zusätzliche tatsächlich verfügbare, verifizierte Geräteinformationen die
  beiden Verwendungen eindeutig unterscheiden. Der derzeit ausgelesene Zustand
  „Laden“, Spannung und Zellenzahl reichen allgemein nicht aus, um Modellbauakku,
  Wohnwagenakku und Herkunft der Versorgung eindeutig zu bestimmen. Auch der
  Shunt-Nettofluss kann durch gleichzeitigen Solarertrag und Verbraucher
  überlagert sein.
- Ohne belegbar zuverlässige Unterscheidung keine automatische Buchungsrichtung
  versprechen oder die manuelle Wahl unbemerkt überschreiben. Die explizit gewählte
  Zuordnung ist maßgeblich und sichtbar; eindeutige Widersprüche als unklar melden.
  Falls später eine Erkennung umgesetzt wird, deren Grundlage und Ausfälle
  nachvollziehbar machen und die manuelle Schnellwahl weiterhin erhalten.
- Unabhängig von dieser Auswahl sollen danach Vorgangserkennung, beobachtete
  Energie und deren passende Verbuchung automatisch laufen. Es bleibt keine
  zusätzliche Pflicht zur manuellen Eingabe derselben Wh pro Vorgang.

**Zusätzlicher Prüfbedarf:** Ein Lader mit wechselnder Aufgabe; ein Tipp ohne
erneute Kopplung; persistierte Auswahl nach App-Neustart; bestätigte Übernahme
Zentrale/Anzeige sowie Fehlerfall; Rollenwechsel während eines beobachteten
Vorgangs mit unveränderter Vergangenheit; keine Lade-/Stopp-/Profilbefehle durch
die Schnellwahl; unklare und widersprüchliche Erkennungsgrundlagen; keine
Doppelbuchung zwischen Verbrauch und externer Ladung. Schnellwahl und mögliche
Erkennung sind noch nicht implementiert oder an Hardware getestet.

### Prüfbedarf bei Umsetzung

Mehrere parallele Lader und stabile Herkunft; unveränderte Gerätekennungen bei
Umbenennen; Laden/Powerbank/externe Wohnwagenladung; gemessene Akkuseite versus
geschätzter Eingang; unklare Quelle; begonnene, beendete und lückenhafte Vorgänge;
Zählerrücksetzung; nachgelieferte Messdaten; keine Doppelungen beim Wiederanlauf
oder manuellen Korrekturen; getrennte Häufigkeit und Ladeenergie; gezielte
Grundverbrauchsbereinigung; unveränderte Rohdaten, Profile und Journale;
wiederverwendeter Lernstand und unveränderte Zentrale/Anzeige-Aufgabenteilung.
Zusätzlich: explizite externe Quellenbuchung und Tagesaggregation; Quellenwechsel
am selben Lader mit erhaltener Historienrolle; gleichzeitiger Solarertrag, Verbrauch
und externe Ladung; Brutto-Zufuhr versus Shunt-Nettofluss; keine SoC-Doppelzählung;
keine erfundene Erhöhung des Solarertrags; korrektes Beispiel 200 Wh Zufuhr und
50 Wh Verbrauch; Teilenergie bei Messlücken; geplante versus beobachtete Zuführung.

Der Stand ist ein konkretisierter Sammelpunkt. Für diese Verbindung wurden
noch kein Produktivcode geändert, keine Funktions-/Hardwaretests ausgeführt und
keine neue APK gebaut.

## Langfristtrend: Kalenderwochen, Diagramme, Bewölkung und Modellmix · 28.11.2026

Tim möchte die gezeigte Ansicht **„Langfristtrend · erhöhte Unsicherheit“**
übersichtlicher gestalten: zu sämtlichen angegebenen Werten Diagramme,
gut lesbare Skalen und zusätzlich Bewölkungssymbole. Während der Abstimmung
ergänzt er einen Mix verschiedener Wettermodelle und eine Orientierung an
Kalenderwochen Montag–Sonntag statt rollierender Sieben-Tage-Zeiträume ab heute.
Alle drei Wünsche gehören gemeinsam zu diesem neuen Sammelpunkt.

### Geprüfter Ausgangspunkt

Die gezeigte 3.1.6-Ansicht listet Wochenmittel für Temperatur, Niederschlag
und Einstrahlung als Text. `WeatherClient.trend()` ruft aktuell für den gewählten
Ort bis zu 46 Tage aus `ecmwf_ec46_ensemble_mean` ab, mit den drei Tagesgrößen
`temperature_2m_mean`, `precipitation_sum` und `shortwave_radiation_sum`.
Die Darstellung liegt in `app/src/main/assets/update-ui.js`.

EC46-Ensemblemittel ist bereits das Mittel verschiedener Ensemblemitglieder
dieser Modellfamilie, noch kein Vergleich mehrerer unterschiedlicher
Wettermodellfamilien. Die geprüfte Open-Meteo-Dokumentation bietet auch
Bewölkungsgrößen an; konkrete Parameter, Modell-/Variablenverfügbarkeit und
Antwortform vor Umsetzung prüfen. Der bisherige Trendabruf fordert diese
Bewölkungsdaten noch nicht an.

### Kalenderwochen und Orientierung

- Einheitliche **ISO-Kalenderwochen Montag 00:00 bis zum folgenden Montag
  00:00 exklusiv** am Vorhersageort. Sichtbarer Datumsbereich Montag–Sonntag;
  beispielsweise **„KW 49 · 30.11.–06.12.“**. Einheit und Ortzeitbezug auf allen
  Übersichten und Detailansichten beibehalten.
- KW-Nummer und **ISO-Wochenjahr** korrekt berechnen. Eine Woche am Jahreswechsel
  nicht am 1. Januar künstlich teilen. Kalenderdatum/Jahr und Wochenjahr können
  voneinander abweichen; KW 53 unterstützen.
- Für die laufende Kalenderwoche den verbleibenden verfügbaren Prognoseteil
  zeigen und mit Datum/Anzahl abgedeckter Tage als **Teilwoche** kenntlich machen.
  Vergangene Wochentage nicht als Null oder als nachträgliche Vorhersagen ergänzen.
  Der sichtbare Rahmen bleibt die Kalenderwoche Montag–Sonntag.
- Eine am Modellhorizont angeschnittene letzte Kalenderwoche ebenfalls als
  Teilwoche kennzeichnen. Der Kalenderwochenbezug verlängert den tatsächlichen
  Vorhersagehorizont nicht; je Starttag können mehr Wochenabschnitte als bei
  rollierenden Sieben-Tage-Blöcken entstehen.
- Grafiken, Wochenkarten, Bewölkungsangaben und Modellvergleiche verwenden
  dieselben Wochenintervalle. Mittelwerte auf tatsächlich vorhandene Daten
  beziehen, Abdeckung nennen; Teilwochen nicht als vollständige Wochen ausgeben.

### Grafische Darstellung aller Werte

- **Temperatur:** gut lesbares Linien-/Punktdiagramm über die Kalenderwochen,
  Skala in **°C**, sichtbare Null-/Frostlinie und korrekt dargestellte negative Werte.
- **Niederschlag:** Balkendiagramm mit Skala in **mm/Tag** für den gezeigten
  durchschnittlichen Tagesniederschlag. Eine etwaige Wochensumme eindeutig anders
  beschriften; Mittelwert und Summe bei Teilwochen nicht verwechseln.
- **Sonneneinstrahlung:** Balken-/Verlaufsdarstellung in **MJ/m²/Tag**, passend zum
  bisherigen Wochenmittel der Tagesstrahlungsmenge. Eine optionale Umrechnung
  separat und korrekt als Einstrahlung pro Fläche beschriften; nicht ungeprüft
  als tatsächlichen Anlagen-/Akkuertrag in Wh ausgeben.
- **Bewölkung:** verständliche Sonne-/Wolken-Symbole sowie, soweit verfügbar, eine
  Bewölkungsskala **0–100 %** mit Zahlenwert und nachvollziehbarem Wochenbezug.
  Aus tatsächlichen gelieferten beziehungsweise fachlich aggregierten
  Bewölkungsgrundlagen ableiten. Weder Niederschlagsmenge noch niedrige winterliche
  Einstrahlung allein belegen einen konkreten Bewölkungsgrad. Bei fehlender
  Grundlage offen kennzeichnen und keine fiktive sichere Sonne/Wolke einsetzen.
- Für jede Messgröße eine **über alle sichtbaren Wochen gemeinsame Skala**
  verwenden. Nicht jede Wochenkarte auf ihren eigenen Höchstwert normieren.
  Verschiedene Einheiten auf getrennten Skalen; Temperatur nicht als beliebigen
  Prozentbalken darstellen. Niederschlag und Strahlung sinnvoll bei null beginnen.
- Zahlenwerte erhalten, Wochen beschriften und Legenden/Einheiten sichtbar machen.
  Die Übersicht soll Unterschiede auf einen Blick zeigen; Antippen kann
  Quellen, genaue Werte und Abdeckung ergänzen. Lücken nicht unbemerkt als
  durchgehende Mess-/Prognoselinie oder als null zeichnen.
- Vorhandene Farben und bewusste Anpassungen beachten, klare Symbole und Text
  ergänzen. Gute Kontraste, schmale Handyansicht, Hoch-/Querformat und vergrößerte
  Schrift prüfen; keine überlagerten Achsen oder Beschriftungen.
  Bereits gespeicherte Daten sofort darstellen. Die Visualisierung darf keine
  erneuten Lernläufe oder zusätzliche große Abrufe bei jedem Öffnen verursachen.

### Modellmix auch in dieser Ansicht

- Den bestehenden Wunsch nach mehreren Wettermodellen ausdrücklich auf den
  Langfristtrend erweitern. Nur geeignete Modelle, die für den jeweiligen Ort,
  Zeitraum und die jeweilige Wettergröße tatsächlich Daten liefern, kombinieren.
  Die bisherigen DWD-/ECMWF-/NOAA-Kurzfristvorschläge decken nicht pauschal
  alle 46 Tage ab; geeignete länger reichende Ensemble-/Langfristmodelle prüfen.
- Auf denselben Zeitraum, Ort und physikalische Größe normieren. Absolute
  Temperatur oder Niederschlag nicht mit klimatologischen Anomalien mitteln.
  Unterschiedliche Zeitauflösung und teilweise Wochenabdeckung berücksichtigen.
- Zunächst nachvollziehbare Gewichte je Modellfamilie vorschlagen. Viele Mitglieder
  eines Ensembles dürfen derselben Familie nicht automatisch mehr Gewicht als
  einer anderen geben. Abhängigkeiten und Herkunft sichtbar halten; Varianten
  desselben Modells nicht als unabhängige Wetterdienste zählen.
- **Gemeinsamen Prognosewert und erkennbare Modellspanne** zeigen, etwa als
  Band um einen Temperaturverlauf oder als Spanne an einem Balken.
  Modellanzahl und tatsächlich verwendete Quellen je Kalenderwoche beziehungsweise
  Messgröße nachvollziehbar machen. Bei unterschiedlicher Abdeckung nur
  vergleichbare Zeitintervalle vergleichen.
- Wenn später im Horizont nur ein Modell vorliegt, ausdrücklich **„1 Modell“**
  anzeigen. Fehlende Modelle nicht als null werten und aus fehlender Vergleichs-
  spanne keine vermeintlich sichere Prognose ableiten. Gewichte auf verfügbare
  geeignete Werte normieren; keine Kurzfristwerte künstlich fortschreiben.
- Streuung verschiedener Modelle und Ensembleunsicherheit unterscheiden.
  Eine Min-/Max-Spanne ist kein kalibriertes Vertrauensintervall. Vorhandene
  belastbare Ensembleinformationen können ergänzt werden; keine erfundenen
  Wahrscheinlichkeiten oder präzisen Tageszustände aus einem Wochenmittel.
- Ursprüngliche Einzel-/Gesamtprognosen und verwendete Gewichte/Herkunft erhalten,
  wie im bereits gesammelten Modellmix vorgesehen. Der Hinweis **„Langfristtrend ·
  erhöhte Unsicherheit“**, Quelle, Datenstand und wöchentlicher Orientierungscharakter
  bleiben erkennbar. Keine sichere Tages- oder Akkuvorhersage daraus ableiten.
- Dies ist die länger reichende **Vorschau**; sie ersetzt weder den geplanten
  14-Tage-Rückblick mit Prognosegüte noch dessen Gewichtung früherer Ausgabetage.

### Zusätzliche Wettertrend-Kachel mit Wochenansicht

Tim möchte die Wochenvorschau zusätzlich als Kachel wie die vorhandene
Tageswetter-/Solarvorschau, damit sie ohne Umweg über die große Trendansicht
auf dem Dashboard sichtbar ist.

- Eine eigene frei wählbare **„Wettertrend · Wochen“**-Kachel im gemeinsamen
  Kacheleditor vorsehen. In Standardbereichen und eigenen Dashboards platzierbar,
  verschiebbar und in der Größe einstellbar, mit den vorhandenen Layouts je Gerät
  und Ausrichtung. Bestehende Layouts nicht ungefragt verändern.
- Tageswetter-Kachel und Wochenkachel **gleichzeitig** nutzbar halten. Die neue
  Kachel ersetzt weder die Tagesvorschau noch den Rückblick. Getrennte
  Darstellungscontainer/Elementkennungen verwenden, damit nicht dieselben
  DOM-Inhalte zwischen zwei Kacheln verschoben und dabei unsichtbar werden.
- Analog zur Tagesvorschau horizontal wischbare **Wochenkarten** mit KW-Nummer,
  Datumsbereich Montag–Sonntag, passenden Sonne-/Wolken-Symbolen und kompakten
  grafischen Angaben für Temperatur, Niederschlag und Einstrahlung. Bewölkung
  samt Skala anzeigen, sofern geeignete Grundlagen vorhanden sind.
- Dieselben Wochenintervalle, Teilwochenkennzeichen, Werte, Modellgewichte und
  Datenstände wie in der großen Langfristansicht verwenden. Die dort vereinbarten
  Skalen-, Einheiten- und Unsicherheitsregeln gelten unverändert. Keine neue
  scheinbar sichere langfristige Akkuvorhersage allein aus der optischen
  Ähnlichkeit mit der Tageskachel ableiten.
- Tippen auf eine Woche öffnet deren Details mit Diagrammen, Zahlen, Quellen,
  Modellspanne und Abdeckung. Wischen, Antippen und Kachelbearbeitung dürfen sich
  nicht gegenseitig auslösen. Schmale/breite Kacheln und vergrößerte Schrift
  ohne abgeschnittene Beschriftungen oder überlagerte Skalen behandeln.
- Ort, Quellen/Modellanzahl soweit sinnvoll, Datenstand und erhöhte Unsicherheit
  auch kompakt nachvollziehbar lassen. Fehlende, teilweise oder alte Werte
  entsprechend kennzeichnen; eine leere Kachel ist keine ausreichende Rückmeldung.
- Die unter „Einzeln wählbare Inhalte in Tages- und Wochenvorschau“ präzisierte
  Auswahl gilt auch für die Wochenkachel. Tages- und Wochenkonfiguration dürfen
  unterschiedlich sein; Datenverfügbarkeit und korrekte Wochenaggregation beachten.
- Große Ansicht und Kachel teilen den vorhandenen Wetter-/Trendcache und die
  berechnete Wochenaggregation. Platzieren/Öffnen darf nicht alle Grundlagen
  erneut lernen oder pro Kachel einen eigenen gleichartigen Netzabruf starten.
  Erforderliche Trendaktivierung und fehlenden Wetterort nachvollziehbar behandeln;
  vorhandene Daten sofort anzeigen, notwendige Ergänzungen im Hintergrund.
- In die spätere Prüfung zusätzlich aufnehmen: beide Wetterkacheln nebeneinander,
  eigenes Dashboard, Wechsel der Bereiche/Ausrichtung, gespeicherte Größe/Position,
  Entfernen und erneutes Hinzufügen, Tages-/Wochendetails und Cache-/Offlinefälle.

### Prüfbedarf bei Umsetzung

Montag-/Sonntag-Grenzen, laufende und letzte Teilwoche, lokale Zeit/Zeitzonenwechsel
und Sommerzeit, ISO-Wochenjahr/KW 53 und Jahreswechsel; unveränderter echter
Vorhersagehorizont; korrekte Wochenmittel und Einheiten bei fehlenden Daten;
negative/konstante/null Werte; gemeinsame Skalen; nicht erfundene Bewölkung;
Modellhorizonte und Variablenabdeckung; gleiche Familie mit vielen Mitgliedern;
nur ein Modell, große Modellunterschiede und fehlende Quellen; Erhalt vorhandener
Werte und Unsicherheit; dunkles/helles Design, große Schrift und schmale Ansichten.

Dieser Stand dokumentiert die Wünsche und den geprüften Datenzugriff. Es wurden
für die Erweiterung noch keine App-Diagramme implementiert, keine neue APK
gebaut und keine entsprechenden Funktions-/Hardwaretests durchgeführt.

Geprüfte Hersteller-/Schnittstellenunterlagen:
[Open-Meteo Seasonal / EC46](https://open-meteo.com/en/docs/seasonal-forecast-api),
[Open-Meteo Ensemble-Modelle und Horizonte](https://open-meteo.com/en/docs/ensemble-api).

## 608PD-Journal: Aufruf und sichtbarer Inhalt · 28.11.2026

**Neue Praxisrückmeldung:** Tim berichtet am 28.11.2026, dass beim Betätigen
des Journalzugangs am Vortag nichts angezeigt wurde. Ob kein Dialog erschien,
ein Dialog leer blieb oder ein Datenabruf nicht fertig wurde, ist aus dieser
Rückmeldung noch nicht eindeutig. Keine Datenlosigkeit oder bestimmte
Fehlerursache am Gerät erfinden.

### Geprüfter vorhandener Weg

- `autarpie-energy.js` legt unter **Modellbau** eine Karte
  **„Lade- & Powerbankjournal“** mit **„Journal öffnen“** an. Der Handler ruft
  `openJournal()` auf und erstellt Filter für Lader sowie 7/30/90 Tage.
- `renderJournal()` fragt `chargerJournal` über `app.read` mit dem Bereich
  `608pd-journal` ab; `autarpie-history-ready` soll die Ansicht aktualisieren.
  `app.js` stellt im geprüften Quellstand `read:historyRead` bereit, und die
  Lesebrücke kennt den Methodennamen `chargerJournal`.
- Bereits vorgesehene Anzeigezustände sind Datenabgleich, Fehler und keine
  aufgezeichneten Vorgänge. Es gibt aber einen stillen Rücksprung, wenn die
  Journalansicht beziehungsweise `app.read` fehlt. Die Fokus-/Anfrageverwaltung
  kann Anfragen außerhalb ihres zulässigen Bereichs zunächst nur aus dem Cache
  beantworten. Diese Pfade sind konkrete Prüfpunkte, keine nachgewiesene
  Erklärung für Tims Gerät.
- Das bestehende Journal speichert unabhängig vom aktuellen Liveempfang
  Rohdaten. Ein nicht erreichbarer oder gerade nicht ladender 608PD ist kein
  Grund, bereits gespeicherte Vorgänge unsichtbar zu machen.

### Gewünschtes Ergebnis und Diagnose

- Den Journalzugang im Modellbaubereich beziehungsweise beim betrachteten Lader
  gut sichtbar und mit einem Tipp erreichbar halten. Gewählten Lader erkennen
  lassen; **„Alle Lader“** und Zeitraumwechsel zuverlässig anbieten. Frühere
  Vorgänge entfernter Profile bleiben über das vorhandene Journal auffindbar.
- Der Aufruf muss **sofort sichtbare Rückmeldung** geben. Unterscheiden:
  Abruf läuft; vorhandene gespeicherte Vorgänge; für diesen Filter keine
  Vorgänge; Zentrale nicht erreichbar mit letztem gespeicherten Stand;
  tatsächlich noch keine lokalen Journalgrundlagen; konkrete Fehler.
- Ein legitimes leeres Ergebnis ausdrücklich erklären, statt nur eine leere
  Fläche oder einen scheinbar wirkungslosen Knopf stehen zu lassen.
  Eine fehlende Brücke/Funktion beziehungsweise inkompatible Zentralenversion
  benötigt einen verständlichen Hinweis, keinen stillen Rücksprung.
- Den gesamten Weg prüfen: tatsächlicher Klick/Handler, Dialogaufbau,
  JavaScript-Ausnahmen, Sichtbarkeit, Lesebrückenfokus und Priorität, Anfrage-
  warteschlange/Timeout, native Journalabfrage, Anlagen-/Laderzuordnung,
  gezielter LAN-Abgleich und Rückmeldung an die sichtbare Ansicht.
  Ein geöffnetes Journal darf nicht dauerhaft hinter alten Detailabfragen hängen.
- Vorhandene gespeicherte Daten zuerst anzeigen und ihren Stand kennzeichnen.
  Bei Bedarf gezielt den gewählten Zeitraum abgleichen. Ein unbeendeter Abruf
  muss eine konkrete Meldung und erneute Abrufmöglichkeit erhalten; Historie,
  Filterwahl und vorhandene Einträge dabei bewahren.
- Mehrere Lader, alte/wechselnde Profile und unterschiedliche Zeiträume
  berücksichtigen. Der aktuell gewählte neue Lader kann berechtigt keine
  Vorgänge haben; das darf nicht die gesamte Historie wie verloren erscheinen
  lassen. Beginn und Grenzen der tatsächlichen Aufzeichnung klar benennen.
- Die bereits gesammelte Unterscheidung **Sonderverbrauch / externe Ladung**
  auch im Journal zeigen. Messseite, beobachtete Wh, Beginn/Ende und Lücken
  nachvollziehbar lassen; keine fehlenden Vorgänge erfinden und keine
  doppelten Buchungen beim erneuten Einlesen erzeugen.

### Je Vorgang: Was wurde wann und wie viel geladen?

Tim präzisiert am 28.11.2026, dass er die tatsächlich geladenen Ziele und Mengen
nachvollziehen möchte. Ein funktionierender Journalzugang allein genügt dafür
nicht; der Inhalt muss pro Vorgang unmittelbar verständlich sein.

- Pro Eintrag **Ladername**, **Ladeziel beziehungsweise Verwendung**, Datum,
  Beginn/Ende oder letzter beobachteter Zeitpunkt, beobachtete Dauer und
  nachgeladene Energie in **Wh** zeigen. Vorhandenen Gerätezähler in **mAh**
  ergänzend verständlich beschriften; dieser Wert ist keine automatisch bekannte
  Nennkapazität des angeschlossenen Akkus.
- Ziel/Verwendung eindeutig als **Modellbauakku laden**, **Wohnwagenakku laden**
  oder **Powerbank / Entladen** samt passendem Energiepfad einordnen. Quelle,
  Ziel und gespeicherte damalige Zuordnung erhalten. Quelle/Sonderverbrauch,
  Messseite und gegebenenfalls geschätzte Eingangsverluste weiter unterscheiden.
- Eine **eigene Akkubezeichnung** als optionale Zuordnung zum Vorgang ermöglichen,
  falls ein bestimmter Modellbauakku wiedererkannt werden soll. Der aktuelle
  Decoder liefert Laderzustand und Akku-Messwerte, aber keine verifizierte
  eindeutige Kennung des angeschlossenen Akkupacks. Ladername, gleiche Spannung
  oder gleiche Zellenzahl dürfen nicht als sichere Pack-Identität ausgegeben werden.
- Für die reine automatische Mengen-/Zeiterfassung keine zusätzliche manuelle
  Eingabe derselben Ladung verlangen. Eigene Bezeichnung/Zuordnung ist eine
  Ergänzung, keine Voraussetzung für das Erhalten beobachteter Werte. Unbekanntes
  Ladeziel offen benennen statt einen konkreten Akku zu erfinden.
- Zugeordnete Bezeichnungen und Korrekturen dauerhaft mit nachvollziehbarem Bezug
  zum Vorgang speichern, in der Darstellung und Sicherung erhalten und nicht mit
  einem neuen aktuellen Profilnamen rückwirkend alle alten Ziele umbenennen.
  Originalmesswerte und belegte Energie unverändert erhalten.
- Fehlender Beginn, unbekanntes Ende und Messlücken sichtbar lassen. Beobachtete
  Teilenergie als solche zeigen; laufende oder nur teilweise aufgezeichnete
  Ladungen nicht als vollständig abgeschlossen ausgeben.
- Nach Lader und Zeitraum filtern; passende Summen für die ausgewählte Ansicht
  können ergänzt werden. Gegensätzliche Energierichtungen getrennt ausweisen
  statt Verbrauch und externe Ladung als unbeschriftete Menge zusammenzurechnen.

Diese Präzisierung ergänzt die bereits gesammelte Reparatur des Journalaufrufs
und die automatische 608PD-Verbuchung; sie ist noch nicht implementiert.
Zusätzlich prüfen: klare Ziel-/Laderunterscheidung, optionale Akkubezeichnung,
unbekannte Pack-Identität, historische Zuordnung und Korrekturen, Wh/mAh-Einheiten,
zeitlich unvollständige Einträge und getrennte Summen beider Richtungen.

### Prüfbedarf und Stand

Den echten Einstieg Ende-zu-Ende mit bestätigendem Datenpartner prüfen,
zusätzlich leere Historie, ausgewählter Lader ohne Vorgänge, „Alle Lader“,
vorhandene Historie ohne Live-Bluetooth, offline mit/ohne Cache, alte Zentrale,
verzögerte Antwort, Fehler/Timeout, Fokuswechsel, Schließen/Wiederöffnen und
Wechsel zwischen Modellbaubereich und eigenem Dashboard. Native Rohdatenerhalt
und Viewer-/Standalone-Verhalten getrennt prüfen.

Bisher sind Quellpfad und mögliche Prüfpunkte untersucht. Es gibt noch keine
reproduzierte konkrete Ursache am Gerät und keine veröffentlichte Reparatur
für diese neue Rückmeldung; keine entsprechenden Laufzeit-/Hardwaretests behaupten.

## Tageswetter-Kachel: Temperatur und vollständigeres Wetter · 28.11.2026

Tim möchte in der bestehenden Tageswetter-/Solarvorschau, die er als
14-Tage-Wetterkachel bezeichnet, neben Sonneneinstrahlung auch Temperaturen und
weitere Wetterinformationen auf einen Blick sehen. Die neue Wochenkachel ersetzt
diese Erweiterung der vorhandenen Tageskachel nicht.

### Geprüfter vorhandener Stand

`WeatherClient` fordert für die reguläre Vorschau bereits
`temperature_2m_mean`, `temperature_2m_min` und `temperature_2m_max` an.
`timeline()` speichert sie in den Tagesgrundlagen als `temperature`,
`temperatureMin` und `temperatureMax`, einschließlich gültiger negativer
Temperaturen und ausdrücklich fehlender Werte.

Die kompakte Tageskarte in `solar-ui.js` zeigt derzeit Datum, Wettersymbol,
Sonnenstunden und Solar-/Akku-/Extrasbalken, aber keine Temperaturzeile.
Die reguläre Abfrage unterstützt im aktuellen Stand bis zu 16 Tage; die
Bezeichnung im Gespräch ist kein Auftrag, einen vorhandenen längeren
Vorhersagehorizont ungefragt zu verkürzen.

### Gewünschte Darstellung und Datenweg

- **Temperaturminimum und -maximum in °C direkt je Tageskarte** sichtbar machen,
  beispielsweise „−2 / 5 °C“ als neutrales Darstellungsbeispiel. Vorhandener
  Tagesmittelwert kann in Details ergänzt werden. Damit die Temperaturen erkennbar
  sind, soll dafür kein zusätzlicher Umweg über Einstellungen oder Tagesdetails
  erforderlich sein.
- Wetterzustand mit passenden Sonne-/Wolken-/Regen-/Schneesymbolen erhalten
  beziehungsweise ergänzen. Bewölkungsgrad, sofern verfügbar, mit eigener
  Prozentangabe/Skala nachvollziehbar machen. Aus Sonnenstunden oder Einstrahlung
  allein keine genaue Bewölkung erfinden.
- **Niederschlag** mit Menge in mm/Tag und gegebenenfalls separat benannter
  Wahrscheinlichkeit in % ergänzen; Menge und Wahrscheinlichkeit nicht
  austauschbar verwenden.
- **Wind** mit Geschwindigkeit und, sofern verfügbar, Böen samt Einheit
  ergänzen. Hauptangaben übersichtlich halten, weitere Einzelwerte in der
  Tagesdetailansicht zugänglich machen.
- Sonnenstunden, erwarteten Solarertrag, tatsächlichen beziehungsweise
  prognostizierten Akkustand und „Mit Extras“ erhalten. Neue Wetterzeilen dürfen
  eigene bestehende Kachelgrößen, Layouts oder Farben nicht ungefragt ersetzen.
- Für schmale Kacheln und große Schrift eine lesbare kompakte Darstellung
  vorsehen; über den vorhandenen Editor passende sichtbare Bestandteile
  einstellbar machen. Tageskarten bleiben horizontal wischbar und antippbar.
  Werte und Symbole dürfen sich nicht überlagern.
- Vorhandene Temperaturgrundlagen wiederverwenden. Zusätzlich erforderliche
  Niederschlags-/Bewölkungs-/Windfelder anhand des tatsächlichen API-Angebots
  abrufen, validieren, speichern und bis auf Anzeigehandys übertragen. Ein
  angeforderter Wert allein ist noch kein gespeicherter oder angezeigter Wert.
  Wetterort, Zeitgrenzen und Datenstand der übrigen Vorschau beibehalten.
- Fehlende Größen als unbekannt behandeln, gültige null und negative Temperaturen
  korrekt zeigen. Wetterwerte verschiedener Zeitstände/Orte nicht unbemerkt
  vermischen. Alte gespeicherte Werte eindeutig kennzeichnen.
- Gemeinsame Tagesgrundlagen mit Modellmix, Gas-Wetterbedarf, Wochenaggregation
  und Details konsistent nutzen. Die zusätzliche Darstellung löst keine
  vollständige Neuberechnung aller Lernmodelle bei jedem Öffnen aus.
  Tatsächliche Historie und Prognose weiterhin unterscheiden.

### Einzeln wählbare Inhalte in Tages- und Wochenvorschau

Tim präzisiert am 28.11.2026: In beiden Vorschauen soll er selbst auswählen
können, ob er Temperatur, Temperaturminimum/-maximum, Niederschlag und weitere
Wetterangaben sehen möchte. Die Auswahl ist ausdrücklich Teil der geplanten
Erweiterung, keine Behauptung über den derzeit veröffentlichten Funktionsumfang.

- Über den gemeinsamen Kacheleditor beziehungsweise **Wetterkachel bearbeiten**
  **jede einzelne Wetter-/Energieangabe mit eigenem An-/Aus-Schalter** anbieten.
  Tims erneute Präzisierung vom 28.11.2026: kein gemeinsamer Schalter für
  Wettersymbol und Bewölkungsgrad, ebenso kein gemeinsamer Schalter für Wind und
  Böen. Dasselbe Prinzip gilt für alle anderen Angaben.

| Einzeln wählbarer Bestandteil | Eigener Schalter |
|---|---|
| Wetter-/Bewölkungssymbol | Ja |
| Bewölkungsgrad in % | Ja, unabhängig vom Symbol |
| Temperaturmittel | Ja |
| Temperaturminimum | Ja |
| Temperaturmaximum | Ja |
| Niederschlagsmenge | Ja |
| Niederschlagswahrscheinlichkeit, soweit unterstützt | Ja, unabhängig von der Menge |
| Windgeschwindigkeit | Ja |
| Böengeschwindigkeit, soweit unterstützt | Ja, unabhängig vom Windwert |
| Sonnenstunden | Ja |
| Sonneneinstrahlung, soweit für die Ansicht verfügbar | Ja |
| Solarertrag, soweit für die Ansicht verfügbar | Ja |
| Akkustand/-balken, soweit für die Ansicht verfügbar | Ja |
| „Mit Extras“-Akkustand/-balken, soweit für die Ansicht verfügbar | Ja, unabhängig vom normalen Akkustand |

- Rein optische Kategorien in der Bearbeitung sind möglich, dürfen aber keine
  Auswahlkopplung erzwingen. Ein einzelner Schalter verändert nur seinen
  Bestandteil. Symbol ohne Bewölkungsgrad und Bewölkungsgrad ohne Symbol müssen
  ebenso möglich sein wie Wind ohne Böen und Böen ohne Wind.
- Werte, Beschriftung/Einheit und ihre zugehörige grafische Darstellung passend
  zum einzelnen gewählten Bestandteil behandeln. Keine versteckte Kopplung an
  ein anderes Datenfeld oder automatisches Wiedereinschalten ausgeblendeter
  Angaben beim Umschalten, Neuladen oder Wechsel der Ansicht.
- So sind nur ein Temperaturwert, nur Min/Max oder alle drei Angaben möglich.
  Die zugehörigen grafischen Elemente/Skalen sollen der Auswahl folgen.
  Einzelne Werte bleiben in Details zugänglich, soweit passende Daten vorliegen.
- Auswahl **je Kachelinstanz beziehungsweise Vorschau** dauerhaft gerätelokal
  speichern. Tages- und Wochenansicht sowie unterschiedliche eigene Dashboards
  können bewusst verschiedene Inhalte zeigen. Eine Auswahländerung darf nicht
  still andere Wetterkacheln oder die Darstellung auf einem anderen Handy ändern.
- Bestehende eigene Layouts und bewusste Einstellungen bei Migration erhalten.
  Komponentenwahl in die vorhandene Sicherung/gezielte Übernahme der Darstellung
  aufnehmen; Größen- und Farbwahl bleiben erhalten.
- Nur tatsächlich unterstützte Angaben anbieten beziehungsweise bei fehlenden
  Grundlagen mit verständlichem Hinweis offen lassen. Eine angekreuzte Option
  erzeugt keine Wetterdaten. Nicht verfügbare Bewölkung, Wahrscheinlichkeit oder
  Wochenextreme nicht mit null oder erfundenen Werten ersetzen.
- Für Wochen die Bedeutung präzise beschriften: Temperaturmittel aus den
  abgedeckten Tagesgrundlagen; Minimum/Maximum nur aus geeigneten tatsächlich
  verfügbaren Tages-/Intervallwerten, nicht aus einem einzigen Wochenmittel
  erfinden. Temperatur-Extrema sind kein statistisches Unsicherheitsband.
  Regeln für Teilwochen, Niederschlagsmittel/-summe und Modellabdeckung gelten weiter.
- Eine Niederschlagswahrscheinlichkeit für einen Tag nicht ungeprüft als
  Wahrscheinlichkeit für die gesamte Kalenderwoche ausgeben. Unterschiedliche
  Wind-/Böen- und Niederschlagsgrößen samt Einheit verständlich benennen.
- Auswahl betrifft die Darstellung. Erforderliche Grundlagen für Prognosen und
  Lernen nicht beim Ausblenden löschen oder ihre Rechenbedeutung verändern.
  Keine zusätzlichen kompletten Netz-/Lernläufe beim einfachen Umschalten.
- Auch bei reduzierter Anzeige bleiben Datenstand, fehlende/alte Grundlagen und
  erhöhte Unsicherheit der Langfristvorschau nachvollziehbar. Ausgewählte Inhalte
  müssen sich an Kachelbreite und Schriftgröße ohne Überlagerung anpassen.

Zusätzlich prüfen: alle vier An-/Aus-Kombinationen für Symbol/Bewölkungsgrad,
Wind/Böen und Niederschlagsmenge/-wahrscheinlichkeit; sämtliche Kombinationen
von Mittel/Min/Max; unabhängige Energieangaben; kein Schalter verändert ein anderes
Feld; unabhängige Tages-/Wochen- und Dashboardauswahl; Speicherung/Wiederanlauf
und Sicherung ohne ungewolltes Wiedereinschalten;
fehlende Felder oder reine Wochenmittel; unveränderte Daten-/Lernbasis;
kleine Kachel, große Schrift, Farb-/Layoutbestand und zugängliche Bearbeitung.

### Prüfbedarf und Stand

Negative/null/fehlende Temperaturen; Min/Max und Mittelwert; erhaltene Energie-
und Akkubalken; Regenmenge versus Wahrscheinlichkeit; Wind und Böen; fehlende
Bewölkung; Datenweg Zentrale → Anzeige und eigenständig; unveränderter Wetterort
und vorhandener Horizont; gespeicherte Daten/Offlinefall; Wetterkachel in eigenen
Dashboards, schmale/breite Ansicht, große Schrift, Komponentenwahl und bestehende
Farben/Layouts. Noch keine Umsetzung, neue APK oder entsprechende Geräteprüfung.

## VPN und lokaler Zugriff auf die Zentrale · 28.11.2026

Tim bestätigt am 28.11.2026 nach dem Gegencheck, dass der Zugriff tatsächlich
am aktiven VPN hängt, und fragt nach einer Lösung innerhalb von AutarPie.
Das ist eine bestätigte Nutzerbeobachtung der Abhängigkeit, noch kein Nachweis
einer bestimmten VPN-App, Android-Richtlinie oder internen Routingursache.

### Geprüfter technischer Stand

- `LanSync.addresses()` sammelt derzeit passende private IPv4-Adressen aller
  aktiven, nicht als Loopback markierten Schnittstellen. Eine gezielte Trennung
  anhand von Android-Netzwerkfähigkeiten zwischen physischem LAN und VPN ist in
  diesem Pfad nicht vorhanden.
- `LanSync.request()` verwendet unverbundene gewöhnliche `Socket`-Instanzen und
  verbindet diese mit gespeicherten beziehungsweise gefundenen lokalen Gegenstellen.
  Im gelesenen Pfad erfolgt keine explizite Bindung an ein physisches `Network`.
- Android bietet `Network.bindSocket()` beziehungsweise eine netzgebundene
  `SocketFactory`. Damit können einzelne Verbindungen einen gezielten Netzweg
  verwenden, ohne alle Verbindungen des Prozesses umzubinden.
- Das gilt unter den Regeln des aktiven VPNs: Der VPN-Dienst muss ein Umgehen
  zulassen; bei „Verbindungen ohne VPN blockieren“ sind entsprechende Verbindungen
  weiterhin gesperrt. AutarPie kann weder die Konfiguration einer fremden
  VPN-App selbst ändern noch deren Richtlinien durch eine eigene Einstellung
  garantiert außer Kraft setzen.

### Gewünschte Verbesserung und Grenzen

- Eine geeignete automatische lokale Netzführung prüfen, gegebenenfalls mit
  verständlicher Option **„Lokale Zentrale über WLAN/Hotspot bevorzugen“**.
  Im aktuellen veröffentlichten Stand keinen bereits vorhandenen solchen
  Schalter behaupten. Einen erfolgreichen Zugriff mit jedem VPN nicht versprechen.
- Für den verschlüsselten lokalen Anlagenverbund das tatsächlich geeignete
  erreichbare Netz beziehungsweise die passende lokale Route zur gekoppelten
  Gegenstelle bestimmen. VPN- und Mobilfunkadressen nicht allein wegen eines
  privaten IPv4-Präfixes als Wohnwagen-LAN behandeln. Bestehende echte LAN-
  Verbindungen und direkte Nutzung ohne VPN erhalten.
- Wenn ein passendes zugängliches physisches Android-`Network` vorliegt und die
  Richtlinien es zulassen, ausschließlich die betreffenden LAN-Sockets **vor dem
  Verbinden** daran binden. Keine globale Prozessbindung, die zusätzlich Wetter-
  oder andere Internetabfragen am VPN vorbeiführt. Vorhandene Kopplungsprüfung,
  Verschlüsselung, Quellenzuordnung und Befehlsbestätigung erhalten.
- **Hotspot-Anbieter und WLAN-Teilnehmer getrennt prüfen:** Bei Tim kann das S20
  selbst den Hotspot bereitstellen, während das G5 die Zentrale ist. Das
  Hotspot-Netz ist nicht pauschal mit einem gewöhnlichen WLAN-Client-`Network`
  gleichzusetzen. Fehlendes `TRANSPORT_WIFI` im zugänglichen Netzwerkangebot
  darf deshalb nicht ungeprüft „kein lokales Netz“ bedeuten. Tatsächlich nutzbare
  Wege und Einschränkungen auf den beteiligten Android-Versionen prüfen.
- Netzwerk-/VPN-Wechsel und geänderte Hotspot-Adressen ohne Löschen der Kopplung
  behandeln. Betroffene Verbindungen gezielt erneuern, gespeicherte Messwerte
  und Historie mit ihrem Stand weiter anzeigen. Fehler- oder Übergangszeiten
  sind keine aktuellen Livewerte.
- Aktives VPN und tatsächlich beobachtete Verbindungsfehler nachvollziehbar
  anzeigen. Eine bloß erkannte VPN-Verbindung beweist noch keine Blockade.
  Bei fehlendem geeigneten Netz, verweigerter Bindung oder fortbestehender
  Sperre konkrete Hinweise geben; keine dauerhaft leere Ansicht oder
  fälschliche Erfolgsanzeige.
- Wenn Android beziehungsweise das VPN den lokalen Zugriff sperrt, auf eine
  erlaubte Konfiguration in der VPN-App verweisen: lokale Netzwerkfreigabe
  oder eine passende App-Ausnahme, soweit angeboten. Androids Einstellung
  „Verbindungen ohne VPN blockieren“ kann auch Ausnahmen weiterhin verhindern.
  Die genaue Anleitung hängt von der tatsächlich verwendeten VPN-App ab.
- Keine automatische Abschaltung/Ersetzung des fremden VPNs, keine pauschale
  Ausnahme des gesamten Internetverkehrs und kein eigener VPN-Dienst als
  vermeintlicher universeller Ausweg. Bluetooth-Erfassung bleibt ein anderer
  Datenweg und wird durch eine lokale Routingkorrektur nicht neu eingerichtet.
- Die mögliche Verbindung zum ebenfalls gemeldeten leeren Journalaufruf prüfen.
  Aus dem VPN-Gegencheck nicht ohne erneuten Ende-zu-Ende-Test ableiten, dass
  damit der separate Journalfehler bereits behoben oder bewiesen sei.

### Prüfbedarf und Stand

VPN aus/an; geeignetes physisches Netz mit erlaubtem Bypass; VPN ohne Bypass;
Android-Sperre für Verkehr außerhalb des VPNs; VPN mit LAN-Freigabe oder
App-Ausnahme; kein physisches Netz; konkurrierende private VPN-/LAN-Adressen;
WLAN-Client und Hotspot-Anbieter als Anzeige/Zentrale; Netzwechsel während
Abruf oder Steuerauftrag; Timeout und gespeicherter Offline-Stand; unveränderte
Internetroute, Kopplung und Rohdaten. Konkreten VPN-Anbieter und reale Geräte
für eine spätere praktische Kompatibilitätsprüfung berücksichtigen.

Es wurden Quellpfad und Android-Dokumentation geprüft. Noch kein Produktivcode
für diese Verbesserung geändert, keine entsprechende APK gebaut und keine
VPN-/Hardwaretests am G5/S20/S10 durchgeführt.

Primärquellen:
[Android: VPN, Bypass und blockierte Verbindungen](https://developer.android.com/develop/connectivity/vpn),
[Android: Network.bindSocket / SocketFactory](https://developer.android.com/reference/android/net/Network).

## Ortslücken bei stationärer Zentrale und verlorene Wetterzuordnung · 28.11.2026

Tim meldet wiederholt neue Ortsbestätigungen, obwohl das Zentralhandy
ununterbrochen im Wohnwagen am selben Stellplatz bleibt. Bestätigungen desselben
Ortes sind vorhanden; trotzdem erscheint erneut eine Ortslücke und die Gasansicht
meldet ein gelerntes Wettermodell, aber eine Prognose ohne Wetterkorrektur.
Persönliche Ortsnamen, Koordinaten, Uhrzeiten und Bildschirmdaten nicht als
öffentliche Prüfartefakte übernehmen.

### Im aktuellen Quellstand belegter Ablauf

- `SupplyLocationRecorder.tick()` versucht während laufender Aufzeichnung etwa
  alle 15 Minuten eine Standortbestimmung. Ein zwischengespeicherter Messwert
  wird nur bis fünf Minuten Alter akzeptiert; für einen neuen Fix läuft die
  Anfrage höchstens 25 Sekunden. Die Genauigkeitsgrenze beträgt 2 km.
- `SupplyLocations.VALID` setzt einen GPS-Aufenthalt auf nur 30 Minuten.
  Danach liefert `current()` im GPS-Modus einen leeren aktuellen Ort.
  `supplies-travel.js.route()` bildet abgelaufene Zeiträume als unbekannt ab;
  ab insgesamt 15 Minuten unbekannter Zeit können neue Rückfragen entstehen.
- `confirmStay` speichert einen abgeschlossenen vergangenen Zeitraum.
  `applyStays()` ergänzt dessen Lücken, verlängert diese Bestätigung aber nicht
  in die Zukunft und macht sie nicht zum aktuellen Wetterort.
- `SuppliesStore.snapshot()` entfernt die ausgegebene Vorhersage, wenn deren
  Ortskennung nicht mehr zu `current()` passt. `SuppliesWeather.refresh()`
  fordert ohne aktuellen Ort keine neue örtliche Vorschau an. Damit kann eine
  reine GPS-Empfangslücke zusätzlich die Wetterkorrektur der Gasprognose blockieren.
  Das bereits gelernte Verbrauchsmodell ist davon zu unterscheiden.
- Die Screenshots belegen ausbleibende frische Standorte und wiederkehrende
  Bestätigungen. Ob am realen Gerät Empfang, Standortanbieter, Android-Zugriff,
  Dienstlaufzeit oder ein anderer Fehler die neuen Fixes verhindert, ist damit
  noch nicht nachgewiesen. Keine bestimmte Berechtigungsänderung als bewiesene
  Ursache ausgeben.

### Vorgabe: kurze Aussetzer tolerieren, nur erhebliche Lücken nachfragen

Tims Vorgabe vom 28.11.2026: Nicht jeder GPS-Aussetzer soll eine Bestätigung
verlangen. Für eine fehlende Aufzeichnung von ungefähr einer Stunde soll
AutarPie den plausiblen Aufenthalt weiter gelten lassen und damit rechnen.
Als konkrete Planung **bis einschließlich 60 Minuten ohne widersprechende
Belege keine Rückfrage** vorsehen. Gleicher Ort vor und nach der Empfangslücke
stützt die automatische Überbrückung; eine zusätzliche Eingabe „Ich bleibe hier“
ist dafür keine Voraussetzung.

Nur größere oder widersprüchliche Lücken mit erheblicher Unsicherheit der
Orts-/Wetterzuordnung sollen eine Frage **„Warst du weiterhin hier?“** erhalten.
Auch dann mit der plausiblen Annahme vorläufig weiterrechnen; die Nachfrage
blockiert weder Wetterzuordnung noch Berechnung. Nicht bereits beim kleinsten
Überschreiten der Toleranz immer neue einzelne Fragen erzeugen: relevante
zusammenhängende Zeiträume zusammenfassen und vorhandene Belege berücksichtigen.

**Ja** bestätigt den angenommenen Ort und Zeitraum.
**Nein** erlaubt die Korrektur des vorausgefüllten Ortes beziehungsweise
Zeitraums; die betroffenen Wettergrundlagen und Ergebnisse werden anschließend
gezielt angepasst. Keine Antwort ist keine ausdrückliche Bestätigung,
die vorläufige Rechnung bleibt aber verwendbar und als Annahme erkennbar.
Kurze tolerierte Aussetzer benötigen diese Frage nicht.

Tim hat die aktuelle Nutzung vorläufig auf einen manuellen Wetterort
umgestellt. Das ist ein Bedienbehelf, keine bereits veröffentlichte automatische
Lückenüberbrückung oder neue Bestätigungslogik.

### Verbesserung und Erhalt der Datenqualität

- Den letzten geeigneten GPS-Ort mit dem nächsten geeigneten GPS-Ort vergleichen.
  Wenn beide demselben Wetterort entsprechen und keine widersprechenden
  Aufzeichnungen oder ausdrücklichen Ortskorrekturen vorhanden sind, die
  dazwischen fehlende Ortszeit automatisch diesem Ort zuordnen.
  Normale GPS-Streuung berücksichtigen; keine exakte Koordinatengleichheit fordern.
- Die Toleranz auf den Abstand geeigneter echter Standortmessungen
  beziehungsweise bei noch offener Lücke auf die Zeit seit dem letzten
  geeigneten Fix beziehen. Nicht zusätzlich die bisherige 30-Minuten-Gültigkeit
  vor die 60-Minuten-Toleranz addieren. Neustart setzt die Lückendauer nicht zurück.
  Einzelne kurze Aussetzer mit dazwischenliegenden passenden frischen Messungen
  nicht allein durch Aufsummieren zu einer erheblichen Lücke erklären.
- Eine Stunde ist eine praktische Toleranz für Ortsannahmen, kein Nachweis
  unveränderten Wetters oder eines sicher unbewegten Wohnwagens. Tatsächliche
  widersprechende Ortsbelege beziehungsweise Nutzerkorrekturen behalten auch
  innerhalb kurzer Zeit Vorrang. Beim neuen Ort dessen passende Wettergrundlage
  verwenden; keine Fahrt- oder Wetterwerte für den unbekannten Übergang erfinden.
- Diese Zuordnung dauerhaft als **„Aufenthalt am gleichen Ort angenommen“**
  mit Bezug auf die beiden echten Messzeitpunkte speichern. Originale GPS-Fixes
  und ihre Zeitstempel erhalten; die Überbrückung nicht als durchgehende
  GPS-Messung oder neue ausdrückliche Nutzerbestätigung ausgeben.
  Eine unbeobachtete Abfahrt und Rückkehr lässt sich aus gleichen Endorten
  nicht ausschließen; diese verbleibende Unsicherheit gehört zur Annahme.
- Bei abweichendem neuen Ort bleibt der tatsächliche Wechselzeitpunkt in einer
  Empfangslücke unbekannt. Keinen Fahrtbeginn oder Zwischenstopp erfinden;
  dafür den vorhandenen Ortsbestätiger mit vorausgefülltem Zeitraum verwenden.
  Tatsächliche GPS-Belege und bewusste Korrekturen haben Vorrang. Später neu
  verfügbare widersprechende Belege müssen die abgeleitete Brücke korrigieren.
- Die bestehende Ja-/Nein-Frage für relevante größere oder widersprüchliche
  Lücken auch nach vorläufiger Ortszuordnung anbieten. Solche Abschnitte dürfen
  nicht allein wegen ihrer angenommenen Ortszuordnung aus der Fragenliste
  verschwinden. Kurze tolerierte Aussetzer dagegen ohne Nachfrage behandeln.
  Bei tatsächlich angebotener Frage Zeitraum, angenommenen Ort und Status
  **„Aufenthalt angenommen · Bestätigung offen“** verständlich zeigen;
  sonst den angenommenen Aufenthalt ohne irreführende offene Pflichtbestätigung.
  Frage und Berechnung müssen dieselbe gespeicherte Grundlage verwenden.
- **Ja:** den betroffenen angenommenen Aufenthalt nach erfolgreicher Speicherung
  als bestätigt behandeln. Eine bloße Bestätigung unveränderter fachlicher
  Grundlagen benötigt keine vollständige Neuberechnung aller Modelle.
  **Nein:** Ort und Zeitraum vorausfüllen und korrigieren lassen; nach erfolgreicher
  Speicherung die geänderten Abschnitte mit dem tatsächlichen Ortswetter verbinden,
  nötige Wetterlücken gezielt nachladen und abhängige Verbrauchs-, Vorrats-,
  Bedarfs- und Reichweitenwerte sowie gegebenenfalls betroffene Lernstände
  berichtigen. Historische GPS-Rohdaten bleiben erhalten.
- Annahme, offene Frage, Bestätigung und Korrektur gemeinsam auf der Zentrale
  speichern und synchronisieren. Auswertung und Lernen bleiben auf Anzeigen
  beziehungsweise im eigenständigen Betrieb. Bei Speicherausfall keinen
  vermeintlich bestätigten oder korrigierten Zustand zeigen; Neustart und
  erneuter Abgleich dürfen bestätigte Fragen nicht wieder aufrollen.
- Bereits gespeicherte passende Lücken ebenfalls gezielt prüfen. Wiederholter
  Empfang derselben Punkte darf keine doppelten Überbrückungen oder Bestätigungen
  erzeugen. Bestätigte Aufenthalte, Rohdaten und Korrekturen erhalten.
- Vor der nächsten Messung den letzten Wetterort als vorläufige Aufenthaltsannahme
  weiterverwenden können, mit tatsächlichem Alter des letzten GPS-Fixes.
  Ein veralteter Fix allein darf den Wetterort und die vorhandene örtliche
  Vorschau nicht pauschal leeren. Bei neuem abweichendem Ort die künftige
  Vorhersage gezielt umstellen und unsichere vergangene Ortszeiten getrennt halten.
- Frische GPS-Messung, letzter bekannter Ort, automatisch angenommener Aufenthalt,
  ausdrücklich bestätigter Aufenthalt, fehlende historische Ortszeit und fehlende
  Wetterdaten nachvollziehbar auseinanderhalten. Eine Ortsannahme erzeugt
  keine fehlenden Wetterstunden und keine unabhängige GPS-Abdeckung.
- Aktive Annahme und abgeleitete Brücken auf der Zentrale dauerhaft speichern
  und an Anzeigen übertragen; Neustarts nicht als Ortswechsel behandeln.
  Historisches Wetter und gespeicherte Faktoren wiederverwenden; nur betroffene
  Zeiträume nachfordern beziehungsweise korrigieren. Gas-Untergrenze erhalten.
- Vorläufiger Bedienweg: manuellen Wetterort wählen und unter
  **Gas und Wasser → Einstellen** die Option
  **„Wetterort auf Reisen per GPS nachführen“** ausschalten. Das gilt für
  künftige Ortszuordnung; alte Lücken werden dadurch nicht rückwirkend belegt.
  Solange die Nachführung ausgeschaltet ist, bleibt sie auch bei wieder besserem
  GPS-Empfang aus. Vor einer Reise wieder einschalten beziehungsweise Ort ändern.

### Prüfung und Stand

Kurze Aussetzer unter und genau 60 Minuten ohne Rückfrage; knapp längere und
erheblich längere Lücken mit passender Relevanzbewertung; mehrere einzelne
Kurzlücken ohne künstliche Aufsummierung; Neustart ohne zurückgesetzte Toleranz;
widersprechende Orte auch innerhalb einer Stunde; zusammengefasste Fragen
für größere relevante Zeiträume;
Vorläufige Rechnung bei offener Nachfrage und ausbleibender Antwort; Ja ohne
inhaltliche Änderung; Nein mit korrigiertem Ort/Zeitraum und gezielter Anpassung
der betroffenen Wetter-/Verbrauchs-/Vorrats-/Bedarfs-/Reichweiten-/Lernergebnisse;
Speicherausfall, Wiederanlauf und Abgleich der Fragenzustände;
gleicher Ort vor und nach kurzen/längeren Lücken mit automatischer Überbrückung;
GPS-Streuung, fehlender zweiter Fix und neuer abweichender Ort; bereits gespeicherte
Lücken und wiederholte Verarbeitung ohne Duplikate; erhaltene Nutzerbestätigungen;
Neustart; nachgewiesene Abfahrt/Rückkehr und widersprechende spätere Belege;
Zeitraumkorrektur und Entfernung; Zentrale → Anzeige und eigenständig;
gespeicherte Vorhersage bei altem GPS, tatsächlicher Wetterausfall und fehlende
Ortszuordnung getrennt; erhaltenes Modell, Gas-Untergrenze und gezieltes Nachladen.

Quellpfade gelesen und mit den Rückmeldungen abgeglichen. Noch keine Produktiv-
codeänderung, neue APK oder Geräteprüfung. Der neue Punkt gehört zur gemeinsamen
Umfangsauswahl vor dem nächsten Update.

## Verbindliche Ortsregeln und kleine Wetterlücken · Präzisierung 30.11.2026

Aus dem anderen AutarPie-Projektchat wurden am 30.11.2026 folgende spätere
Festlegungen übernommen. Sie haben Vorrang vor früheren Aussagen über das
zeitliche Verwerfen eines bereits bestätigten aktuellen Wetterstandorts.

### Bestätigter Standort hat kein Verfallsdatum

- Ein bestätigter aktueller Standort bleibt **zeitlich unbegrenzt aktiv,
  bis ein anderer Standort bestätigt wird**. Ein alter GPS-Zeitstempel,
  Neustart oder fehlgeschlagener Abruf macht diese Ortsbestätigung nicht ungültig.
- Neue oder abweichende GPS-Daten sind mögliche Wechselhinweise. Sie dürfen
  die ausdrückliche Bestätigung nicht durch eine kurze Gültigkeitsfrist ersetzen.
  Messzeitpunkt, tatsächliche Messung, angenommener Aufenthalt und bestätigter
  Wetterort bleiben unterscheidbar. Originale GPS-Aufzeichnungen erhalten.
- Einen einstellbaren Toleranzradius vorsehen; **10 km ist der vorgeschlagene
  Anfangswert**, keine heute bereits aktive Einstellung. Innerhalb des Radius
  keine Rückfrage, bisherigen Wetterstandort beibehalten. Größere Abweichungen
  als möglichen Wechsel zur Bestätigung anbieten.
- Bei bestätigtem Wechsel passende neue Wettergrundlagen und Prognosen verwenden.
  Lernstände, ursprüngliche Messungen und historische Aufstellungen bleiben
  erhalten. Kein Zurücksetzen der Solarparameter durch bloße Wetterortänderung.
- Die ältere Kurzlückentoleranz von ungefähr einer Stunde bleibt für nicht
  anderweitig bestätigte beziehungsweise historische Empfangslücken relevant.
  Sie ist **kein Ablaufdatum eines bestätigten aktuellen Orts**. Vorläufige
  Annahmen dürfen weiter berechnet und bei tatsächlichem Korrekturbedarf
  mit der bestehenden Ja-/Nein-Frage berichtigt werden.

### Zentrale fragt ausdrücklich freigegebene Anzeigen nach frischer Position

- Ausschließlich **auf Anforderung der Zentrale** und über den lokalen
  Anlagenverbund darf ein dafür ausdrücklich freigegebenes Anzeigehandy
  eine aktuelle Standortmessung liefern. Kein dauerhaftes oder ungefragtes
  Standorttracking der Anzeigen einführen.
- Nur tatsächlich frisch für die Anfrage gemessene Positionen akzeptieren,
  keine zwischengespeicherten alten Handypositionen. Anfragebezug, Messzeitpunkt,
  Alter und Genauigkeit nachvollziehbar prüfen; eine erst jetzt empfangene
  Antwort ist nicht automatisch eine frische Messung.
- Freigabe und erreichbare Unterstützung je Anzeige berücksichtigen.
  Android-Berechtigungen, Hintergrund-/Vordergrundverhalten und Timeout sind
  noch technisch und an den beteiligten Geräten zu prüfen; konkrete bereits
  vorhandene Berechtigungsdialoge nicht behaupten.
- Bei fehlender Freigabe, fehlgeschlagener Messung, unzureichender Qualität,
  Offlinebetrieb oder Zeitüberschreitung den bestätigten Standort beibehalten.
  Eine Handyposition ist ein Vorschlag nach den Orts-/Radiusregeln, keine
  ungeprüfte Bestätigung des tatsächlichen Wohnwagenstandorts.

### Kleine Wetterlücken dürfen eine brauchbare Prognose nicht blockieren

- Neue Rückmeldung: Wettergrundlagen werden trotz vorhandener Daten erneut als
  unvollständig bewertet; „Wetter ergänzen“ hilft nicht zuverlässig und die
  Gasprognose fällt auf einen Ersatzwert zurück.
- Kleine fehlende Zeitanteile sollen eine ansonsten geeignete Wettergrundlage
  beziehungsweise ein bestehendes gelerntes Modell nicht pauschal unbrauchbar
  machen. Die genannte Größenordnung von etwa 0,1 Stunden ist ein Fehlerbeispiel,
  kein allgemeiner zulässiger Nullverbrauch und kein Zeitfenster für GPS-Frische.
- **95 % Abdeckung war ein vorgeschlagener Richtwert**, keine abschließend
  festgelegte universelle Grenze. Lage und Dauer der Lücken sowie Verwendbarkeit
  für die konkrete Rechnung prüfen; fehlende Werte weiter kennzeichnen.
  Historische Lerngrundlage, neue Prognoseabdeckung und aktueller Wetterort
  getrennt bewerten.
- Vorhandene geeignete Faktoren und Ergebnisse weiterverwenden. Fehlende
  Wetterstunden gezielt ergänzen; vertretbare Überbrückungen als Schätzung
  ausweisen und Unsicherheit berücksichtigen. Keine fehlenden Wetterwerte als
  null setzen oder vollständig gemessen nennen.
- Fachlich relevante Änderungen nach bestätigter Orts-/Wetterkorrektur nur für
  betroffene Zeiträume nachführen. Kleine Lücken nicht als Anlass verwenden,
  die gesamte Mess- oder Lernhistorie erneut auszuwerten.

### Prüfbedarf und Status

Bestätigung über Neustart und beliebig lange Empfangspause erhalten;
kleine/größere Abweichung an der eingestellten Radiusgrenze; bestätigter Wechsel;
rohe GPS-Historie und Wetterort sauber unterscheiden; freigegebene/verweigerte
Anzeige, nur auf Anforderung, frische/alte/ungenaue Antwort und Timeout;
kleine Wetterlücken gegenüber tatsächlich unzureichender Lerngrundlage;
erhaltene Faktoren, passender Wetterabruf und konsistente Gasbedarfs-/Reichweitenwerte.

Die ergänzten Festlegungen sind gesammelt, noch nicht implementiert.
Keine neue APK gebaut oder veröffentlicht.

## Wetterort-/Winkeländerung entzieht der Vorschau ihre Grundlagen · 29.11.2026

### Bestätigter Praxisbefund

Nach dem empfohlenen Wechsel von GPS auf einen manuellen Wetterort fehlen
Solarertrag, Bilanz und Akkuvorschau. GPS wieder einzuschalten und die Anzeige
neu zu starten stellt sie nicht wieder her. Tim meldet anschließend:
Nach dem erneuten korrekten Einstellen der Aufstellung funktioniert die Vorschau
wieder. Die Empfehlung eines manuellen Wetterorts war damit ohne Hinweis auf
diesen Fehler keine verlässliche Abhilfe.

Zusätzlich meldet Tim: Bereits das Drehen der Anlage zwischen nahen
Himmelsrichtungen führt erneut zu fehlender Kalkulation und Vorschau.
Seine Gas-Auswertung wurde zuvor nach Korrektur und erneuter Bestätigung eines
Aufenthalts wieder verwendbar. Die gemeldete kleine Restlücke und deren konkrete
Auswirkung sind von den nachfolgend reproduzierten Solarfehlern zu unterscheiden.

### Zwei im aktuellen Produktionscode belegte Mechanismen

1. **Wetterortwechsel setzt die physische Aufstellung zurück.**
   `WeatherClient.place()` ruft bei einer Koordinatenabweichung über 0,001 Grad
   `resetSite()` auf: Ausrichtungen und Schatten werden unbekannt, mobile
   Kreise deaktiviert. Auch Abschalten des Wetters verwendet diesen Reset.
   `solar-ui.js.selectPlace()` setzt bei einer solchen Koordinatenänderung
   ebenfalls `C.newSite()` ein. Das kann auch beim Wechsel zwischen einem
   GPS-Punkt und dem Suchergebnis für dieselbe Ortschaft passieren, obwohl die
   Anlage tatsächlich unverändert steht. Der Wettercache wird ebenfalls entfernt.
   Zurückschalten auf GPS rekonstruiert die vorherigen Aufstellungswerte nicht.

2. **Eine Winkeländerung entzieht auch dem Verbrauch das gespeicherte Modell.**
   `WattLearnedModel.solarKey()` enthält den vollständigen
   `C.setupKey()`, damit auch Richtung, Schatten, Ort und aktive Kreise.
   `Store.select()` setzt bei einem neuen Schlüssel den ausgewählten
   Modellwert zurück und liest nur einen exakt passenden Stand.
   Zusätzlich prüft `solar-core.js.forecast()` den
   `calibrationKey` gemeinsam für PV-Korrekturfaktoren und Verbrauchsprofile.
   Passt die neue Aufstellung nicht, bleibt bei `requireLearnedModel` auch
   der gelernte Verbrauch unbekannt. Das ist eine unnötige Kopplung.
   Das gespeicherte alte Modell ist dabei nicht gleichbedeutend mit gelöscht;
   es wird wegen des neuen Winkelschlüssels nicht mehr ausgewählt.
   `ViewerAnalysis.learningSignature()` enthält ebenfalls die gesamte
   Aufstellung und muss im Zusammenhang mit gezielter Aktualisierung geprüft werden.

### Gezielte Software-Reproduktion

Gelesener Repository-Stand:
`f4d64eae4d73baa77c5931c1d7638cb72c557f45`
(App-Produktionsstand weiterhin 3.1.6).

- Produktiven `selectPlace()`-Handler und `C.forecast()` mit neutralen
  Adapterdaten ausgeführt: vorher berechenbarer Ertrag, nach reiner Ortsauswahl
  unbekannte Richtung und Ertrag `null`; nach Wiederherstellen derselben
  Aufstellung wieder identisches berechenbares Ergebnis.
- Produktiven `solarKey()` und `Store.select()` mit unveränderter Anlage,
  Datenquelle und Wetterort ausgeführt; nur Richtung 202,5 → 157,5 Grad
  geändert. Der Modellschlüssel wechselt, das ausgewählte Modell wird `null`,
  obwohl der gespeicherte Verbrauchsstand weiter vorhanden ist.
- Die Testwerte sind frei erfunden und keine Messwerte oder Gerätesicherung
  von Tim. Das belegt die Codepfade, keinen tatsächlichen Funk-, GPS- oder
  Laufzeittest an seinen Handys. Keine privaten Bilder oder Ortsdaten hochladen.

### Gewünschte Korrektur

- **Wetterort bearbeiten** von **physischer neuer Aufstellung** trennen.
  Ein bloßer Wechsel GPS/manuell, eine Ortsnamenskorrektur oder Abschalten
  des Wetters darf gespeicherte Winkel, Schatten und aktive Kreise nicht
  ungefragt zurücksetzen. Für einen tatsächlichen Umzug die ausdrückliche
  Aktion **„Neuer Standplatz“** mit ihren nachvollziehbaren Folgen erhalten.
- Gelernte Verbrauchsprofile von der aktuellen PV-Geometrie und deren
  Korrekturfaktoren trennen. Unveränderten Verbrauch bei gleicher Datenquelle,
  passender Betriebsart, gültigem Zeitraum und denselben maßgeblichen
  Verbrauchseinstellungen sofort weiterverwenden.
- Bei einer Drehung erforderliche Einstrahlung für den neuen Winkel gezielt
  abrufen beziehungsweise geometriebezogene Solarwerte neu ableiten.
  Neue Wettergrundlagen anwenden; nicht jedes Mal historische Rohdaten
  erneut für den unveränderten Verbrauch lernen.
  Noch nicht passende PV-Korrekturfaktoren nicht ungeprüft übernehmen.
- **Tims ausdrückliche Ergänzung vom 29.11.2026: Auch das bereits gelernte
  Solarwissen bleibt wertvoll.** Ein neuer Winkel darf gelernte Ertragszusammenhänge,
  Korrekturfaktoren und frühere Aufstellungsmodelle weder löschen noch pauschal
  unzugänglich machen. Ertragserfahrungen mit ihrer damaligen Aufstellung,
  Wettergrundlage, Anlage und Datenqualität dauerhaft im Projektbestand
  weiter nutzbar halten. Die bestehenden Aufbewahrungs- und bewussten
  Lösch-/Korrekturfunktionen bleiben davon unberührt.
- Übertragbare anlagenbezogene Ertragsfaktoren von winkel-/verschattungsabhängigen
  Einflüssen fachlich trennen. Die neue Geometrie mit passender Einstrahlung
  berechnen und dabei bereits gültige gelernte Zusammenhänge wiederverwenden.
  Frühere absolute Tageserträge nicht ohne Wetter- und Geometriebezug auf
  einen neuen Winkel übertragen; eine bessere aktuelle Ausrichtung soll den
  erwarteten Ertrag ändern können, ohne das gesamte Wissen neu lernen zu müssen.
- Falls nur ein aufstellungsspezifischer Einfluss für den neuen Winkel noch
  nicht ausreichend belegt ist, genau diese Unsicherheit kenntlich machen.
  Gültige allgemeine Faktoren, Verbrauchsprofile und vorhandene Ergebnisse
  bleiben verfügbar; nicht wegen eines einzelnen unpassenden Teils das
  vollständige Modell verwerfen. Einen nötigen Ersatz für diesen Teil als
  Modellannahme kennzeichnen und dessen Unsicherheit berücksichtigen.
- Bei Rückkehr zu einer früheren Aufstellung den dazu passenden gespeicherten
  Lernstand wiederfinden und mit geeignetem allgemeinem Anlagenwissen verbinden,
  soweit Quelle, Zeitraum und Konfiguration weiter passen. Ursprüngliche
  Beobachtungen und tatsächliche Vorhersagen bleiben nachvollziehbar.
  Die heute gewählte Aufstellung schreibt frühere Ergebnisse nicht um.
- Neue Vorhersagen wenden das vorhandene Wissen auf die neuen Grundlagen an.
  Geeignete neue oder korrigierte tatsächliche Messungen verbessern betroffene
  Faktoren gezielt. Eine bloße Drehung oder ein Wetterabruf darf keine komplette
  Neuauswertung der Messhistorie erzwingen. Begrenzte Erträge durch vollen Akku,
  Reglerlimit oder Messlücken bleiben bei der fachlichen Übertragbarkeit berücksichtigt.
- Historische Beobachtungen behalten ihre damalige Aufstellung. Eine heutige
  Drehung darf weder alte Messwerte umdeuten noch bereits abgeschlossene
  Tageswerte, Gas-/Wasserlernen oder gemeinsame Geräteprofile zurücksetzen.
- Während nötiger Aktualisierung gespeicherte Ergebnisse mit ihrem tatsächlichen
  Ort/Winkel, Datenstand und veraltetem Status nachvollziehbar halten.
  Keine alte Winkelprognose als neue ausgeben und keine noch fehlenden
  Einstrahlungsstunden durch null ersetzen.
- Gültige Wettertage und Sonnenstunden auch bei noch unbestimmbarem Ertrag
  anzeigen. Fehlende Richtung, fehlende Einstrahlung, passender Verbrauchsstand
  und Netzfehler konkret unterscheiden.
- Für bereits zurückgesetzte Werte einen sicheren Wiederherstellungsweg prüfen:
  vorhandene historische Aufstellung/Sicherung oder ausdrückliche erneute
  Eingabe verwenden. Ein Update allein erfindet keine verlorenen Winkel
  oder Schatten; keine automatische falsche Wiederherstellung zusagen.

Zusätzlich prüfen: GPS → manueller Ort → GPS am unveränderten Stellplatz;
reine Ortsnamenänderung; Wetter aus/an; kleine und größere Winkeländerung;
nur betroffene Einstrahlungsreihe neu laden; Verbrauch ohne historischen
Neulernlauf erhalten; übertragbare gelernte PV-Faktoren bei neuem Winkel
weiterverwenden; aufstellungsspezifische Unsicherheit ohne vollständigen
Modellverlust; Rückkehr zum früheren Winkel mit erhaltenem Lernstand;
Begrenzungen und Quellenwechsel korrekt behandeln; tatsächlicher neuer Standplatz;
verspätete Netzantwort;
Neustart; Zentrale/Anzeige/eigenständig; vorhandene Tageswerte, Bestätigungen,
Profile und ursprüngliche Messarchive erhalten.

**Stand:** Diagnose und beide Software-Reproduktionen abgeschlossen.
Kein Produktivcode geändert, keine neue APK gebaut oder veröffentlicht.
Die vorbeugende Reparatur bleibt Teil der nächsten gemeinsamen Umfangsauswahl.

## Eigenes Wetter-Dashboard · 29.11.2026

Tim beauftragt, die jüngste andere AutarPie-Besprechung in die gemeinsame
Änderungssammlung zu übernehmen. Darin hat er einen eigenen Wetterbereich
akzeptiert; die individuell schaltbaren Inhalte und getrennt gespeicherten
Tages-/Wochenkacheleinstellungen sind erneut bestätigt worden.
Diese Einzelwahl war bereits gesammelt und bleibt in ihrem vollen Umfang
erhalten. Neu ergänzt wird das eigene Wetter-Dashboard.

### Vereinbarte Ansichten

- **Aktuell:** gegenwärtige Wetterangaben mit nachvollziehbarem Ort und Datenstand.
- **Tagesverlauf:** Wettergrößen im zeitlichen Verlauf des ausgewählten Tages.
- **14-Tage-Vorschau:** tägliche Wettervorschau; den im Bestand unterstützten
  längeren Horizont von bis zu 16 Tagen nicht ungefragt auf 14 kürzen.
- **Langzeittrend:** wochenweise Darstellung mit den bereits vereinbarten echten
  Kalenderwochen von Montag bis Sonntag, Modellabdeckung und Unsicherheit.
- **14-Tage-Rückblick:** historische Wetter-/Ertragsansicht; die bereits
  vereinbarten tatsächlichen Werte und ursprünglichen gewichteten Prognosen
  mit ihrer Datenqualität weiter berücksichtigen.
- **Standort:** GPS beziehungsweise manueller Wetterort nach den gemeinsamen
  Ortsregeln. Ein Wetterortwechsel setzt die physische Solarausrichtung nicht
  ungefragt zurück.

### Gestaltung und gemeinsame Datengrundlage

- Frei wählbare Kacheln, Farben und Anordnung für Hoch- und Querformat über
  den gemeinsamen Kacheleditor. Bestehende eigene Dashboards und bewusste
  Einstellungen erhalten.
- **Jede Angabe einzeln ein-/ausschaltbar:** Wettersymbol, Bewölkungsgrad,
  Temperaturminimum, -maximum und -mittel, Wind, Böen, Niederschlagsmenge und
  -wahrscheinlichkeit sowie Sonnenstunden, Einstrahlung, Solarertrag und
  Akkuanzeigen. Die bereits festgehaltene unabhängige Schalterwahl gilt weiter;
  verfügbare Daten und Einheiten verständlich zeigen.
- Tagesvorschau und wochenweiser Langzeittrend behalten **getrennte dauerhaft
  gespeicherte Kacheleinstellungen**. Keine Änderung einer Kachel schaltet
  ungewollt Inhalte einer anderen Kachel um.
- Die gemeinsame Wettergrundlage wiederverwenden. Wetter-Dashboard,
  bestehende Wetterkacheln und Energie-/Gasprognosen müssen denselben
  tatsächlich passenden Ort, Zeitraum und Datenstand nachvollziehbar nutzen.
  Ein zusätzlicher Wetterbereich ist kein Anlass für doppelte Vollabrufe oder
  erneutes Lernen sämtlicher Messhistorie.
- Zentrale sammelt und synchronisiert Grundlagen; Anzeigen beziehungsweise
  eigenständiger Betrieb übernehmen Darstellung und Auswertung. Fehlende
  Wetterwerte, alter Datenstand, tatsächlicher Rückblick und Modellvorhersagen
  bleiben unterscheidbar.

**Stand:** aus der jüngsten Besprechung übernommen und vorgemerkt.
Keine neue App-Funktion implementiert, keine APK gebaut oder veröffentlicht.
Gehört zusammen mit den übrigen offenen Punkten zur Umfangsauswahl vor dem
nächsten Update.

## Bereits abgeschlossen und weiter zu erhalten

| Thema | Veröffentlichter Stand |
|---|---|
| Rückwirkender Ortsbestätiger, Durchschnitt/letzte Flasche/24-Stunden-Bedarf und vorsichtige Gasuntergrenze bei anhaltender Kälte | 3.1.6 |
| Grüne Wetter-Akkubalken mit bereitem gespeichertem Modell | 3.1.5; Funktion durch Rückmeldung bestätigt |
| Gespeicherte Verbrauchsfaktoren, Tagesauswertungen und korrigiertes Wetterrückschau-Symbol | 3.1.4 |
| Priorisierte Datenabfragen, graue ältere Kacheln und einstellbare BMS-Anzeigegrenze | 3.1.2/3.1.3; spätere Ergänzungen erhalten |
| Gewünschte Grundeinstellung nur für Neuinstallation und freiwillige vollständige automatische Sicherungen | 3.0.13; eigene bestehende Einstellungen erhalten |
| Wetterfarben/-bestandteile, Rückschau-Anordnung und Roller-Teilladungslernen | 3.0.11 und spätere Ergänzungen |
| Kurzwahlfarben, drei 608PD-Profile und dauerhaftes Lade-/Powerbankjournal | 3.0.6/3.0.8 und spätere Ergänzungen |

Die Sammlung enthält frühere Zwischenstände mit „offen“. Spätere Abschlüsse sind
für den aktuellen Status maßgeblich. Der G5-Neustart wurde in der späteren
Rückmeldung als funktionierend beschrieben und wird deshalb nicht erneut als
unimplementierter Fehler eingeplant.

## Praktische Prüfpunkte

Reale Victron-/WLAN-Laufzeiten, direkte Einrichtung beziehungsweise gleichzeitiger
Betrieb der drei 608PD und das Verhalten eines persönlich gewählten Online-
Speicheranbieters sind keine durch Softwareprüfungen garantierten Eigenschaften.
Ein konkreter neuer Befund kann daraus einen weiteren Reparaturpunkt machen;
vorhandene Implementierung und noch fehlende Geräteprüfung bleiben unterscheidbar.

## Vorgehen vor jedem Update

1. Gesamte Änderungssammlung und spätere Abschlüsse abgleichen.
2. Alle noch offenen Entwicklungspunkte kurz vorlegen und gemeinsam den Umfang wählen.
3. Gewählten Umfang zusammen umsetzen, passende Prüfungen ausführen und Zwischenstände sichern.
4. Konkreten fertigen Umfang bauen/veröffentlichen, nachdem die dafür nötige Freigabe vorliegt.
5. Jeden erledigten Punkt mit Version und Nachweis abhaken; Verschobenes sichtbar erhalten.


## 31.12.2026 · ReisePit AP · Interaktives Liniennetz und vorausschauende Umstiegsalternativen

Tim wünscht eine schematische Liniennetzansicht nach dem Prinzip der Netzpläne im Zug. Parallel auf einem Streckenabschnitt verkehrende Linien, Abzweigungen, gemeinsam bediente Halte und mögliche Umsteigeknoten sollen direkt erkennbar sein. Nicht nur die bereits ausgewählte Verbindung, sondern auch das relevante Netz um die Reise zeigen. Eine eigene, übersichtliche Darstellung mit Liniennummern, Textkennzeichnung zusätzlich zur Farbe, verschiebbarem/zoombarem Ausschnitt und antippbaren Stationen vorsehen. Zwischenhalt oder alternativen Umstiegsort dort direkt auswählen; allgemeine Fahr-/Ticketfilter erhalten. Optional zwischen Gesamtübersicht und auf die aktuelle Route/deren Korridor begrenzter Ansicht wechseln.

Netzverlauf, tatsächliche Halte eines konkreten Zuges, Fahrtrichtung und verfügbare Abfahrten unterscheiden. Aus Sicht der laufenden Reise bereits vor einem möglichen Anschlussverlust alternative erreichbare Umsteigepunkte (auch vor oder hinter dem ursprünglich geplanten Knoten) ermitteln, vorhandene Fahrtabschnitte und Ziel/Anschluss soweit möglich erhalten. Live-Zeiten, persönliche Umstiegszeit, Gleis-/Wegeinformationen, verfügbare Verkehrsmittel und Ticketgültigkeit berücksichtigen. Keine Empfehlung zum riskanten Ausstieg allein aufgrund einer parallelen Linie; unbekannte Echtzeitdaten kennzeichnen und Wechsel nur bei nachvollziehbar geeigneter Alternative zur Auswahl anbieten. Offlinedarstellung aus zuletzt verfügbarer Netzgrundlage mit Datenstand, nicht als Live-Aussage. Datenquellen vor Umsetzung wie oben vereinbart prüfen.

Beispiel für einen neutralen Prüffall: Marburg/Cölbe, Verzweigung RB94/RB97 und Main-Weser-Bahn; Linienverlauf allein beweist weder Halt noch verfügbaren Anschluss. Zweiter Prüffall: RE70 und S7/S8/S9 im Raum Frankfurt; frühere Ausstiegsmöglichkeit nur bei zeitlich tatsächlich erreichbarem Anschluss bewerten. Status: Konzept vorgemerkt, keine Implementierung, kein APK-Bau, keine Veröffentlichung.


## 31.12.2026 · ReisePit AP · Proaktive Störungsprognose während der laufenden Reise

Tim wünscht, dass das Fahrhandy bei sich aufbauenden Verspätungen fortlaufend und selbstständig nach noch erreichbaren Alternativen sucht, nicht erst nach dem verpassten Anschluss. Ausgangspunkt ist die Erfahrung mit wiederholt nach hinten verschobenen Abfahrtsprognosen und Störungsmeldungen zu technischen beziehungsweise infrastrukturellen Problemen: frühes Ausweichen kann sich gegenüber dem bloßen Warten auf die angekündigte Abfahrt lohnen.

- Verfügbare, erlaubte Live-Fahrplandaten, Störungsmeldungen (Ursache, betroffener Abschnitt/Zug, Zeitpunkt, angegebener Umfang), Prognoseänderungen und gegebenenfalls Zugposition/Zuglauf auswerten. Meldungstext, ausdrücklich gemeldete Verspätung/Ausfall und eigene Einschätzung getrennt halten. Störungsursache, wiederholte Verschiebung, Dauer, fehlende Bestätigung und Auswirkungen auf parallele Verbindungen berücksichtigen; eine bloße einzelne Meldung beweist weder einen späteren Ausfall noch eine bestimmte Verspätungsdauer.
- Bei relevanter Änderung unmittelbar Alternativen im vorausliegenden Streckenverlauf und an noch erreichbaren Umsteigepunkten bewerten; auch das Warten auf die bisherige Verbindung mitbetrachten. Alternative Abfahrten, Anschlussrisiko, mehrere nachvollziehbare Verzögerungsszenarien, persönlicher Zeitpuffer, Gleiswege, Ticket-/Verkehrsmittelprofil, verfügbare Auslastung und mögliches Erreichen des bisherigen Anschlusses/Ziels vergleichen. Bei unklarer Störungsentwicklung konservativ planen, ohne selbst erfundene Verspätungsminuten als Fakt darzustellen. Keine unnötig langen Wartezeiten oder riskanten kurzen Umstiege allein aufgrund einer theoretisch schnelleren Verbindung bevorzugen.
- Reisenden rechtzeitig und verständlich informieren (auch bei ausgeschaltetem Display, nach Maßgabe der Android-Berechtigungen): Entscheidungsvorschlag, nächster Ausstieg/Umstieg, Zeitpunkt, erwartete Ankunft gegenüber Weiterfahrt/Warten, bekannte Ursache, Datenstand und Unsicherheit. Alternative zur Übernahme anbieten; die gewählte Reise bis zur bewussten Entscheidung erhalten. Wiederholte identische Warnungen vermeiden, bei wesentlicher Änderung neu informieren; offline letzte Daten sichtbar kennzeichnen und keine Live-Sicherheit vortäuschen. Reisebegleitung eigenständig auf dem Fahrhandy ohne G5; passende Abrufintervalle und Hintergrundbetrieb prüfen.
- Lernfähigkeit prüfen: soweit tatsächliche Verläufe verfügbar und Speicherung zulässig, anonymisierte bzw. lokal gespeicherte Störungsmerkmale und tatsächliche Abfahrt/Ankunft vergleichen. Nachträgliche Ausfälle und verspätete Züge getrennt bewerten; eine statistisch nicht belegte Zuverlässigkeit nicht vortäuschen. Eigene Einschätzung mit zunehmenden geeigneten Beobachtungen gezielt verbessern; keine pauschale Behauptung, eine bestimmte Störungsart führe stets zu einer konkreten Verzögerung.
- Prüffälle: zunächst pünktlich, dann mehrfach weiter verschobene Prognose; Störung frühzeitig aufgehoben; Alternativzug ebenfalls betroffen; rechtzeitig erreichbarer früherer Umstieg; riskanter oder bereits nicht mehr erreichbarer Ausstieg; unbekannte Ursache/fehlende Live-Daten; später gemeldeter Ausfall; Hintergrundbetrieb, Wiederaufnahme und wiederholte Meldungen. Testdaten synthetisch und neutral. Datenversorgung/Echtzeit-Zugang vor Umsetzung wie vereinbart absichern.

Status: Konzept vorgemerkt. Noch keine Umsetzung, kein APK-Bau und keine Veröffentlichung.


## 31.12.2026 · ReisePit AP · Nutzerbeobachtungen, widersprüchliche Live-Daten und stressarme Reisebegleitung

Tim berichtet von einem durch einen anderen Zug belegten angekündigten Abfahrtsgleis, noch bevor eine Gleisänderung gemeldet wurde, sowie von unzutreffenden beziehungsweise überholten Meldungen im Navigator: Der Nutzer befindet sich bereits im vorgesehenen Zug, obwohl die App die Verbindung als nicht fahrbar bezeichnet. ReisePit soll lokale Beobachtungen als zusätzliche, nachvollziehbare Quelle nutzen und den Reisenden bei Unsicherheit unterstützen, nicht durch endgültig klingende Fehlermeldungen oder ungefragten Verlust der Reise belasten.

- Schnell erreichbare, optional nutzbare Beobachtungseingabe passend zum aktuellen Abschnitt/Zug/Bahnhof: anderes Fahrzeug am vorgesehenen Gleis, eigener Zug am Bahnsteig, anderes Gleis beobachtet bzw. Durchsage gehört, tatsächlich eingestiegen, Zug fährt, Meldung widerspricht Beobachtung, eigene Störungseinschätzung (z. B. zeitnah lösbar, vermutlich länger, unklar). Zeitpunkt, Bezug und Herkunft (eigene Beobachtung, Einschätzung, Durchsage, Anbieter) speichern, korrigierbar halten. Optional kurzer Freitext; keine Pflichtabfragen, Erinnerungen/Fragen persönlich einstellbar. Nutzerangaben lokal halten; keine Veröffentlichung oder Weitergabe ohne bewusste Freigabe.
- Hinweise gezielt für Neuberechnung und Beobachtung verwenden: bei belegtem Gleis ausstehende neue Gleismeldungen besonders beachten, keinesfalls unbekanntes Ersatzgleis erfinden; bestätigte und beobachtete Informationen ausdrücklich unterscheiden. Eigene Einschätzung als zusätzliche Evidenz nutzen, nicht automatisch zur objektiven Wahrheit erklären. Aktualität und Kontext berücksichtigen; Konflikte mit neuen Meldungen verständlich zeigen.
- Aktive Reise und bereits zurückgelegte/angetretene Abschnitte nicht aufgrund eines einzelnen widersprüchlichen Datenpunkts löschen, als beendet markieren oder ungefragt vollständig umplanen. Manuelle Bestätigung „Ich sitze im Zug“ bzw. „Ich bin angekommen“ auch bei abweichenden Anbieterdaten ermöglichen. Bei freiwilliger Standortfreigabe Bewegungsverlauf als Indiz verwenden, nicht als sicheren Nachweis einer konkreten Zugnummer oder eines Gleises. Gegebenenfalls Folgeabschnitte neu bewerten, bestätigten aktuellen Abschnitt bewahren, alternative Verbindungen parallel bereithalten. Korrektur bei irrtümlicher Bestätigung ermöglichen.
- Gemeldeter Ausfall, voraussichtlich nicht erreichbarer Anschluss, widersprüchlicher Datenstand, unbekannte Lage und persönlich bestätigte tatsächliche Fahrt sind getrennte Status. Neue Anbieterinformationen können persönliche Beobachtungen ergänzen, aber nicht stillschweigend überschreiben; lokale Bestätigung garantiert ebenfalls keinen späteren Zuglauf. Bei einem Konflikt anzeigen, worauf sich welche Aussage bezieht, und was aktuell sinnvoll zu tun ist. Am Bahnsteig Durchsagen, Beschilderung und Anweisungen des Personals berücksichtigen.
- Psychischer Aspekt / Bedienung: ruhige sachliche Sprache, klare Handlungsempfehlung und erreichbare Alternativen statt pauschal „Reise nicht fahrbar“, wenn nur ein Anschluss betroffen oder Lage unklar ist. Verbleibende Reise sichtbar halten, Warnhäufigkeit einstellen, gleiche Meldung nicht wiederholt ausgeben, tatsächliche Änderungen deutlich anzeigen. Keine falsche Beruhigung; bestätigte Ausfälle und notwendige Änderungen klar benennen. Nutzende behalten Entscheidung über Wechsel, Warten und Ende. Fragen zur Störung freiwillig mit wenigen Eingaben oder überspringbar. Keine überfordernde Meldungsflut; Priorität rechtzeitiger Handlung vor Hintergrunddetails.
- Störungslernen: Nutzerbewertungen und spätere tatsächliche Ereignisse unterscheiden; bei ausreichenden geeigneten Daten optional lokal zur Kalibrierung der Prognosen verwenden, ohne subjektive Einschätzung ungeprüft als Ergebnis einzutragen.
- Prüffälle: angekündigtes Gleis durch fremden Zug belegt, später bestätigter Gleiswechsel; falsche/überholte Ausfallmeldung während manuell bestätigter laufender Fahrt; echte Störung nach Einstieg; Anschluss gefährdet, aber später doch erreicht; widersprüchliche Beobachtung korrigiert/veraltert; keine Live-Daten bzw. Standortfreigabe; freiwillige Einschätzung übersprungen; Rückkehr aus Ticket-App, Bildschirm aus, Fortsetzen nach Neustart; persönliche Warnpräferenzen und kein Verlust der gemerkten Reise.

Status: Konzept vorgemerkt. Keine Umsetzung, kein APK-Bau und keine Veröffentlichung.


## 31.12.2026 · ReisePit · Eigenständige deutschlandweite Community-App und gemeinsamer Meldungsdienst (Konzept)

Ergänzende Produktidee von Tim: ReisePit perspektivisch auch als eigenständig installierbare, unabhängig von AutarPie nutzbare Android-Community-App für Bahnreisende anbieten, nicht nur als AP-Bereich. Ein deutschlandweiter Dienst für fahrgastseitige Lagebeobachtungen nach dem Prinzip freiwilliger Verkehrsmeldungen ist das Ziel. ReisePit AP bleibt die integrierte Fassung mit optionaler Roller-/Energieintegration und eigenständig ohne G5 nutzbar. Eine gemeinsame fachliche Kernlogik für Reiseplanung, Lernfunktion, Beobachtungen und Störungsbewertung sowie ein gemeinsamer optionaler Community-Meldungsdienst sollen Doppelentwicklung und getrennte, zu kleine Gemeinschaften vermeiden. Die beiden Ausgaben können dasselbe Meldungsnetz nutzen; eigene Paketkennung/Signatur der neuen App und eine eigenständige Veröffentlichung wären gesondert vorzubereiten. Bestehende AutarPie-Paketkennung und Updatesignatur unverändert erhalten.

- Die App muss auch ohne Community-Beiträge für eine bestimmte Strecke und ohne eigenes Melden mit verfügbaren Fahrplan-/Echtzeitdaten nützlich sein. Deutschlandweite Zielabdeckung nicht als bereits vorhandene Daten- oder Nutzerabdeckung zusagen; tatsächliche Abdeckung und Datenlücken anzeigen. Mit räumlich beziehungsweise funktional begrenztem Pilot beginnen, wenn sinnvoll.
- Freiwillige, schnell erfassbare Beobachtungen: Zug tatsächlich da/unterwegs, Verspätung, Gleisabweichung, volle Wagen bzw. Abschnittsauslastung, fehlende Wagen, Störung, gegebenenfalls Aufzug defekt. Bezug mindestens Zuglauf/Station/Abschnitt und Zeitpunkt, Beobachtung/Schätzung/Anbietermeldung trennen. Nutzer können Meldungen bestätigen, korrigieren, melden oder widerrufen, wenn geeignet. Veraltete Echtzeitmeldungen automatisch aus dem aktuellen Lagebild entfernen; längerfristiges Lernen nur mit geeigneter Datenqualität und datensparsamer Aggregation. Mehrere unabhängige Hinweise, Aktualität und Kontext bewerten; keine Mehrheit oder Einzelmeldung als garantierte Wahrheit. Falsche Meldungen, Mehrfachmeldungen und Missbrauch begrenzen, Widersprüche transparent zeigen. Keine unnötige soziale Gamifizierung oder Meldungsflut.
- Private Reise, Standort, Fahrtenbuch, AutarPie-Mess-/Energiedaten sowie Nutzereinschätzung bleiben grundsätzlich lokal; öffentliche Meldung bewusst freigeben, genaue Standortfreigabe getrennt freiwillig und widerrufbar. Nur für die Meldung notwendige Daten übertragen, datensparsame Kennungen und sinnvolle Aufbewahrung/Löschung, Schutz gegen Spam und Rückschlüsse auf individuelle Bewegungsprofile, geeignete Moderation und Melde-/Löschmöglichkeiten planen. Lesen möglichst ohne Konto, angemessener Schutz für Schreibzugriff vor Umsetzung klären; keine ungefragte Freigabe privater Daten aus AP.
- Gemeinsamer Meldungsdienst ist eine zusätzliche Online-Infrastruktur mit Betrieb, Datenschutz, Moderation und laufenden Kosten; Server-/Hostingwahl, erlaubte Fahrplandatenquellen, Datenschutzkonzept, Last-/Missbrauchsprüfung und Finanzierung vor öffentlichem Start gesondert klären. Keine kostenpflichtigen Dienste oder öffentliche Veröffentlichung ohne Freigabe. Schnittstellen so entwerfen, dass lokale Navigation und Reise AP bei fehlendem Community-Dienst unabhängig weiter funktionieren.
- Prüffälle: beide Apps sehen dieselbe frische Meldung, gleiche Beobachtung nicht doppelt zählen, keine Meldung ohne bewusste Freigabe, widersprüchliche/abgelaufene Meldungen, geringe/fehlende Abdeckung, Offlinebetrieb, Missbrauchsversuche, Korrektur/Widerruf/Löschung, weiterhin nutzbare lokale Reiseplanung.

Status: neue Produktidee, dokumentiert; kein entwickelter Community-Dienst, keine eigenständige APK, keine Festlegung auf Anbieter, keine Bau-/Release-Freigabe. Das bisher zurückgestellte gemeinsame AutarPie-/ScootPit-AP-/ReisePit-AP-Update bleibt zurückgestellt; vor einer späteren Umsetzung Umfang einschließlich eigenständiger Ausgabe und Community-Dienst abstimmen.


### Ergänzung 31.12.2026 · Widersprüchliche Zugbeschilderung am Bahnsteig

Konkretes Nutzerbeispiel: Regionalbahn steht am erwarteten Gleis, Außenanzeige zeigt „Nicht einsteigen“, Innenanzeige beziehungsweise Auskunft des Zugpersonals nennt die richtige Fahrt. Solche Diskrepanzen sollen als schnell erfassbare Beobachtung für den betreffenden Zuglauf, Bahnhof, Gleis und Zeitpunkt gemeldet werden können: Außenanzeige falsch/unklar, Innenanzeige abweichend, Zugpersonal bestätigt Zugziel und gegebenenfalls ausdrückliche Einstiegsfreigabe getrennt. Community-Hinweis soll Beobachtung und Quelle differenzieren, nicht allein aus Besetzung oder Zugziel eine Einstiegsfreigabe ableiten. Anzeige z. B. „Außenanzeige widersprüchlich; Zugziel laut Reisenden vom Personal bestätigt. Einstieg vor Ort klären.“ Auch bei später bestätigter Meldung die Anweisungen des Zugpersonals und gültige Einstiegssperren beachten. Behebung durch neue Beobachtung erfassen, kurzfristig ablaufend; Nutzerbericht nicht als offizielle Freigabe ausgeben. Prüffälle: tatsächliches Einsteigeverbot, falsche Anzeige, bestätigtes Ziel ohne Einstiegsfreigabe, bestätigte Einstiegsfreigabe und später korrigierte Anzeige. Konzept, noch nicht implementiert.


## 31.12.2026 · ReisePit-Community · Datenschutz, rechtliche Voraussetzungen und optionale Finanzierung

Tim legt Wert auf rechtliche Absicherung, Datenschutz und die Möglichkeit einer quelloffenen Veröffentlichung mit oder ohne Einnahmen. Als bevorzugte Diskussionsgrundlage: transparentes Open-Source-Projekt mit kostenloser, werbefreier, datensparsamer Grundfunktion und für alle Nutzenden zugänglichen Community-/sicherheitsrelevanten Reisemeldungen. Eine freiwillige Projektunterstützung (z. B. GitHub Sponsors) beziehungsweise später kostenpflichtige optionale Komfort-/Online-Dienste oder transparentes Sponsoring/Kooperationen sind als Finanzierungsoptionen zu prüfen. Keine Verpflichtung zur Zahlung, keine Weitergabe oder Monetarisierung personenbezogener Bewegungsdaten, keine versteckten Werbe-Tracker als Konzeptvorschlag. Open Source und kommerzielle Nutzung schließen sich nicht aus; konkrete Lizenz für neue Komponenten, Berechtigungen bei bestehenden Abhängigkeiten sowie Lizenz-/Nutzungsrechte an Fahrplan-, Karten- und Echtzeitdaten prüfen. Keine Lizenzänderung bestehender Apps ohne Abstimmung.

Vor einem öffentlichen Community-Start Verantwortlichkeit und Rechtsform, legitimierte Datenverarbeitung (insbesondere Standort/Identifikatoren, getrennte freiwillige Standortfreigabe), Datenminimierung/Privacy by Default, Auskunft/Korrektur/Löschung, Sicherheits- und Löschkonzept, Auftragsverarbeitung/Hosting und gegebenenfalls Folgenabschätzung prüfen; private lokale Reise-/AutarPie-Daten vom Online-Meldungsdienst trennen. Datenschutzhinweise, Impressumspflicht, Nutzungsbedingungen und angemessene Haftungsregelung prüfen, insbesondere die Einordnung des nutzergenerierten Meldungsdienstes nach DSA/DDG einschließlich erforderlicher Melde-/Abhilfe- und Moderationsprozesse. Keine pauschale Haftungsfreiheit unterstellen, keine unzutreffende rechtliche Sicherheit durch Open Source, Kostenlosigkeit oder bloße Pseudonymisierung. Vor Veröffentlichung fachkundige Prüfung der konkreten Ausgestaltung einplanen.

Bei Einnahmen vor Aktivierung Anbieter-/Store-Zahlungsbedingungen, Steuer-/Gewerbe- und Verbraucherpflichten, gegebenenfalls Auswirkung auf Sozialleistungen prüfen; freiwillige Projektunterstützung nicht ohne entsprechende Berechtigung als steuerlich abzugsfähige Spende darstellen. Betriebskosten und tragfähige Finanzierung vor öffentlichem Start abschätzen. Keine kostenpflichtigen Verträge, Konten, Veröffentlichung oder Monetarisierung ohne ausdrückliche Freigabe. Status: Optionen zur Diskussion und rechtlicher Prüfauftrag für die spätere Produktplanung, keine Rechtsprüfung der tatsächlichen Umsetzung, keine Festlegung auf Geschäftsmodell/Lizenz/Anbieter.

Orientierung (Stand 31.12.2026): DSGVO Art. 5, 6, 13, 25, 32 (https://eur-lex.europa.eu/eli/reg/2016/679/oj); DDG § 5 (https://www.gesetze-im-internet.de/ddg/__5.html); DSA-Pflichten (https://www.bundesnetzagentur.de/DE/Fachthemen/DSC/1_Themen/PflichtenVermittlunggsdienste/start.html); BGB § 309 (https://www.gesetze-im-internet.de/bgb/__309.html); Open Source Initiative FAQ (https://opensource.org/faq); GitHub Sponsors (https://docs.github.com/de/sponsors/getting-started-with-github-sponsors/about-github-sponsors); Google Play-Zahlungsrichtlinien (https://support.google.com/googleplay/android-developer/answer/10281818).


## 31.12.2026 · ReisePit · Aktuelle Architekturpräferenz: eigenständige App mit minimalem lokalem Datenaustausch

Tim tendiert nach der Community-/Finanzierungsbesprechung zur eigenständigen ReisePit-App statt eines vollständigen eingebetteten ReisePit-AP-Dashboards. Die bisher vorgemerkte integrierte Variante ist damit nicht automatisch endgültig gestrichen; vor Umsetzung die eigenständige Ausgabe als bevorzugte Lösung gemeinsam bestätigen und Umfang/Updateaufteilung klären. Eigenständige Android-Paketkennung, Signatur und Veröffentlichung für ReisePit getrennt vom Bestand; AutarPie- und ScootPit-AP-Bestand, Daten und Updatesignaturen schützen. ReisePit allein ohne G5, AutarPie, ScootPit und BMS nutzbar. Andere Apps nur bei bewusster freiwilliger Kopplung anbinden; ein Startlink/Übergang aus AutarPie ist gegenüber vollständiger UI-/Funktionsduplizierung als schlankere Option zu prüfen.

- Neutraler erweiterbarer Datenanbieter-/Importmechanismus für andere Apps, zunächst AutarPie/ScootPit prüfen. Einmaliger freiwilliger statischer Profilimport (z. B. Rollertyp und geeigneter Verbrauch/Rollerkapazität) von laufender lokal abrufbarer Zustandsinformation trennen. Kernwunsch: aktuell verfügbarer Roller-Akkustand in Prozent mit Messzeitpunkt, Profilbezug und Quelle, optional verbleibende Reichweite beziehungsweise Energie, sofern bereits verfügbar und für Reisealternativen erforderlich. Keine Ladejournale, Energiebilanzen, Wohnwagenarchive oder vollständige private Fahrtrouten nötig. Keine zweite Bluetooth-Verbindung zum BMS erzwingen; bevorzugte Quelle auf dem Fahrhandy nutzt vorhandene BMS-Werte.
- Explizite Nutzerfreigabe, minimale einzeln definierte lesende Schnittstelle, identifizierbarer vertrauenswürdiger Anbieter (Android-Berechtigungen/Signaturprüfung soweit geeignet), Versionierung und Widerruf; keine Weitergabe der BMS-/AutarPie-Daten an Community oder Server durch Kopplung. Quelle kann fehlen/entzogen werden; Offline-/Hintergrundbetrieb und Schnittstellenkompatibilität prüfen. Manuelle Roller-Angaben/kein Roller als vollwertige Alternativen; alter Stand und Reichweite als Schätzung mit Zeitstempel/Unsicherheit markieren. Fehlende Werte nicht als 0 % interpretieren und keine garantierte Reichweite behaupten.
- Für Reiseplanung: verfügbare Energie und persönliches Verbrauchsmodell/Reserve (wo vorhanden) gegen Länge und sinnvoll geschätzten Bedarf der Rollerstrecke prüfen; mögliche Alternativen mit Roller, Bahn, Bus oder Fußweg anbieten. Reicht der Roller-Akku voraussichtlich nicht, Alternative statt riskanter Empfehlung; Ladung und Strombilanz bleiben Zuständigkeit von AutarPie/ScootPit. Keine BMS-Steuerrechte für ReisePit aufgrund der Lesekopplung. Keine ungefragte Abhängigkeit von der Zentrale.
- Getrennte App-Releases mindern Kopplung des Reise-Updates an Energieaufzeichnung. Gemeinsame Schnittstelle mit Kompatibilität zum jeweiligen Bestand prüfen; spätere AP-Verknüpfung oder Einbettung nicht ohne Bestätigung festlegen. Produktidee kann langfristig eine eigenständige Erwerbs-/Unterstützungsperspektive eröffnen, ohne Einkommens- oder Belastbarkeitsprognose. Keine Umsetzung, kein APK-Bau, keine Veröffentlichung oder Monetarisierung beauftragt. Die bisherige Zurückstellung der Updates bleibt bis zur neuen Umfangsfreigabe bestehen.


## 31.12.2026 · AutarPie · Zeitbezogener Heizbetrieb, Heizpausen und Fahrzeug-/Gespannbetrieb

Tim schaltet die Wohnwagenheizung beim Fahren mit dem Wohnwagen ab und bei längerer Abwesenheit ohne Frost gegebenenfalls ebenfalls aus oder drosselt sie. Der Gasverbrauch und dessen Lernmodell/Prognose sollen den tatsächlichen beziehungsweise geplanten Betriebszustand zeitbezogen berücksichtigen. Dies ergänzt die bereits vorgemerkte Anwesenheitsrückschau; Anwesenheit allein ist kein zuverlässiger Heizungszustand.

- Frei wählbare Heizbetriebskachel und Verlauf mit Status Normalbetrieb, reduziert (optional frei konfigurierbare Stufe/Solltemperatur, soweit sinnvoll), Frostschutz, aus, unbekannt. Manuell bestätigen, ab wann Zustand gilt; rückwirkende Korrektur von Zeitabschnitten und optional geplante Zeiträume/Ende mit Erinnerung. Dauer, Quelle und Datenstand sichtbar machen, eigene Werte je Profil erhalten. Statuswahl zunächst reine Dokumentation/Planungsannahme, keine physische Gasheizungssteuerung.
- Nutzung des bestehenden Anwesenheits-/Ortsverlaufs und geeignet belegter Wohnwagen-/Gespannbewegung (GPS der Zentrale oder zuverlässige freiwillige Fahrtbestätigung) zur optionalen, konfigurierbaren Vorschlags-/Annahmelogik. Bestätigter Heizstatus und automatisch angenommener Status getrennt anzeigen. Fahrt des Fahrhandys allein, Roller, Zug oder Auto ohne Wohnwagen beweisen weder Wohnwagenbewegung noch ausgeschaltete Heizung. Abwesenheit nicht pauschal als Heizpause werten, insbesondere bei Frost; eigene Regeln frei wählen, Priorität für manuelle Bestätigung, unklaren Status nicht als Ausgeben. Keine automatische sicherheitsrelevante Hardwareabschaltung oder Freigabe aus Standort/Abwesenheit ableiten.
- Heizbedarf nach damaligen lokalen Wetterdaten, tatsächlichem Betriebsprofil und Dauer modellieren; Heizpause nicht als kalten Tag mit angeblich normalem Heizbetrieb lernen. Sonstige Gasverbraucher (z. B. Kochen) und gemessene/gemeldete Flaschenverbräuche weiterhin berücksichtigen; Heizungs-Aus bedeutet nicht Gesamtgasverbrauch null. Ohne Einzelmessung und geeignete Vergleichsgrundlage Heizanteil und Einfluss reduzierter Stufen als Modellannahme bzw. Unsicherheit angeben, keine nachträglichen erfundenen Einzelverbrauchswerte. Reale vollständige Flaschenverbrauchswerte bleiben unverändert. Geeignete gemeinsam ausgewertete Wechsel-/Verbrauchszeiträume der einzelnen Heizprofile lernen; Fall ohne hinreichende Daten konservativ behandeln. Bestehende vereinbarte vorsichtige Gas-Untergrenze bei anhaltender Kälte für entsprechend geplante Heizperioden erhalten. Tagesbedarf, 3-/7-/14-Tage-Bedarf, Reichweite aus demselben zeitgewichteten Modell; dauerhafte Tagesergebnisse/Faktoren erhalten, bei Korrekturen nur betroffene Zeiträume neu bewerten, Prognosen mit geplanten Zuständen und Wetter aktualisieren.
- Prüffälle: bestätigte Heizpause bei mildem Wetter, Frost und Abwesenheit bei laufender Heizung, drosseln und wieder einschalten, getrennt geplante/ tatsächliche Zustände, nachträglich korrigierte Zeiträume, tatsächliche Gespannfahrt, Bahn-/Roller-/Autofahrt ohne Wohnwagen, fehlende GPS-/WLAN-Daten, unbekannter Heizstatus, sonstiger Gasverbrauch trotz ausgeschalteter Heizung, volle Flaschenbilanz unverändert, konsistente Prognose/Restreichweite, Zentrale/Anzeige/eigenständig.

## 31.12.2026 · AutarPie · Optionales Fahrtenbuch für Auto und Wohnwagen

Tim führt bislang ein Auto-Fahrtenbuch über Automate und erwägt eine Integration in AutarPie. Eigenes Fahrzeugprofil für Auto (ggf. mehrere) und bewusst unterscheidbarer Gespannmodus vorsehen; bestehendes Scooter-Fahrtenbuch und dessen Kilometer-/Verbrauchslernen nicht vermischen. Gemeinsame GPS-/Aufzeichnungsgrundlogik, möglichst ohne Doppelaufzeichnung; manuell bzw. optional per verlässlichem konfigurierbarem Signal starten/erkennen, Fahrten korrigieren, bei Prozessunterbrechung gesicherte Daten fortsetzen/Teilfahrt transparent erhalten. Start/Ende, Dauer, Strecke und Kilometer, bei Bedarf freiwillige Zwecknotiz und übersichtliche Zeitraumauswertung; GPS-/Ortsdaten lokal, keine Community- oder öffentliche Übertragung. Auto, Roller, Bahn, Bewegung des Wohnwagens als getrennte Ereignisse behandeln; bei unklarer Zuordnung bestätigen lassen statt erraten. Bestehende Automate-Aufzeichnungen nicht löschen oder ersetzen; Import/Übernahmeformat vor Umsetzung anhand neutraler Beispieldatei/Automate-Export prüfen, Dubletten verhindern, Export vorsehen. Keine Behauptung steuerrechtlicher Anerkennung; gegebenenfalls gesondert prüfen, wenn ausdrücklich benötigt. Fahrten mit Gespann können mit Heizpausen/Dauer und tatsächlichem Wechsel des Wohnwagenstandorts verknüpft werden, ohne aus einer reinen Autofahrt den Heizstatus abzuleiten.

Status: Wünsche vorgemerkt. Noch keine Umsetzung, kein APK-Bau, keine Veröffentlichung. Aufnahme/Umfang vor nächstem Sammelupdate gemeinsam bestätigen.


## 31.12.2026 · Produktfamilie Pit-Apps · Eigenständige Fach-Apps mit freiwilliger interoperabler Datenfreigabe

Tim erwägt spezialisierte Apps für verschiedene Zielgruppen (z. B. Auto/Fahrtenbuch und Bahn), die einzeln voll funktionsfähig sind und ausgewählte Daten bei bewusst aktivierter Kopplung austauschen. Bestehende öffentliche Repositories geprüft: AutarPie (Energie/Versorgung), ScootPit-BMS (Roller), AirPit (Android-PC-Bedienung), SurfaceBacklightPit (Windows-Tastaturbeleuchtung), ZooPit (Tier-Logikspiel). Als Familienstruktur unter der bisherigen Bezeichnung Pit-Apps vorschlagen: Mobilität und autarkes Leben (AutarPie, ScootPit, eigenständige ReisePit als bevorzugtes multimodales Reise-/Bahn-Community-Produkt, mögliche eigene Fach-App für Auto/Gespann/Fahrtenbuch), Technik-Werkzeuge (AirPit, SurfaceBacklightPit), Spiele (ZooPit). Eine gesonderte BahnPit neben ReisePit ist eine offene Namens-/Produktalternative, keine bereits beschlossene Aufspaltung; zunächst eine Reise-/Bahn-Community nicht durch redundante Apps fragmentieren. Auch das vorgemerkte Auto/Gespann-Fahrtenbuch in AutarPie bei möglicher Fach-App neu abgrenzen, nicht doppelt entwickeln oder vorhandenen Bestand ungefragt entfernen.

- Ein gemeinsamer versionierter, lokal und sicher nutzbarer Datenvertrag als Bibliothek/Protokoll statt zwingender Super-App oder zentralem Benutzerkonto. Optionale Verbindungspartner und je Datentyp/Richtung bewusst erteilte, widerrufbare Freigabe mit Datenquelle, Gerät/Profil, Originalmesszeit, Datenqualität und Schema-/Versionskompatibilität. Beispiele: ScootPit → ReisePit Roller-Ladezustand und Reichweitenschätzung; Auto-/Gespann-App → AutarPie bestätigter Gespannbetrieb, Zeitabschnitt (ggf. gezielt benötigter Standort), ohne vollständige private Fahrtroute; ReisePit → AutarPie freiwillig geplante Abwesenheitszeiten; AutarPie → ReisePit ausgewählte Akku-/Reichweitendaten, keine Wohnwagenbilanzen. Klassifikation von Fahrt und Zuständen nicht ungeprüft ableiten. Keine automatische Hardwaresteuerungsbefugnis, keine Community-Übertragung privater Daten aus Kopplung, keine standardmäßige zentrale Gesamtbiografie.
- Gemeinsame wiederverwendbare Module für Gestaltung/Kacheln, Profile soweit sinnvoll, Fahrtaufzeichnung, Datenaustausch, Import/Export und Datenschutzprüfungen, aber keine Abhängigkeit von einer installierten Schwester-App. Getrennte App-Pakete/Signaturen/Updates und lokale Datenhaltung, Fallback/Manuelleingabe bei fehlender Quelle, vorhandene fachliche Datensätze nicht löschen oder doppelt zählen. Gemeinsamer Community-Dienst nur für Reiseinformationen, nicht als universeller Speicher für alle Produkte. Bisherige App-Repositories und Veröffentlichungen nicht ungefragt umstrukturieren.
- Erste Web-Namensrecherche: AutoPit bereits u. a. Fahrzeugverwaltungssoftware (autopit.in, Google Play ro.autopitonline.app), CarPit bereits Fahrzeugkosten-App. BahnPit/ReisePit/FahrPit keine gleichnamige relevante App in erster Web-Suche gefunden (ReisePit als Nutzername, BahnPit vereinzelt als Nutzername, FahrPit nur sachfremder Treffer); FahrtenPit/KfzPit keine relevanten Web-Treffer. FahrPit als mögliche Alternative zur Prüfung, keine endgültige Auswahl. Diese Suche ist keine Markenfreigabe und keine Zusicherung der Verfügbarkeit. Vor Benennung/öffentlichem Start aktuelle gleichartige und ähnliche Kennzeichen, DPMAregister, EUIPO/WIPO, App-Stores und relevante Domains prüfen (https://www.dpma.de/recherchieren/schutzrechte-recherchieren/marken-recherchieren). Keine Namensregistrierung oder Umbenennung beauftragt.

Status: Familien-/Namenskonzept als Vorschlag vorgemerkt. Produktaufteilung und Namen offen; keine Implementierung, kein APK-Bau, keine Veröffentlichung, keine neue Freigabe.


### Ergänzung 31.12.2026 · Namensrichtung, multimodaler Zuschnitt und mögliche spätere Erweiterung

Tim bevorzugt ReisePit ausdrücklich gegenüber BahnPit, da der weitere Name unterschiedliche Verkehrsmittel abdeckt. BahnPit als separates Produkt deshalb derzeit nicht weiterverfolgen. Auto/Gespann können sowohl Reiseabschnitte in ReisePit (Planung, Navigation/Übergang zu Bahn, Bus, Fußweg oder Scooter) als auch Gegenstand einer möglichen spezialisierten FahrPit-App (Fahrtenbuch, Fahrzeugverwaltung, Kosten/Verbrauch) sein; gemeinsame Daten/Module statt doppelter Aufzeichnung. FahrPit gefällt als Arbeitsname, vor endgültiger Wahl wie vereinbart prüfen. AutarPie und ScootPit sind bestehende Namen; Tim erwägt alternativ eine einheitliche Pi-/Pie-Endung für die Familie (Namensvarianten noch nicht recherchiert, keine Umbenennung beschlossen). Einheitlichkeit alternativ über gemeinsame Darstellung/Markenfamilie statt Änderung etablierter Namen erreichen. Flugreisen sind als mögliche langfristige multimodale Erweiterung angesprochen, aber weder beauftragt noch Bestandteil eines ersten ReisePit-Ausbaus; zunächst Eingabemöglichkeit/Erweiterbarkeit gedanklich offenhalten, keine Flugplandaten/Flugbuchung ohne spätere ausdrückliche Umfangswahl. Keine Umsetzung, kein APK-Bau, keine Veröffentlichung.


### Ergänzung 31.12.2026 · Gestaltung des Viererblocks der Mobilitäts-/Autarkie-Apps

Tim gefällt der gemeinsame Viererblock unter „Pit-Apps“ mit vier individuell erkennbaren Produktnamen, unterscheidbaren Farben und kurzen Funktionsbezeichnungen. AutarPie: „Energie & Wohnen“; ScootPit: „E-Scooter“, ausdrücklich ein stilisiertes E-Tretroller-Symbol statt Fahrrad; FahrPit: „Auto & Gespann“ mit Autosymbol; ReisePit: bevorzugt „Reiseplanung & Community“ statt „Navigation“, da Letzteres zu stark mit Autonavigation assoziiert wird. Die gemeinsame Optik soll die vier Fach-Apps als Familie erkennbar machen, ohne Einzelfunktionen oder eigenständige Nutzung einzuschränken. Der Viererblock ist ein akzeptierter Gestaltungsvorschlag, keine neue/ersetzte App-Icon-Datei, kein Website- oder App-Umbau beauftragt. Namen zusätzlicher noch nicht veröffentlichter Apps bleiben vorbehaltlich der vereinbarten Namensprüfung.


### Ergänzung 31.12.2026 · Kurze Produktunterzeilen im Viererblock

Tim entscheidet für das Gestaltungskonzept: AutarPie „Autark leben“, ScootPit „E-Scooter“, FahrPit „Auto & Gespann“, ReisePit „Reiseplanung“. Diese kurzen Unterzeilen ersetzen die früheren Texte des Viererblocks. ReisePit-Community bleibt funktional ein wesentlicher Baustein für genauere und dynamische Reiseplanung, nicht primärer Zweck oder notwendiger Teil der sichtbaren Kurzbezeichnung. Zug-Symbol verdeutlicht den Bahn-Schwerpunkt, ohne andere Verkehrsmittel auszuschließen. Kein Wegfall der geplanten Community-Funktionen; keine Implementierung, keine Änderung bestehender App-Namen oder Icons, keine Veröffentlichung.


### Ergänzung 31.12.2026 · Einheitliche Ausrichtung der vier Markenfelder

Tim wünscht für den abschließenden Viererblock einheitliche Symbolhöhe und optische Icon-Größe, gemeinsame horizontale Grundlinien für alle App-Namen und Unterzeilen sowie gleich große Karten mit identischen Abständen. Kurze bestätigte Unterzeilen und Farbzuordnung unverändert bewahren. Erst einmal wirken lassen; keine weitere Gestaltungs-/Umsetzungsentscheidung oder Veröffentlichung beauftragt.


### Ergänzung 31.12.2026 · Letzte Anpassung der Kurzbezeichnungen und Scooter-Grafik

Tim entscheidet für FahrPit die schlichte funktionale Unterzeile „Fahrtenbuch“ statt „Auto & Gespann“. Das Autosymbol bleibt; Auto-/Gespannprofile gehören weiterhin zum möglichen Funktionsumfang. ScootPit-Symbol soll ein optisch ansprechender, eindeutig erkennbarer E-Tretroller sein (ausgewogene Proportionen, klarer Lenker, Trittbrett und zwei Räder), in gleicher optischer Größe und Strichstärke wie die anderen drei Symbole. Die übrigen Unterzeilen, Farben und gleichen Textgrundlinien unverändert lassen. Gestaltungskonzept, keine bestehenden App-Icons geändert, keine Umsetzung oder Veröffentlichung.


## 31.12.2026 · Pit-Apps · Übersichtlich geführte Journale und aufklappbare Ticker

Tim wünscht nachvollziehbare Journale nach Art eines Tickers mit kurzen Überschriften und aufklappbaren Details, damit bei umfangreichen Informationen nichts im Verlauf untergeht. Zwei sinnvolle Ebenen zur weiteren Abstimmung:
- Projekt-/Entwicklungsjournal je Fach-App: chronologisch datierte Kurzüberschriften, Kategorie (Idee, Entscheidung, Fehler, Prüfung, Veröffentlichung), Status (offen/vorgemerkt/umgesetzt/geprüft/veröffentlicht), aufklappbare Details und Verweise auf aktuelle Anforderungen, Quellstand und Nachweise. Gemeinsame Schnittstellenentscheidungen der App-Familie zuordnen. Überholte Entscheidungen als solche markieren statt löschen. Eine zentrale gültige Änderungssammlung je Produkt bzw. klar referenzierte gemeinsame Quelle erhalten; kein unkontrolliertes Verdoppeln oder Verstecken von offenen Punkten. Kompakte Übersicht, Filter/Suche und gut auffindbare offene Punkte; nicht bloß eine endlose Chat-/Textwand.
- ReisePit als Anwendungsfunktion: chronologisches Reisejournal je Reise mit Uhrzeit, prägnanter Überschrift, optional ausklappbaren Details (Plan-/Live-Änderung, Gleis, Störung, Vorschlag/gewählte Alternative, eigene Beobachtung/Bestätigung, Community-Meldung, tatsächliche Ankunft). Aktuell handlungsrelevante Meldung oben sichtbar; historische Meldungen und tatsächlicher Ablauf bleiben nachvollziehbar. Wiederholte gleichlautende Updates bündeln, wesentliche Änderungen erhalten, Quellen/Zeitpunkt/Datenqualität und Plan versus Realität kenntlich machen. Sortierung/Suche/Filter, zugeklappte kompakte Ansicht als Standard, optional nach Reisetag/Abschnitt gruppieren. Journal lokal halten, persönliche Daten/Beobachtungen nicht automatisch veröffentlichen; Community-Meldung separat freiwillig freigeben. Aufbewahrung, Export/Löschen und offline verfügbare Historie nach den Datenschutzvorgaben prüfen. Journal entlastet, ersetzt aber nicht die aktuelle Reisebegleitung oder deren wichtige Warnungen.

Status: Konzept und Ordnungsprinzip vorgemerkt. Noch kein neues Journal-UI, keine Umstrukturierung der bestehenden Sammlung, keine Implementierung oder Veröffentlichung.


### Ergänzung 31.12.2026 · ReisePit: persönliche Vorbereitung rückwärts vom Aufbruch planen

Die bestehende Anforderung „rechtzeitig zum Bahnhof“ (geplanter Startort oder aktueller Standort, Verkehrsmittel, gelernte Wegzeit, Zugang/Gleis, persönlicher Puffer und Livekorrektur) bleibt vollständig bestehen. Tim ergänzt die eigentliche Vorbereitung vor dem Aufbruch: pro Reise freiwillig erfassbare kurze Aufgaben/Dauern in frei wählbarer Reihenfolge, beispielsweise aufstehen, Frühstück, fertig machen, Roller/Begleitung vorbereiten, Sachen packen; wiederverwendbare Profile für morgens oder nachmittags und manuell änderbare Werte. ReisePit fragt fehlende benötigte Dauern gezielt ab, nutzt auf Wunsch gespeicherte Erfahrungswerte und berechnet rückwärts vom erforderlichen Aufbruch die Startzeit der Vorbereitung und optional Weckzeit; unnötige Aufgaben ausblenden, überlappende Aufgaben nicht doppelt zählen. Beispiel: Zug 06:42, Weg bis Bahnhof 15 min, Gleisweg 5 min, Reserve 10 min → Aufbruch 06:12; vorangehende Vorbereitung 35 min → Beginn/Weckzeit 05:37. Beispielwerte, keine Angaben zu Tims tatsächlich geplanter Reise. Bei späterer Reise analog Vorbereitungs-/Aufbruchserinnerung statt Wecker, wahlweise mit Vorwarnung. Geplanter Startort bleibt bei Ortswechsel erhalten, Live-Standort optional nach bisheriger Regel. Erinnerungen bei relevanten Plan-/Routenänderungen aktualisieren; gesetzten Wecker oder notwendige Aufbruchzeit nicht unbemerkt wegen unsicherer Verspätungsprognose nach hinten verschieben. Native Wecker-/Alarm-/Benachrichtigungsintegration und erforderliche Android-Berechtigungen vor Umsetzung praktisch prüfen, Bestätigung und Status des tatsächlichen gesetzten Weckers klar anzeigen, keine angeblich sichere Erinnerung ohne bestätigte Möglichkeit. Im Reisejournal geplanten/geänderten Aufbruch, Vorbereitungsplan und tatsächlichen Ablauf nachvollziehbar halten. Optional lernen nach ausreichenden tatsächlich bestätigten Zeiten, persönliche Reserven nie automatisch kürzen. Status: Ergänzung des bestehenden ReisePit-Konzepts, nicht umgesetzt.


### Ergänzung 31.12.2026 · Reisevorbereitung per Mehrfachauswahl

Tim wünscht eine kompakte Mehrfachauswahl der persönlichen Vorbereitungsschritte (z. B. Frühstück, Körperpflege, Anziehen, Packen, Roller vorbereiten, eigene Aufgaben). Je ausgewähltem Schritt individuelle Dauer direkt einstellbar: beliebige Minutenwerte, eigene Bezeichnung und Reihenfolge, bei Bedarf wiederverwendbare Profile/Vorgaben für verschiedene Reisen. Nur ausgewählte Schritte in Gesamtdauer und Rückwärtsplanung bis Aufbruch/Weckzeit einrechnen; auf Wunsch gleichzeitig erledigbare Schritte korrekt abbilden, keine ungefragte Parallelisierung. Bei Änderungen der Auswahl bzw. Dauer sofort Gesamtdauer, Beginn und geplanten Aufbruch nachvollziehbar aktualisieren. Freiwillige lernende Vorschläge aus bestätigten tatsächlichen Dauern, manuelle Werte/Reserven respektieren. Einfache Abwahl ohne Datenverlust des gespeicherten Profils. Konzept vorgemerkt, nicht implementiert.


### Fehler 31.12.2026 · Laufende Tagesprognose unterschreitet bereits erzielten Solarertrag

Praxisbefund AutarPie 3.7.1, 31.12. um 14:59: Solarertrag 65,43 Wh (88 % gemessen, kurze Interpolation), Tagesprognose fest 58 Wh (zuvor etwa 60 Wh), aktuelle Solarleistung 9 W, mobiler Tagesertrag 4,18 Wh geschätzt bei inzwischen deaktiviertem mobilen Modul. Tim hatte Standort/Ausrichtung und aktive Module geändert (nur 200 W fest, 90° WNW). Im gesicherten Oberflächenquellstand vom 22.12. berechnet solar-core.js forecastSingle fixed/mobile aus allen Stunden des Tages anhand der jeweils aktiven Konfiguration; Tagesbalken zeigt d.fixed/d.mobile, nicht Ist-bis-jetzt plus Restprognose. Das erklärt den Widerspruch grundsätzlich; konkreten Live-Auslöser der Änderung 60→58 nicht belegt. Vor Umsetzung mit aktuellem Repo abgleichen.

Laufende Tagesprognose getrennt nach passender Mess-/Ertragskategorie aus bereits vorliegendem Tagesertrag plus nichtnegativer Prognose ausschließlich der verbleibenden Zeit einschließlich anteiliger laufender Stunde bilden (keine doppelt gezählten Intervalle). Bereits erzielte Erträge auch nach Standort-, Ausrichtungs-, Modul- oder Aktivitätswechsel erhalten; künftige Zeit nach neuer Konfiguration berechnen. Mess-/Schätzanteile, Datenabdeckung, Lücken und Zeitstand offen kennzeichnen; fehlende Ist-Daten nicht als Null buchen. Bei fehlender Restprognose bekannte Teilsumme anzeigen und Rest offen lassen. Originale zeitgestempelte Modell-/Sollprognosen und Vergleichsgrundlage für Rückschau, Lernen und deren Vorlaufgewichtung unverändert erhalten, niemals nachträglich mit Ist-Werten schönrechnen. Heutige Akkuvorschau weiterhin ab aktuellem bestätigtem Akku, nicht vergangenen Solarertrag nochmals hinzufügen. Morgen und spätere Tage weiter mit erwarteter Konfiguration prognostizieren. Prüfungen: 65,43 Wh Ist gegenüber Modell 58 Wh; 4,18 Wh mobil vor Deaktivierung; mehrere Wechsel am selben Tag, Sonnenuntergang, lückenhafte/verspätete Werte und Tageswechsel; unveränderte historische Sollprognose. Status: Fehlerbeobachtung und Lösung vorgemerkt, nicht implementiert.


### Ergänzung 31.12.2026 · Konfigurationsbereinigter Soll-Ist-Vergleich

Tim präzisiert: unveränderliche ursprüngliche Prognose allein genügt bei Standort-/Anlagenwechsel nicht für eine faire Rückschau. Parallel dazu einen kontextbereinigten Vergleichswert berechnen, der pro Zeitabschnitt am jeweiligen historischen Standort die tatsächlich aktive Anlagenkonfiguration (Module, Verschaltung, Ausrichtung, Neigung, Reglerlimit/Verschattung und gültige Lernfaktoren) berücksichtigt. Änderungen mit Gültigkeitszeitpunkt erfassen; vergangene Abschnitte nicht auf die heutige Konfiguration umschreiben. Für die Vergleichsprognose möglichst die damals ausgegebenen Wettergrundlagen und deren Vorlauf verwenden; fehlende historische Einstrahlungsgeometrie/Standortgrundlage kennzeichnen, nicht spätere Wetterdaten als damalige Vorhersage ausgeben. Nachträgliche Modellrechnung mit tatsächlichem Wetter ggf. separat kennzeichnen. Leistungsskalierung 350→200 W (200/350) ist nur bei gleichartigen Bedingungen und ohne relevante nichtlineare Begrenzung als Näherung geeignet; unterschiedliche Ausrichtung, Verschaltung, Einstrahlung oder Reglerlimit verlangen kreis-/zeitbezogene Berechnung. Original-Soll, bereinigtes Soll, Ist und Grund der Abweichung im Tagesdetail unterscheidbar; Lernmodell mit passenden Abschnitten trainieren, Konfigurationswechsel nicht als Wetter-/Modellfehler werten. Tests: Teilabschaltung am Morgen/Mittag, anderer Azimut/Ort, Reglerbegrenzung und fehlende historische Wettergrundlage; Originalprognosen unverändert erhalten. Status: vorgemerkt, nicht implementiert.
