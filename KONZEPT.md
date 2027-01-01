# Konzept — Neon Dynasty (Fugger 2 × Blade Runner)

## 1. Projekt-Überblick (v1.5.0)

Wirtschaftssimulation im Stil von *Die Fugger 2* im *Blade Runner*-Universum. Der Spieler führt ein Syndikat zwischen 8 Kolonien des Sonnensystems, handelt Waren, baut Fabriken, steigt in der Konzernhierarchie auf und verwaltet Klone & Bio-Polizei-Verdacht. Alle Sounds & die Hintergrundmusik werden prozedural über die Web Audio API erzeugt (keine externen Audiodateien).

**Tech-Stack:** React 18.3.1, Vite 6.0.1, TypeScript ^7.1.2 (strict), Tailwind CSS 4.0.0, lucide-react 0.460.0, Vitest ^5.1.2.

**Speicherung:** Automatischer Auto-Save im Browser-`localStorage` unter Schlüssel `neon_dynasty_save_v1`.

## 2. Bestehende Menüs & UI

| Menü | Datei | Beschreibung |
|------|-------|--------------|
| Hauptmenü | `src/components/MainMenu.tsx` | Neues Spiel, Spiel laden, Beenden |
| Sternenkarte | `src/components/Starmap.tsx` | Reise zwischen 8 Kolonien |
| Kolonienszene | `src/components/ColonyScene.tsx` | Gebäude-Menü pro Standort |
| Kolonie-Info | `src/components/ColonyInfoMenu.tsx` | Waren kaufen/verkaufen, Schiffsinfo |
| Produktion | `src/components/ProductionMenuShell.tsx`, `src/components/ProductionMenu.tsx` | Fabriken bauen, Produktionseinstellungen |
| Depot | `src/components/DepotMenu.tsx` | Lager verwalten, Upgrades |
| Schwarzmarkt | `src/components/BlackMarket.tsx` | Illegale Waren mit Exposure- und Sperren-Status |
| Bank | `src/components/BankMenu.tsx` | Kredite aufnehmen, Schulden tilgen |
| Aktienmarkt | `src/components/StockMarket.tsx` | 4 Aktien, Kurstafel, Portfolio |
| Politik | `src/components/PoliticsMenu.tsx` | Konzern-Ämter kaufen und Boni freischalten |
| Dynastie | `src/components/DynastyMenu.tsx` | Klone züchten, Rivalen sabotieren |
| Mitarbeiter | `src/components/EmployeeMenu.tsx` | Anheuern, entlassen, Eigenschaften |
| Voight-Kampff | `src/components/VoightKampffMenu.tsx` | Replicant-Erkennung bei Mitarbeitern |
| Replicant-Jagd | `src/components/ReplicantHuntMenu.tsx` | Aktive Kopfgeld-Missionen |
| Missionen | `src/components/MissionMenu.tsx` | Auftragssystem |
| Offworld | `src/components/OffworldMenu.tsx` | Offworld-Colonies, Emigration |
| Korporations-Events | `src/components/CorporationEventMenu.tsx` | Globale Korporations-Events |
| Event-Panel | `src/components/EventPanel.tsx` | Noir-Event-Entscheidungen (Modal) |
| Dock | `src/components/DockMenu.tsx` | Reise zwischen Standorten |
| Rathaus | `src/components/TownHallMenu.tsx` | Rathaus-Menü |
| Börse | `src/components/ExchangeMenu.tsx` | Warenbörse |
| Sektoren | `src/components/SektorenMenu.tsx` | Sektoren-Übersicht |
| Submenüs | `src/components/submenus/` | Atmospheric, Depot, Fleet, Ground, Habitation, Office |

## 3. Implementierte Gameplay-Systeme

- Sternenkarte mit 8 Kolonien und Reiseverbindungen (Treibstoffkosten nach Risiko: low 300 CR, medium 500 CR, high 800 CR)
- Dynamische Preisbildung (Kolonien-Modifikator, Rivalen-Druck, Sinus-Schwankung, Büro-Bonus −8 % ab Stufe 2)
- Fabriken & Produktion (Synth-Bio, Synth-Workers mit Rezepten)
- Depots & Lager-Upgrades (+25 Kapazität pro Stufe für 5.000 CR)
- Aktienmarkt (Tyrell, Wallace, Underworld, Citizen Trust mit Volatilität und Heat-Effekt)
- Kredite mit 5 % Zinsen pro `Warte`-Turn, Fälligkeit in 12 Turns
- Heat / Ermittlungs-Level 0–100 (farbkodiert im Header, ab 80 illegale Aktien gesperrt)
- Faction-Reputation (Polizei, Tyrell, Wallace, Underworld, Citizens, −100 bis +100)
- Noir-Events (Piraten, Razzia, Schmuggler) mit ~15 % Basis-Chance pro `Warte`-Turn und Modal-Entscheidungen
- Klone (20.000 CR, +25 % Verdacht), Verdacht (Bio-Polizei), Sabotage (5.000 CR, −9.000 CR beim Rivalen), 3 Rivalen
- Konzern-Ämter (Stufen 0–4, Sieg bei Stufe 4 "Oberster Konzern-Gouverneur" für 300.000 CR)
- Mitarbeiter (Rollen: trader, spy, smuggler, bodyguard, technician; Eigenschaften: discretion, combat, trade, tech)
- Missions-/Auftragssystem mit Belohnungen und Zeitlimit
- Wetter (clear, acidRain, smog, darkness) mit `weatherTurns`
- Spinner-Upgrades (fuelEfficiency, cargoCapacity, stealth)
- Replicant-Status pro Mitarbeiter (human | replicant | unknown) via Voight-Kampff
- Offworld-Colonies (Titan, Ganymed, Kallisto) mit Sprungtoren und Emigration
- Korporations-Events (Tyrell vs. Wallace, Replicant-Aufstand, Underworld-Frieden)
- Jahresende mit Crew-Löhnen, Fabrik-Unterhalt, CEO-Alterung, Gerichtsprozess, Konzernratswahl
- Auto-Save nach jeder Zustandsänderung

