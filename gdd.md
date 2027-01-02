# Neon Dynasty // Deep-Space Trade Simulator — Game Design Document (GDD)

## 1. Projekt-Überblick

| Attribut | Wert |
|----------|------|
| **Name** | Neon Dynasty // Deep-Space Trade Simulator |
| **Version** | v1.5.0 |
| **Genre** | Cyberpunk-Noir-Weltraumhandelsspiel (Single-Player, Browser) |
| **Inspiration** | *Die Fugger 2* (Handels- & Wirtschaftssimulation) |
| **UI-Sprache** | Deutsch |
| **Speicherung** | Automatisch im Browser-`localStorage` unter Schlüssel `neon_dynasty_save_v1` (browsergebunden) |

**Kernspielidee:** Der Spieler ist ein interstellarer Frachtpilot. Er reist zwischen 8 Kolonien des Sonnen-Systems (später auch Offworld), handelt Waren, baut Fabriken und Depots, steigt in der Konzernhierarchie auf, bekämpft rivalisierende Syndikate, verwaltet Klone & Bio-Polizei-Verdacht, spielt den Aktienmarkt und nimmt Kredite auf. Alle Sounds und die Hintergrundmusik werden prozedural über die Web Audio API erzeugt (keine externen Audiodateien).

## 2. Tech-Stack & Versionen

| Technologie | Version | Zweck |
|-------------|---------|-------|
| React | 18.3.1 | UI-Framework |
| Vite | 6.0.1 | Build-Tool & Dev-Server |
| TypeScript | ^7.1.2 (strict) | Typsystem |
| Tailwind CSS | 4.0.0 | Styling (`@tailwindcss/vite`) |
| Lucide React | 0.460.0 | Icons |
| Web Audio API | – | Prozedurale Soundgenerierung |
| Vitest | ^5.1.2 | Unit-Tests |

**Build-Skripte (`package.json`):**
- `npm run dev` — Entwicklungs-Server (meist `http://localhost:5173`)
- `npm run build` — Produktions-Build in `dist/`
- `npm run preview` — Lokale Vorschau der Produktions-Build
- `npx tsc --noEmit` — Typprüfung (nach jeder Dateiänderung)

## 3. Spielmechaniken

### 3.1 Sternenkarte & Kolonien

Das Spiel beginnt auf **Earth (L.A.)**. Es existieren 8 Kolonien im Sonnen-System:

| Kolonie | ID | Risiko | Besonderheit | Verbindungen |
|---------|----|--------|--------------|--------------|
| Earth (L.A.) | `earth` | Niedrig | Überbevölkertes Konzernzentrum | luna, mars |
| Luna | `luna` | Niedrig | Sichere Umschlagplatz im Erdorbit | earth, mars, nexus |
| Mars | `mars` | Mittel | Industrielles Herz der Kolonien | earth, luna, nexus, elysium |
| Kronos-7 | `kronos` | Mittel | Asteroidenbergbau, günstiges He-3 | nexus, vulcanis |
| Nexus Prime | `nexus` | Mittel | Zentraler Raumhafen (Verbindung zu allen wichtigen Sektoren) | luna, mars, kronos, vulcanis, elysium, orion |
| Vulcanis | `vulcanis` | Hoch | Umkämpfte Grenzkolonie | kronos, nexus, orion |
| Elysium-4 | `elysium` | Niedrig | Agrarkolonie, günstige Synth-Bio-Produktion | mars, nexus, orion |
| Orion Rift | `orion` | Hoch | Ferner Sprungtor-Sektor, extreme Gewinnspannen | vulcanis, nexus, elysium |

**Reisen:** Klick auf einen erreichbaren (cyan) Marker auf der Sternenkarte. Treibstoffkosten abhängig vom Ziel-Risiko (low = 300 CR, medium = 500 CR, high = 800 CR). Bei Ankunft produzieren eigene Fabriken automatisch. Risiko für ein Noir-Event (low = 10 %, medium = 25 %, high = 45 %).

### 3.2 Waren

#### Kern-Waren (`GOODS`)

| ID | Name | Basispreis | Kategorie | Rezept |
|----|------|------------|-----------|--------|
| `he3` | He-3 Treibstoff | 120 CR | Rohstoff | — |
| `ore` | Seltene Erden | 180 CR | Rohstoff | — |
| `synthBio` | Synth-Bio Nahrung | 320 CR | Veredelt | { he3: 1, ore: 1 } |
| `synthWorkers` | Synth-Workers | 650 CR | Hightech | { ore: 2, synthBio: 1 } |

#### Fugger-Stil Handelszertifikate (`TRADE_GOODS`, Tier I–III)

15 zusätzliche Waren (korn, fisch, bier, wolle, holz, rind, erz, wein, fell, glas, salz, tuch, silber, pfeffer, waffen) mit Basispreisen von 6 CR bis 150 CR.

#### Produktionswaren (`PRODUCTION_GOODS`)

6 Produktionsgüter (korn, garn, fleisch, chem, chips, kyber) mit eigenen Produktionsraten und Replikat-Kosten.

### 3.3 Handel & Preisfindung

Preisformel:
```
price = round( good.basePrice
             * colony.modifiers[good.id] || 1
             * (1 + wave + rivalPressure + marketPressure)
             * officeBonus (0.92 bei officeIdx >= 2)
             * specialtyFactor (0.75 main product / 1.4 desired good)
           )
minPrice = 25
wave = Math.sin((turn + colony.name.length) * 0.7) * 0.12
```

- **Kolonien-Modifikator:** Jede Kolonie hat eigene Preise pro Ware.
- **Rivalen-Druck:** Mehr Rivalen = höhere Preise.
- **Zufällige Schwankung:** Sinus-Welle basierend auf Turn und Kolonienname.
- **Büro-Bonus:** Ab Büro-Stufe 2: −8 % beim Kauf.
- **Marktsättigung:** Eigene Verkäufe drücken den lokalen Preis.

### 3.4 Produktion & Fabriken

- Eine Fabrik kostet 12.000 CR.
- Fabriken produzieren automatisch bei Ankunft auf der Kolonie, wo sie gebaut wurden, sofern Rohstoffe im Frachtraum verfügbar sind.
- **Rezepte:**
  - Synth-Bio: 1× He-3 + 1× Seltene Erden → 1× Synth-Bio
  - Synth-Workers: 2× Seltene Erden + 1× Synth-Bio → 1× Synth-Workers
- Produktions-Einstellungen: Replikanten-Anzahl und Sektoren pro Ware.

### 3.5 Depots & Lager

- Ein Depot kostet 8.000 CR.
- Basis-Kapazität: 25 Plätze, pro Upgrade-Stufe +25 Plätze.
- Upgrade-Kosten: 5.000 CR pro Stufe.
- Waren können zwischen Schiff und Depot eingelagert/entnommen werden.

### 3.6 Aktienmarkt (Neo-Börse)

| Aktie | ID | Basispreis | Volatilität | Faktion | Besonderheit |
|-------|----|------------|-------------|---------|--------------|
| Tyrell Corporation | `tyrell` | 100 CR | 0.04 | tyrell | Bioengineering & Replicant-Produktion |
| Wallace Corp | `wallace` | 120 CR | 0.05 | wallace | Neuere Replicant-Generation, Weltraumkolonisation |
| Underworld Syndicate | `underworld` | 40 CR | 0.10 | underworld | Illegale Waren, Schwarzmarkt, erhöhte Volatilität |
| Citizen Trust | `citizen` | 80 CR | 0.02 | citizens | Zivilbank, stabiler Wert |

- Kursschwankung: Bei jedem `Warte`-Turn schwanken Kurse um ±volatilität.
- Underworld-Aktien erhöhen Heat bei Handel und beeinflussen Faction-Reputation (Police −2, Underworld +2).
- Portfolio-Ansicht mit Menge und Durchschnittspreis.

### 3.7 Kredite & Finanzen

- **Kredit aufnehmen:** +15.000 CR Guthaben, +15.000 CR ausstehender Kredit, Fälligkeit in 12 Turns.
- **Schulden tilgen:** Bis zum verfügbaren Guthaben.
- **Zinsen:** 5 % des offenen Kredits bei jedem `Warte`-Turn (automatisch abgezogen).
- Kredit-Bank ist ein eigener Tab im UI.

### 3.8 Heat / Ermittlungs-Level

| Bereich | Bedeutung |
|---------|-----------|
| 0–39 | Normal, keine Einschränkungen |
| 40–69 | Erhöhte Polizeiaufmerksamkeit (amber im Header) |
| 70–100 | Kritisch (rot mit Pulse im Header), häufigere Events |

- Heat steigt bei illegalen Aktionen (Schwarzmarkt, Underworld-Aktien).
- Heat sinkt um −1 pro `Warte`-Turn.
- Hohe Heat erhöht die Chance auf Noir-Events (z. B. Razzia).
- Ab Heat ≥ 80 sind illegale Aktien gesperrt.

### 3.9 Faction-Reputation

| Faktion | ID | Startwert | Bedeutung |
|---------|----|-----------|-----------|
| Polizei | `police` | 50 | Beeinflusst Razzia-Wahrscheinlichkeit |
| Tyrell | `tyrell` | 50 | Konzern-Reputation |
| Wallace | `wallace` | 50 | Konzern-Reputation |
| Underworld | `underworld` | 30 | Kriminelle Kontakte, beeinflusst Event-Häufigkeit |
| Citizens | `citizens` | 50 | Bürgerliche Akzeptanz |