## 4. Datenmodell (GameState)

Zentrales Interface in `src/types/game.ts`. Wichtige Felder:

- `turn`, `credits`, `debt`, `locationId`, `cargoCap`, `cargo`
- `factories`, `ownedColonies`, `market`
- `officeIdx` (0–4), `age`, `clones`, `suspicion`, `reputation`
- `heat`, `factionReputation`, `blackMarketExposure`, `blackMarketClosedUntil`
- `loanAmount`, `loanInterestRate`, `loanDueTurn`
- `stocks`, `stockPrices`, `rivals`
- `depots`, `depotLevels`
- `employees`, `employeeSlots`, `branchOffices`
- `logs` (max. 15), `activeEvent`, `eventHistory`
- `weather`, `weatherTurns`
- `employeeReplicantStatus`, `spinnerUpgrades`
- `activeReplicantHunt`, `replicantBountiesCollected`
- `currentRealm` ('earth' | 'offworld'), `offworldColonies`, `corporationEvent`, `emigrated`
- `year`, `crew`, `tutorial`, `production`, `productionPrices`
- `showYearEndReport`, `yearEndReports`

## 5. Implementierungsphasen (Roadmap)

| Phase | Fokus | Status | Liefergegenstand |
|-------|-------|--------|------------------|
| 1 | Foundation | Done | Save/Load, Hauptmenü, Zeitsteuerung |
| 2 | Wirtschaft | Done | Kredite, Zinsen, Heat, Reputation, Aktienmarkt |
| 3 | Noir-Events & Untergrund | Done | Zufällige Events, Event-Panel, Heat- & Reputation-UI |
| 4 | Syndikat | Done | Mitarbeiter, eigene Betriebe, globaler Lager |
| 5 | Blade Runner | Done | Voight-Kampff, Replicant-Jagd, Spinner-Upgrades, Wetter |
| 6 | Welt | Done | Offworld-Colonies, Korporations-Events, Emigration |
| 7 | Qualitätssicherung & Stabilität | Done | Bugfixes, `tickMissionsAction` gegen undefined `missions`, alle `waitActions`-Tests grün |
| 8 | Testabdeckung | Offen | Vitest-Tests für `gameActions`, `marketActions`, `depotActions`, `factoryActions`, `employeeActions`, `weatherActions`, `voightKampffActions`, `replicantHuntActions`, `offworldActions`, `corporationEvents` |
| 9 | UI/UX & Balancing | Offen | Warenpreise, Fabrik-Kosten, Kredit-Zinsen, UI-Feedback, Responsive-Menüs |
| 10 | Endgame & Siegbedingung | Offen | Büro-Stufe 4 löst Sieg aus, Siegesscreen, Highscore, Neustart-Option |
| 11a | Dynastie-Modul | Offen | Heirat, Kinder, Erbe, Generationenwechsel, `dynasty` Feld im `GameState` |
| 11b | Politik-Update | Offen | Stadtrat pro Kolonie, Zölle/Marktgebühren beeinflussen, Bestechung |
| 11c | Automatisierte Handelsrouten | Offen | Route definieren, Waren automatisch transportieren lassen, Unterhaltskosten |
| 11d | Produktionsketten | Offen | Mehrstufige Rezepte (z. B. `he3` → Treibstoffzellen → Antriebs-Upgrades) |
| 11e | Aktive Rivalen-KI | Offen | Rivalen kaufen/verkaufen autonom, Preiskriege, Sabotage-Optionen |
| 11f | Ledger-Erweiterung | Offen | Detaillierte Gewinn-/Verlustrechnung pro Turn/Monat |

## 6. Offene Fragen / Entscheidungen

- Turn-basiert vs. Echtzeit mit Pause? (Empfehlung: turnbasiert wie *Die Fugger 2*)
- Wie viele Standorte initially? (Empfehlung: 4–6, erweiterbar)
- Ist der Schwarzmarkt der einzige illegale Kanal oder gibt es Schmuggel-Aufträge als zweiten Kanal?
- Persistenz im LocalStorage oder IndexedDB? (Empfehlung: LocalStorage für MVP)