- Werte zwischen −100 und +100.
- Werden durch Entscheidungen bei Noir-Events und Aktienmarkt-Handel geändert.
- Beeinflussen Preise, Zutritt, Missionsverfügbarkeit, Razzia-Wahrscheinlichkeit.

### 3.10 Noir-Events

Bei jedem `Warte`-Turn besteht eine Basis-Chance von ~15 % auf ein Event. Die Chance steigt mit höherem Heat und positiver Underworld-Reputation. Während ein Event aktiv ist, blockiert ein Modal das Spiel bis zur Entscheidung.

| Event | Titel | Auswahlmöglichkeiten |
|-------|-------|---------------------|
| `pirates` | Piraten-Hinterhalt im Asteroidenschatten | Schutzgeld zahlen (-2.500 CR) / Durchbruch wagen (50 % Risiko, Gewinn 1.500 CR / Verlust 6.000 CR) |
| `raid` | Razzia der Bio-Polizei | Beamten bestechen (-3.000 CR, −2 Reputation) / Offizielle Prüfung zulassen (-1.000 CR, +5 Reputation) |
| `smuggler` | Geheimnisvoller Informant in der Neon-Bar | Daten kaufen (-4.000 CR, Risiko, Gewinn 11.000 CR) / Angebot ignorieren (0 CR, +1 Reputation) |

Das "Razzia"-Event erscheint nur bei Heat ≥ 30.

### 3.11 Dynasty & Intrigen

- **Klone:** Jeder Klon kostet 20.000 CR und erhöht den Bio-Polizei-Verdacht um 25 %. Klone dienen als Reserve-Oberhaupt.
- **Verdacht (Suspicion):** Steigt bei Klonkauf. Bei 100 % drohen Konsequenzen durch die Bio-Polizei.
- **Sabotage:** Kosten 5.000 CR. Zieht einem rivalisierenden Syndikat 9.000 CR ab.
- **Rivalen:** 3 gegnerische Syndikate (Vance Syndicate auf Mars, Kestrel Bio-Corp auf Elysium, Mori Heavy Ind. auf Kronos) mit eigenen Credits und Reputation.

### 3.12 Konzern-Ämter / Büros

Ämter müssen nacheinander freigeschaltet werden (nur das nächste Amt ist käuflich):

| Stufe | Titel | Kosten | Bonus |
|-------|-------|--------|-------|
| 0 | Freier Frachtpilot | 0 CR | Keine Boni |
| 1 | Sektor-Inspektor | 15.000 CR | −10 % Zoll & Hafensteuern |
| 2 | Zoll-Kommissar | 45.000 CR | +15 % Handelsspanne (Verkauf) |
| 3 | Direktor der Bio-Polizei | 120.000 CR | Immunität gegen Razzien |
| 4 | Oberster Konzern-Gouverneur | 300.000 CR | System-Monopol & Sieg |

Der Kauf des Amtes "Oberster Konzern-Gouverneur" gilt als Sieg, das Spiel kann aber weitergespielt werden.

### 3.13 Mitarbeiter (Employees)

| Eigenschaft | Beschreibung |
|-------------|--------------|
| Rollen | `trader`, `spy`, `smuggler`, `bodyguard`, `technician` |
| `discretion` | 0–100, reduziert Heat bei Schwarzmarkt-Handel |
| `combat` | 0–100, schützt bei Razzien und Sabotage |
| `trade` | 0–100, bessere Kauf-/Verkaufspreise |
| `tech` | 0–100, Fabrik-Effizienz und Unterhalt |
| `hireCost` | Einstellungskosten |
| `wagePerTurn` | Gehalt pro Turn |
| `hiredAt` | Turn des Einstellungszeitpunkts |

Maximale Mitarbeiter-Anzahl (`employeeSlots`) skaliert mit Büro-Stufe (Start: 2).

### 3.14 Fahrzeuge

| Typ | Beschreibung |
|-----|--------------|
| `ships` | Raumschiffe für interstellare Reisen |
| `groundVehicles` | Bodennfahrzeuge für Kolonien |
| `atmosphericVehicles` | Atmosphärische Flugfahrzeuge |

### 3.15 Habitationen & Niederlassungen

- **Habitationen:** Wohnmodule für Mitarbeiter/Klone.
- **Niederlassungen (`branchOffices`):** Eigene Büros pro Kolonie mit `turnOpened` und `level`.

### 3.16 Wetter

| Wettertyp | Auswirkung |
|-----------|------------|
| `clear` | Normal |
| `acidRain` | Beeinträchtigt Reiserisiko, Sichtbarkeit, Markt |
| `smog` | Beeinträchtigt Reiserisiko, Sichtbarkeit, Markt |
| `darkness` | Beeinträchtigt Reiserisiko, Sichtbarkeit, Markt |

Das aktuelle Wetter hält `weatherTurns` Turns an.

### 3.17 Voight-Kampff / Replicant-Status

- Pro Mitarbeiter: `human` | `replicant` | `unknown` (`employeeReplicantStatus`).
- Minispiel zur Replicant-Erkennung bei NPCs/Mitarbeitern.
- Erfolg → Replicant entlarvt (Belohnung oder Gefahr).
- Fehlschlag → Reputationverlust oder Angriff.

### 3.18 Spinner-Upgrades

| Upgrade | Wirkung |
|---------|---------|
| `fuelEfficiency` | Geringerer Treibstoffverbrauch |
| `cargoCapacity` | Höhere Frachtkapazität |
| `stealth` | Bessere Tarnung bei illegalen Aktionen |

### 3.19 Replicant-Jagd (Kopfgeld)

- Aktive Kopfgeld-Mission: `{ targetId, targetName, reward, deadline, colonyId }`.
- Belohnung durch Korporationen oder Privatpersonen.
- `replicantBountiesCollected`: Gesamt gesammelte Belohnungen.

### 3.20 Offworld-Colonies (Phase 6)

Zweiter Spielbereich jenseits des Sonnen-Systems, erreichbar über Sprungtore von Earth:

| Kolonie | ID | Risiko | Sprungtor-Kosten |
|---------|----|--------|------------------|
| Titan | `titan` | Mittel | 15.000 CR |
| Ganymed | `ganymed` | Mittel | 18.000 CR |
| Kallisto | `kallisto` | Hoch | 22.000 CR |

**Emigration:** Spieler kann zu Offworld-Colonies emigrieren (`emigrated: true`), Spielende-Alternative.

### 3.21 Korporations-Events (Phase 6)

Globale Events zwischen Tyrell, Wallace und Underworld, die den Markt beeinflussen:

| Event | Dauer | Besonderheit |
|-------|-------|--------------|
| `tyrell_wallace_war` | 6 Turns | Offener Handelskrieg, Preise schwanken stark |
| `replicant_uprising` | 4 Turns | Produktion gestoppt, Heat erhöht |
| `underworld_truce` | 5 Turns | Schwarzmarkt-Öffnung erleichtert, Heat sinkt |

Hohe Faction-Reputation bei der betreffenden Faktion (`blockRepThreshold`) kann das Event blockieren.

### 3.22 Jahresende & Fixkosten

Bei jedem Jahresende (Monat 12):
- Crew-Löhne: `crew × 1.000 CR` pro Jahr.
- Fabrik-Unterhalt: `Anzahl Fabriken × 2.500 CR` pro Jahr.
- CEO altert um 1 Jahr. Ab 75 Jahren steigt die Todeswahrscheinlichkeit.
- Bei CEO-Tod übernimmt ein Klon (Alter zurückgesetzt auf 30) oder die Dynastie wird liquidiert.
- Gerichtsprozess basierend auf `suspicion` (Bio-Polizei-Anklage): Urteile können Freispruch, Geldstrafe oder Gefängnis sein.
- Konzernratswahl: Reputation-Änderung ±5/−10 und Wahlkampfspenden.

### 3.23 Schwarzmarkt

Illegale Waren können über den Schwarzmarkt gekauft und verkauft werden. Jeder Schwarzmarkt-Handel erhöht `blackMarketExposure`. Bei zu hohem Exposure wird der Schwarzmarkt für eine gewisse Anzahl Turns gesperrt (`blackMarketClosedUntil`). Heat steigt bei illegalen Aktionen.

### 3.24 Missionen / Aufträge

Das Missionen-Menü bietet Aufträge mit Zeitlimit und Belohnung:
- `delivery`: Ware an eine Zielkolonie liefern.
- `smuggling`: Illegale Ware transportieren ohne Detection.
- `espionage`: Informationen bei einer Kolonie beschaffen.
- `bounty`: Replicant-Jagd / Kopfgeldmission.
- `sabotage`: Rivalen-Syndikat schädigen.
Erfolgreiche Missionen geben Credits und Reputation; gescheiterte Missionen können Heat oder Verdacht erhöhen.

### 3.25 Werbung

Der Spieler kann Werbung schalten (`advertiseAction`), um für eine begrenzte Zeit Verkaufspreise oder Kaufpreise zu verbessern. Kosten und Dauer hängen von der gewählten Intensität ab.

### 3.26 Hochzeit / Allianz

Der Spieler kann heiraten (`marriedTo`, `weddingTurn`). Eine Heirat bringt Mitgift oder Verbindungen zu anderen Syndikaten/Kolonien und beeinflusst Reputation sowie Event-Optionen.

### 3.27 Gerichtsverhandlung / Bio-Polizei-Anklage

Bei hohem Verdacht (`suspicion`) kann ein Gerichtsprozess ausgelöst werden. Der Spieler kann Anwälte engagieren und in Verhandlungsphasen Entscheidungen treffen. Mögliche Urteile: Freispruch, Geldstrafe, Gefängnis. Das Ergebnis beeinflusst Reputation, Heat und Zugang zu illegalen Kanälen.

### 3.28 Frachtraum-Erweiterung

### 3.28 Frachtraum-Erweiterung

Der Frachtraum (`cargoCap`) kann für `CARGO_EXPANSION_COST` Credits erweitert werden. Jede Erweiterung erhöht die maximale Ladungskapazität für den interstellaren Transport.

### 3.28c Warenpreis-Boden (Phase 9.4 Balancing)

Der Mindestpreis für Waren war früher starr auf 25 CR festgelegt (`Math.max(25, …)`), was günstige Handelsgüter (Korn 6, Fisch 8, Bier 10, …) künstlich verteuerte – ihr Preis konnte nie unter 25 fallen. Neu: `minPrice = max(1, round(basePrice × 0.25))`. Beispiel: Korn base 6 → Mindestpreis 2 CR; He-3 base 120 → Mindestpreis 30 CR. Das macht Grundnahrungsmittel handelbar, High-Tech-Güter behalten ihren Wert.

### 3.29b Kredit-Zinsen: einfacher Zins statt Zinseszins (Phase 9.4 Balancing)

Bisher: 5 % pro Turn auf den Kreditbetrag, Zinsen wurden **vollständig zur Schuld addiert** (Zinseszins), gleichzeitig aus den Credits abgezogen. Effektiv 1.05^12 ≈ 80 % Gesamtkosten bei 12 Turns Laufzeit.
Neu: **Einfacher Zins** – Zinsen werden primär aus den Credits bezahlt; **nur ein nicht bezahlbarer Fehlbetrag wird der Kreditschuld zugeschlagen** (Kapitalisierung bei Zahlungsunfähigkeit). Bei ausreichenden Credits bleibt `loanAmount` konstant. Das ist fairer und entspricht Fugger-2-Logik (Zinsen = laufender Kostenblock, keine Schuldenfalle).
### 3.30 Endgame & Siegbedingung (Phase 10)

Der Kauf des höchsten Konzern-Amts (Büro-Stufe 4, `OFFICE_VICTORY_LEVEL`, „Oberster Konzern-Gouverneur", 300.000 CR) löst den Sieg aus. Die Logik ist als pure Action `buyOfficeAction(state, office)` in `src/services/officeActions.ts` gekapselt: Kosten abziehen, `officeIdx` setzen, `victory: true` und `victoryAtTurn` merken; bei zu wenig Credits wird `null` zurückgegeben (UI zeigt Fehler-Log + Error-Sound). `PoliticsMenu` nutzt diese Action.

Der `VictoryScreen` (`src/components/VictoryScreen.tsx`) zeigt als Fullscreen-Overlay die Final-Statistiken (Credits, Spielzug, Jahr, CEO-Alter, Büro-Stufe) sowie den **Highscore**: der höchste je erreichte Credits-Stand bei einem Sieg wird unter `HIGHSCORE_KEY` (`neon_dynasty_highscore_v1`) in localStorage persistiert und nur überschrieben, wenn er übertroffen wird. Buttons: „Neues Spiel" (resetGame → Hauptmenü) und „Beenden" (window.close).

### 3.28b Fabrik-Baukosten nach Kolonie-Risiko (Phase 9.2 Balancing)

Fabrik-Baukosten sind nicht mehr flach, sondern skalieren mit dem Kolonie-Risiko über `getFactoryCost(colony.risk)`: Basispreis `FACTORY_COST` (12.000 CR) × `FACTORY_RISK_MULTIPLIER` (low ×1.0 / medium ×1.2 / high ×1.4), kaufmännisch auf 100 CR gerundet. Beispiel: Orion Rift (high) kostet 16.800 CR statt 12.000 CR. Begründung: risikoreiche Grenzkolonien mit den höchsten Preis-Modifikatoren sollen nicht zum Billigpreis erschließbar sein; sichere Kernkolonien bleiben beim Fugger-Basispreis. Die Konstanten sind in `constants.ts` und im Legacy-Doppelpass `constants.js` identisch gepflegt, da der Vite-Resolver `.js` vor `.ts` auflöst.

### 3.29 Saison-System

Das Spiel kennt vier Jahreszeiten (Frühling, Sommer, Herbst, Winter) definiert in `SEASONS` mit `SEASONAL_CATEGORY_MODIFIERS`. Jede Jahreszeit beeinflusst Warenkategorien unterschiedlich (z. B. Nahrungsmittel billiger nach der Ernte, Treibstoff teurer im Winter). Die saisonalen Modifier steuern die Preisfindung zusätzlich zur Sinus-Welle.

## 4. Benutzeroberfläche (UI)

### 4.1 Tabs (Hauptnavigation)

| Tab | Symbol | Beschreibung |
|-----|--------|--------------|
| Sternenkarte | 🚀 | Reise zwischen Kolonien |
| Handel & Fabriken | 📦 | Waren kaufen/verkaufen, Fabriken bauen, Frachtraum erweitern |
| Aktienmarkt | 📈 | Aktien kaufen/verkaufen, Kurstafel, Portfolio |
| Dynastie & Intrigen | 👥 | Klone züchten, Rivalen sabotieren |
| Konzern-Ämter | 🏆 | Beförderungen kaufen und Boni freischalten |
| Kredit-Bank | 🏛️ | Kredite aufnehmen und Schulden tilgen |

### Zusätzliche Gebäude-Menüs & Submenüs

| Menü | Datei | Beschreibung |
|------|-------|--------------|
| Rathaus | `src/components/TownHallMenu.tsx` | Rathaus-Interaktionen und lokale Politik |
| Börse / Exchange | `src/components/ExchangeMenu.tsx` | Warenbörse mit aktuellen Preisen pro Kolonie |
| Sektoren | `src/components/SektorenMenu.tsx` | Sektoren-Übersicht und Produktions-Status |
| Dock | `src/components/DockMenu.tsx` | Reise zwischen Standorten und Fracht-Handling |
| Offworld | `src/components/OffworldMenu.tsx` | Offworld-Colonies (Titan, Ganymed, Kallisto) und Emigration |
| Korporations-Events | `src/components/CorporationEventMenu.tsx` | Globale Korporations-Events (Tyrell vs. Wallace, etc.) |
| Event-Panel | `src/components/EventPanel.tsx` | Noir-Event-Entscheidungen (Modal) |
| Submenüs | `src/components/submenus/` | Atmospheric, Depot, Fleet, Ground, Habitation, Office |

### 4.2 Kopfzeile (Header)

| Element | Bedeutung |
|---------|-----------|
| Auto-Save | Zeitpunkt der letzten automatischen Speicherung |
| Credits | Aktuelles Guthaben |
| Frachtraum | Belegt / Kapazität |
| Alter / Klone | Alter des CEO und Anzahl Klone |
| Monat | Aktueller Spielzug (erhöht sich bei jedem `Warte`) |
| Heat | Ermittlungs-Level 0–100 (farbkodiert: grau/amber/rot) |
| Reputation | 👮 Police / 🌑 Underworld |
| BGM | Hintergrundmusik ein/aus |
| Audio | Alle Soundeffekte stumm schalten |
| Reset | Spielstand löschen und neu starten |

### 4.3 Bordcomputer-Logbuch

Im rechten Seitenpanel werden alle wichtigen Ereignisse chronologisch aufgelistet (max. 15 Einträge, neueste vorne).

### 4.4 Ereignis-Fenster (Modal)

Bei einem Noir-Event erscheint ein Popup mit Ereignistitel, Beschreibung und 2 Auswahlmöglichkeiten mit verschiedenen Outcomes.

### 4.5 UI-Styling

Alle Menüs folgen dem gleichen Muster:
- `bg-slate-950/80 backdrop-blur-lg`
- `border border-cyan-500/30 rounded-xl`
- Icons aus `lucide-react`
- Cyan-500/30 Akzente

Submenüs unter `src/components/submenus/` (Atmospheric, Depot, Fleet, Ground, Habitation, Office) nutzen dieselben Styling-Konventionen und werden aus den jeweiligen Hauptmenüs aufgerufen.

## 5. Datenmodell (GameState)

Das zentrale `GameState`-Interface ist in `src/types/state.ts` definiert. Wichtige Felder:

| Feld | Typ | Beschreibung |
|------|-----|--------------|
| `turn` | `number` | Aktueller Spielzug |
| `credits` | `number` | Guthaben in CR |
| `debt` | `number` | Schulden |
| `locationId` | `string` | Aktuelle Kolonie-ID |
| `cargoCap` | `number` | Frachtkapazität |
| `cargo` | `Record<string, number>` | Ladung an Bord |
| `factories` | `Record<colonyId, goodId>` | Gebaute Fabriken pro Kolonie |
| `ownedColonies` | `string[]` | Besitzte Kolonien |
| `market` | `Record<colonyId, Record<goodId, number>>` | Lokale Marktpreise |
| `officeIdx` | `number` | Aktueller Büro-/Amt-Index (0–4) |
| `age` | `number` | Alter des CEO |
| `clones` | `number` | Anzahl Klone |
| `suspicion` | `number` | Bio-Polizei-Verdacht (0–100) |
| `reputation` | `number` | Allgemeine Reputation (0–100) |
| `blackMarketExposure` | `number` | Versteckter Exposure-Wert |
| `blackMarketClosedUntil` | `number` | Turn bis Schwarzmarkt gesperrt bleibt |
| `timeOfDay` | `'day' \| 'night'` | Tageszeit |
| `heat` | `number` | Ermittlungs-Level (0–100) |
| `factionReputation` | `Record<string, number>` | Reputation pro Faktion (−100..+100) |
| `loanAmount` | `number` | Ausstehender Kredit |
| `loanInterestRate` | `number` | Zinssatz pro Turn (z. B. 0.05) |
| `loanDueTurn` | `number \| null` | Fälligkeit des Kredits |
| `stocks` | `Record<string, { amount, avgPrice }>` | Aktienbesitz |
| `stockPrices` | `Record<string, number>` | Aktuelle Aktienkurse |
| `rivals` | `Rival[]` | Rivalisierende Syndikate |
| `depots` | `Record<string, Depot>` | Gelagerte Waren pro Kolonie |
| `depotLevels` | `Record<string, number>` | Depot-Upgrade-Stufen |
| `employees` | `Employee[]` | Angestellte Syndikats-Mitarbeiter |
| `employeeSlots` | `number` | Maximale Mitarbeiter-Anzahl |
| `branchOffices` | `Record<string, { turnOpened, level }>` | Eigene Niederlassungen |
| `logs` | `string[]` | Ereignis-Log (max. 15) |
| `activeEvent` | `NoirEvent \| null` | Aktives Noir-Event |
| `eventHistory` | `string[]` | Historie abgeschlossener Events |
| `weather` | `'clear' \| 'acidRain' \| 'smog' \| 'darkness'` | Aktuelles Wetter |
| `weatherTurns` | `number` | Verbleibende Wetter-Turns |
| `employeeReplicantStatus` | `Record<string, 'human' \| 'replicant' \| 'unknown'>` | Voight-Kampff-Status |
| `spinnerUpgrades` | `{ fuelEfficiency, cargoCapacity, stealth }` | Spinner-Upgrades |
| `activeReplicantHunt` | `{ targetId, targetName, reward, deadline, colonyId } \| null` | Aktive Kopfgeld-Mission |
| `replicantBountiesCollected` | `number` | Gesammelte Kopfgeld-Belohnungen |
| `currentRealm` | `'earth' \| 'offworld'` | Spielbereich |
| `offworldColonies` | `Record<string, { turnDiscovered, level }>` | Offworld-Kolonien |
| `corporationEvent` | `CorporationEvent \| null` | Aktives globales Korporations-Event |
| `emigrated` | `boolean` | Spieler emigriert zu Offworld |
| `year` | `number` | Spieljahr (Start: 2147) |
| `crew` | `number` | Crew-Größe |
| `tutorial` | `Tutorial` | Tutorial-Status |
| `production` | `Production` | Produktionseinstellungen |
| `productionPrices` | `ProductionPrices` | Produktionspreise |
| `showYearEndReport` | `boolean` | Jahresabschluss-Bericht anzeigen |
| `yearEndReports` | `YearEndReport[]` | Historie der Jahresabschlüsse |

## 6. Speicherung

- **Mechanismus:** Automatischer Auto-Save nach jeder Zustandsänderung.
- **Schlüssel:** `neon_dynasty_save_v1` (definiert in `src/data/constants.ts` als `STORAGE_KEY`).
- **Speicherort:** Browser-`localStorage`.
- **Einschränkung:** Der Speicherstand ist browsergebunden. Beim Löschen des Browser-Cache oder dem Öffnen in einem anderen Browser ist der Fortschritt weg.
- **Reset:** Mit dem Reset-Button kann der Spielstand manuell gelöscht und ein neues Spiel gestartet werden.

## 7. Sound-Engine

Die `SoundEngine`-Klasse (`src/utils/soundEngine.js`) erzeugt alle Töne prozedural:

- **BGM:** 4-Akkord-Folge (Dm7, Bbmaj7, Cmaj7, A7sus) mit Bass, Pad und Arpeggio.
- **SFX:** Klick, Handel (kaufen/verkaufen), Warp-Sprung, Alarm, Fehler, Erfolg.

Alle Töne werden mit `OscillatorNode`, `BiquadFilterNode` und `GainNode` der Web Audio API erzeugt. Keine externen Audiodateien.

## 8. Implementierungsphasen (Roadmap)

| Phase | Fokus | Status | Liefergegenstand |
|-------|-------|--------|------------------|
| 1 | Foundation | Done | Save/Load, Hauptmenü, Zeitsteuerung |
| 2 | Wirtschaft | Done | Kredite, Zinsen, Heat, Reputation, Aktienmarkt |
| 3 | Noir-Events & Untergrund | Done | Zufällige Events, Event-Panel, Heat- & Reputation-UI |
| 4 | Syndikat | Done | Mitarbeiter, eigene Betriebe, globaler Lager |
| 5 | Blade Runner | Done | Voight-Kampff, Replicant-Jagd, Spinner-Upgrades, Wetter |
| 6 | Welt | Done | Offworld-Colonies, Korporations-Events, Emigration |
| 7 | Qualitätssicherung & Stabilität | Done | Bugfix: `tickMissionsAction` läuft nicht gegen undefined `missions` ab; alle 6 `waitActions`-Tests grün |
| 8 | Testabdeckung | Done | Vitest-Tests für `gameActions` (Barrel), `marketActions`, `depotActions`, `factoryActions`, `employeeActions`, `weatherActions`, `voightKampffActions`, `replicantHuntActions`, `offworldActions`, `corporationEvents` |
| 9 | UI/UX & Balancing | Done | Toast-System; Fabrik-Kosten risikoskaliert via `getFactoryCost` (9.2); Responsive-Menüs (9.3); Warenpreis-Boden dynamisch `basePrice×0.25` statt starrer 25 CR (9.4); Kredit-Zinsen als einfacher Zins ohne Kapitalisierung (9.4) |
| 10 | Endgame & Siegbedingung | Done | Kauf von Büro-Stufe 4 löst Sieg aus (`buyOfficeAction`), `VictoryScreen` mit Final-Statistiken, Highscore (`HIGHSCORE_KEY` in localStorage) und Neustart-Option; Tests: `officeActions` 4/4, `VictoryScreen` 4/4 |
| 11a | Dynastie-Modul | Offen | Heirat, Kinder, Erbe, Generationenwechsel, `dynasty` Feld im `GameState` |
| 11b | Politik-Update | Offen | Stadtrat pro Kolonie, Zölle/Marktgebühren beeinflussen, Bestechung |
| 11c | Automatisierte Handelsrouten | Offen | Route definieren, Waren automatisch transportieren lassen, Unterhaltskosten |
| 11d | Produktionsketten | Offen | Mehrstufige Rezepte (z. B. `he3` → Treibstoffzellen → Antriebs-Upgrades) |
| 11e | Aktive Rivalen-KI | Offen | Rivalen kaufen/verkaufen autonom, Preiskriege, Sabotage-Optionen |
| 11f | Ledger-Erweiterung | Offen | Detaillierte Gewinn-/Verlustrechnung pro Turn/Monat |

## 9. Bekannte Einschränkungen

- **Kein Multiplayer:** Das Spiel ist rein single-player.
- **Browser-Speicher:** Fortschritte sind an den Browser und das lokale `localStorage` gebunden.
- **Kein klassisches Spielende:** Der Kauf des Amtes "Oberster Konzern-Gouverneur" (300.000 CR) gilt als Sieg, das Spiel kann aber weitergespielt werden.
- **Audio-Blocking:** Manche Browser blockieren Audio bis zur ersten Nutzerinteraktion ("Audio"-Button im Header prüfen).
- **Encoding:** Deutsche UI-Texte sind korrektes UTF-8 (kein Mojibake wie `Ã¼`).

## 10. Offene Fragen / Entscheidungen (gelöst)

- **Turn-basiert vs. Echtzeit:** Turn-basiert (wie *Die Fugger 2*). Jeder `Warte`-Turn verbraucht Zeit, triggert Events, Zinsen und Produktion. Keine Echtzeit-Uhr.
- **Anzahl Standorte initial:** 8 Kolonien (alle im GDD Section 3.1 definiert). Keine Reduzierung auf 4–6 nötig, da Sternenkarte alle 8 bereits unterstützt.
- **Illegale Kanäle:** Schwarzmarkt bleibt der einzige illegale Kanal. Schmuggel-Aufträge sind als Noir-Event-Option integriert (kein separates Menü).
- **Persistenz:** LocalStorage bleibt das einzige Speicher-Backend (Schlüssel `neon_dynasty_save_v1`). IndexedDB nicht benötigt für MVP.

---

*Letzte Aktualisierung: Dezember 2026*