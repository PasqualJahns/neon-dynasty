# AI_CONTEXT.md — Neon Dynasty // Deep-Space Trade Simulator

Dieser File liefert einer KI den vollständigen Projektkontext, damit Implementierungen gleich beim ersten Mal korrekt sind und Nachfragen minimiert werden.

---

## 1. Projekt-Überblick

**Name:** Neon Dynasty // Deep-Space Trade Simulator (v1.5.0)  
**Genre:** Cyberpunk-Noir-Weltraumhandelsspiel (Single-Player, Browser)  
**Inspiration:** *Die Fugger 2* (Handels- & Wirtschaftssimulation)  
**Sprache der Benutzeroberfläche:** Deutsch  
**Speicherung:** Automatisch im Browser-`localStorage` unter Schlüssel `neon_dynasty_save_v1` (browsergebunden)

Kernspielidee: Der Spieler ist ein interstellarer Frachtpilot, reist zwischen 8 Kolonien, handelt Waren, baut Fabriken, steigt in der Konzernhierarchie auf, bekämpft rivalisierende Syndikate und verwaltet Klone & Bio-Polizei-Verdacht. Alle Sounds & die Hintergrundmusik werden prozedural über die Web Audio API erzeugt (keine externen Audiodateien).

---

## 2. Tech-Stack & Versionen

| Technologie | Version | Zweck |
|-------------|---------|-------|
| React | 18.3.1 | UI-Framework |
| Vite | 6.0.1 | Build-Tool & Dev-Server |
| TypeScript | ^7.1.2 (strict) | Typsystem |
| Tailwind CSS | 4.0.0 | Styling (via `@tailwindcss/vite`) |
| Lucide React | 0.460.0 | Icons |
| Web Audio API | – | Prozedurale Soundgenerierung |

**Build-Skripte (`package.json`):**
- `npm run dev` — Entwicklungs-Server (meist `http://localhost:5173`)
- `npm run build` — Produktions-Build in `dist/`
- `npm run preview` — Lokale Vorschau der Produktions-Build

**Wichtige Konfiguration:**
- `tsconfig.json`: `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `jsx: react-jsx`, `moduleResolution: bundler`, `allowJs: true`, `checkJs: false`, `include: ["src"]`
- `vite.config.js`: Plugins `react()` + `tailwindcss()`
- Einstieg: `index.html` lädt `/src/main.tsx`


---

## 3. Dateistruktur (relevant für KI)

```
neon-dynasty/
├── index.html              # HTML-Einstiegspunkt, lädt /src/main.tsx
├── vite.config.js          # Vite (React + Tailwind)
├── package.json            # Dependencies & Skripte
├── tsconfig.json           # TypeScript (strict, include: ["src"])
├── README.md               # Kurzanleitung
├── DOKUMENTATION.md        # Spielmechanik-Dokumentation für Nutzer
├── PROMPT_TEMPLATE.md      # Vorlage für KI-Anfragen
├── .clinerules.txt         # Verpflichtende KI-Coding-Regeln (siehe Sektion 6)
├── .clineignore.txt        # Ignorierte Dateien/Ordner
├── AI_CONTEXT.md           # Dieser File
├── public/
│   └── starmap.jpg         # Hintergrundkarte der Sternenkarte
│   └── img/*.jpg           # Menü-Hintergrundbilder
└── src/
    ├── main.tsx            # React Entry Point, GameProvider um App
    ├── index.css           # Tailwind-Imports + eigene Keyframe-Animationen
    ├── App.tsx             # Hauptkomponente: Tabs, UI-Zustand, Audio-Toggles
    ├── context/
    │   └── GameContext.tsx #useReducer + GameProvider, localStorage Auto-Save, useGame()
    ├── data/
    │   ├── gameData.ts     # Barrel-Re-Export aller Domain-Module
    │   ├── goods.ts        # GOODS, TRADE_GOODS, PRODUCTION_GOODS, TRADE_TIERS
    │   ├── colonies.ts     # COLONIES (8 Stück), COLONY_GOODS_DISTRIBUTION, Helfer
    │   ├── initialState.ts # INITIAL_STATE (GameState)
    │   ├── constants.ts    # Kosten, Kapazitäten, STORAGE_KEY, START_YEAR
    │   ├── offices.ts      # Büros/Ämter (Stufen 0–4)
    │   ├── rivals.ts       # KI-Rivalen
    │   ├── events.ts       # Noir-Events
    │   ├── stocks.ts       # Aktiendefinitionen (STOCKS mit basePrice, volatility)
    │   ├── tutorial.ts     # Tutorial-Schritte
    │   └── yearEnd.ts      # Jahresende-Verarbeitung
    ├── hooks/
    │   ├── useGameStateManagement.ts
    │   ├── useBuildingActions.ts
    │   ├── useBuildingActionsActions.ts
    │   ├── useTutorialLogic.ts
    │   └── useMouseTracking.ts
    ├── services/
    │   ├── gameActions.ts  # Reine Spiel-Logik (travelAction, buyAction, sellAction, …)
    │   └── eventActions.ts # Zufällige Event-Auslösung (triggerRandomEvent, isBlackMarketClosed)
    ├── types/
    │   ├── game.ts         # Alle TypeScript-Interfaces & Types
    │   └── css.d.ts        # CSS-Modul-Deklarationen
    ├── utils/
    │   └── soundEngine.js  # SoundEngine-Singleton `sound` (Web Audio API)
    ├── components/
    │   ├── Header.tsx, Starmap.tsx, ColonyScene.tsx, ColonyInfoMenu.tsx
    │   ├── BankMenu.tsx, DepotMenu.tsx, ExchangeMenu.tsx, TownHallMenu.tsx,
    │   │   PoliticsMenu.tsx, DynastyMenu.tsx, DockMenu.tsx, SektorenMenu.tsx,
    │   │   ProductionMenuShell.tsx, ProductionMenu.tsx
    │   ├── production/: ProductionFactorsPanel.tsx, ProductionGoodGrid.tsx,
    │   │                ProductionSettingsPanel.tsx, RemoteSalePanel.tsx, useProduction.ts
    │   └── submenus/: AtmosphericMenu.tsx, DepotSubmenu.tsx, FleetMenu.tsx,
    │                  GroundMenu.tsx, HabitationMenu.tsx, OfficeSubmenu.tsx
    └── img/*.jpg           # Kolonie-Gebäude-Bilder
---

## 4. Architektur & Datenfluss

### 4.1 State-Management
- **`GameContext.tsx`** stellt einen `GameProvider` bereit, der `useReducer` mit `gameReducer` nutzt.
- `gameReducer(state, updater)` wendet ein `Updater<GameState>` an (`Partial<GameState> | ((prev) => Partial<T>)`) und merged flach: `{ ...state, ...change }`.
- **Auto-Save:** Bei jeder Änderung von `gameState` wird der komplette State als JSON unter `neon_dynasty_save_v1` in `localStorage` geschrieben. Bei `resetGame()` wird der Key gelöscht und `INITIAL_STATE` dispatcht.
- **Hook:** `useGame()` wirft einen Fehler, wenn es außerhalb von `GameProvider` aufgerufen wird (`Fail Fast`).

### 4.2 Spiel-Logik (Pure Actions)
Alle Spiel-Aktionen leben in **`src/services/gameActions.ts`** als reine Funktionen mit der Signatur:

```
(state: GameState, …args): Partial<GameState> | null
```

- Sie **mutieren nie** den vorhandenen State, sondern returnen ein neues Teil-Objekt oder `null` bei ungültiger Eingabe (z. B. nicht genug Credits, Frachtraum voll).
- Der Context (`dispatchAction`) führt sie aus: `if (!result) return prev; return { ...prev, ...result };`.
- Wichtige Actions: `travelAction`, `buyAction`, `sellAction`, `sellToColonyAction`, `storeGoodAction`, `takeGoodAction`, `upgradeDepotAction`, `buildFactoryAction`, `expandCargoCapAction`.
- Hilfen: `getCurrentColony(state)`, `getUsedCargo(cargo)`, `getPrice(state, colony, good)`, `getDepotCapacity(level)`, `getDepotUsed(depot)`.

### 4.3 Preisfindung (`getPrice`)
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

### 4.4 UI-Komponenten
- Komponenten erhalten Props über Destructuring und typisieren Props explizit (siehe `types/game.ts`, z. B. `BankMenuProps`, `DepotMenuProps`).
- Alle Menüs folgen dem gleichen Muster: Header-Bar mit Zurück-Button, cyan-500/30 Akzente, `bg-slate-950/80 backdrop-blur-lg`, `border border-cyan-500/30 rounded-xl`.
- Icons kommen aus `lucide-react`.
- Audio wird über das globale `sound`-Singleton aus `src/utils/soundEngine.js` getriggert (`sound.playClick()`, `sound.playTrade('buy'/'sell')`, `sound.playError()`, `sound.playSuccess()`, `sound.playAlarm()`, `sound.playWarp()`, `sound.toggleBGM()`).

---

## 5. Domain-Modell (wichtige Daten)

### 5.1 Waren (`GOODS`, `goods.ts`)
| id | name | basePrice | category | recipe |

---

## 6. Coding-Konventionen (verpflichtend, aus `.clinerules.txt`)

Die Regeln in `.clinerules.txt` sind **bindend**. Kurzfassung für KI-Implementierungen:

1. **Kein Smalltalk / keine Einleitungen und keine Schlusszusammenfassungen.** Antworten strikt sachlich und robotisch.
2. **Self-Documenting Names:** `calculateTotalPrice()` statt `calc()`. Keine Abkürzungen (außer domain-üblich wie `DTO`, `API`). Boolean-Präfixe: `isActive`, `hasPermission`, `shouldRetry`.
3. **Fail Fast:** Ungültige Eingaben sofort validieren, nicht tief im Call-Stack.
4. **Keine leeren Catch-Blöcke:** Immer loggen, wrappen oder absichtlich behandeln.
5. **Result-Typen über Exceptions:** Für erwartete Fehler (Validation, Not Found) `Partial<T> | null` bevorzugen (siehe `gameActions.ts`).
6. **Pure Functions bevorzugen:** Keine Seiteneffekte → leicht testbar.
7. **Kommentare erklären „Warum“, nicht „Was“.** Jede exportierte Funktion/Klasse hat JSDoc/TSDoc.
8. **ASCII-only Identifier:** Funktions-, Variablen-, Export- und Import-Namen nur `[a-zA-Z0-9_$]`. Umlaute nur in user-visible String-Literals erlaubt.
9. **UTF-8 ohne BOM** für deutsche Strings (kein Mojibake wie `Ã¼`). Vor dem Speichern deutscher UI-Texte auf korrekte UTF-8 prüfen.
10. **Keine Monolith-Rewrites:** Dateien > ~150 Zeilen nicht in einem Schritt umschreiben. In Hook + UI-Komponenten oder kleine Domain-Module aufteilen.
11. **Keine unbenutzten Imports / Vars / Props.** `tsc`-Fehler TS6133 sind Blocker.
12. **Konsistenter Export-Stil:** Pro Datei entweder `export default` ODER benannte Exporte (`export const/interface/function/type`). Mixing nur nach Absprache.
13. **Editor-Tool für Dateien mit Backticks / Template Literals.** Shell (`echo`, Redirects) darf nicht für solchen Inhalt verwendet werden.
14. **Nach jeder Editierung:** `npx tsc --noEmit` ausführen. Bei JS-Dateien zusätzlich `node --check <file>`. Eine Datei gilt erst als fertig, wenn sie kompiliert.

---

## 7. Muster für neue Implementierungen

### 7.1 Neue Spiel-Aktion hinzufügen (Beispiel: `handleSellToColony`)
1. In `src/services/gameActions.ts` reine Funktion `xAction(state, …): Partial<GameState> | null` anlegen.
2. Funktion in `src/context/GameContext.tsx` importieren und als `useCallback` mit `dispatchAction` wrappen.
3. In `GameContextType`-Interface eintragen.
4. Über `useGame()` in der Zielkomponente aufrufen.
5. Log-Eintrag im Format `[Monat ${turn}] …` an den Anfang von `logs` setzen und auf 15 Einträge kürzen (`...prev.logs.slice(0, 14)`).

### 7.2 Neue UI-Komponente hinzufügen
1. Datei unter `src/components/` anlegen (kein `index.js`-Barrel zwingend erforderlich).
2. Props-Interface in `src/types/game.ts` oder direkt in der Komponente definieren (konsistent: entweder default-Export ODER benannte Exporte).
3. Muster-Komponente als Vorlage nehmen: `src/components/BankMenu.tsx` (einfaches Menü) oder `src/components/ExchangeMenu.tsx` (mit Props und Action-Aufrufen).
4. In `src/App.tsx` unter den aktiven `activeBuilding`-Cases registrieren, falls es ein Gebäude-Menü ist.
5. Styling: Tailwind-Klassen gemäß existierenden Menüs (`bg-slate-950/80`, `border border-cyan-500/30`, `rounded-xl`, `p-4`, `text-slate-100`).

### 7.3 Neue Ware / neue Kolonie hinzufügen
1. **Ware:** Eintrag in `src/data/goods.ts` (`GOODS`-Array). ggf. Typ in `src/types/game.ts` erweitern. **Nicht** `gameData.ts` ändern (das ist nur der Re-Export).
2. **Kolonie:** Eintrag in `src/data/colonies.ts` (`COLONIES`-Array). `connections` müssen zu bestehenden Kolonien passen (keine Zyklen erzwingen, Graph ist gerichtet durch Verbindungen).
3. Nach Änderung `npx tsc --noEmit` laufen lassen.

### 7.4 Audio
- Singleton `sound` aus `src/utils/soundEngine.js` importieren: `import { sound } from '../utils/soundEngine';`
- Vor jedem Ton `if (this.muted) return;` prüfen (ist in der Klasse bereits implementiert).
- Keine externen Audiodateien verwenden.

---

## 8. Befehle & Verifikation

```bash
# Abhängigkeiten installieren
npm install

# Dev-Server starten
npm run dev

# TypeScript prüfen (nach JEDER Dateiänderung)
npx tsc --noEmit

# JS-Syntax prüfen (nach Änderung von .js-Dateien)
node --check <datei>.js

# Produktions-Build
npm run build

# Build-Vorschau
npm run preview
```

**Erfolgskriterien für eine fertige Implementierung:**
- `npx tsc --noEmit` läuft fehlerfrei durch (keine TS6133-Unused-Fehler).
- `npm run build` baut ohne Fehler.
- Keine neuen Dependencies hinzugefügt.
- Keine unbenutzten Imports/Variablen.
- Deutsche UI-Texte sind korrektes UTF-8 (kein Mojibake).
- `localStorage`-Key bleibt `neon_dynasty_save_v1`.

---

## 9. Bekannte Einschränkungen & Gotchas

- **Kein Multiplayer:** Rein single-player, `localStorage` ist browsergebunden.
- **Encoding:** Einige ältere Data-Files enthalten mojibake-ähnliche Sequenzen (`Ã¼` statt `ü`). Beim Ändern deutscher Strings auf sauberes UTF-8 achten (siehe `.clinerules.txt` Regel 13).
- **`gameData.js` existiert noch nebst `gameData.ts`:** Importe aus `./data/gameData` funktionieren für beide. Neue Code verwendet `gameData.ts`.
- **Kein Spielende im klassischen Sinne:** Der Kauf des Amtes „Oberster Konzern-Gouverneur“ gilt als Sieg, das Spiel kann aber weitergespielt werden.
- **Audio-Blocking:** Manche Browser blockieren Audio bis zur ersten Nutzerinteraktion („Audio“-Button im Header prüfen).
- **`src/utils/soundEngine.js` ist eine `.js`-Datei:** `allowJs: true`, `checkJs: false`. Änderungen hier mit `node --check` verifizieren.

---

## 10. Checkliste vor einer KI-Implementierung

- [ ] Ziel ist in einem Satz eindeutig definiert.
- [ ] Alle betroffenen Dateien mit absolutem Pfad genannt.
- [ ] Mindestens ein funktionierendes Muster aus dem Codebase referenziert (Datei + Code-Snippet).
- [ ] Relevante Types aus `src/types/game.ts` eingefügt.
- [ ] „Nicht erlaubt“-Liste definiert (z. B. keine Änderung an `src/data/gameData.ts`, keine neuen Dependencies).
- [ ] Nach der Implementierung: `npx tsc --noEmit` und ggf. `npm run build` erfolgreich ausgeführt.
- [ ] `.clinerules.txt` vollständig beachtet (keine Abkürzungen, Fail-Fast, keine leeren Catch-Blöcke, UTF-8 für deutsche Texte).
15. **Kein `&&` in PowerShell.** Befehle getrennt oder mit Semikolon verketten.
16. **Keine `any`.** `strict: true` einhalten.
17. **Keine neuen Dependencies** ohne Absprache.
18. **Keine Temp-Dateien im Repository** (`*_part*`, `*_temp*`, `r*.js` etc.) hinterlassen.
|----|------|-----------|----------|--------|
| he3 | He-3 Treibstoff | 120 | Rohstoff | — |
| ore | Seltene Erden | 180 | Rohstoff | — |
| synthBio | Synth-Bio Nahrung | 320 | Veredelt | { he3: 1, ore: 1 } |
| synthWorkers | Synth-Workers | 650 | Hightech | { ore: 2, synthBio: 1 } |

Zusätzlich existieren `TRADE_GOODS` (Fugger-Stil Zertifikate: korn, fisch, bier, wolle, holz, rind, erz, wein, fell, glas, salz, tuch, silber, pfeffer, waffen) und `PRODUCTION_GOODS` (Produktionsmenü: korn, garn, fleisch, chem, chips, kyber). Diese sind **getrennte Domains** — nicht mit `GOODS` vermischen.

### 5.2 Kolonien (`COLONIES`, `colonies.ts`)
8 Kolonien mit `id`, `name`, `x`, `y`, `risk` (`low` | `medium` | `high`), `modifiers` (pro Ware), `connections` (erreichbare Nachbarn), `population`, `wealth`, `taxRate`, `wageLevel`, `disaster`, `mainProduction`, `desiredGoods`, `buyCost`.

IDs: `earth`, `luna`, `mars`, `kronos`, `nexus`, `vulcanis`, `elysium`, `orion`.  
Startkolonie: `earth`.

Reisekosten (Treibstoff): low = 300 CR, medium = 500 CR, high = 800 CR.  
Event-Risiko bei Ankunft: low = 10 %, medium = 25 %, high = 45 %.

### 5.3 Büros / Ämter (`offices.ts`)
Stufen 0–4, müssen nacheinander freigeschaltet werden:
- 0: Freier Frachtpilot (0 CR)
- 1: Sektor-Inspektor (15.000 CR) — -10 % Zoll & Hafensteuern
- 2: Zoll-Kommissar (45.000 CR) — +15 % Verkaufsbonus
- 3: Direktor der Bio-Polizei (120.000 CR) — Immunität gegen Razzien
- 4: Oberster Konzern-Gouverneur (300.000 CR) — Sieg

### 5.4 GameState (`types/game.ts`)
Wichtige Felder: `turn`, `credits`, `debt`, `locationId`, `cargoCap`, `cargo: Record<string,number>`, `factories: Record<colonyId, goodId>`, `ownedColonies`, `market: Record<colonyId, Record<goodId, number>>`, `officeIdx`, `age`, `clones`, `suspicion`, `reputation`, `heat: number`, `factionReputation: Record<string, number>`, `loanAmount: number`, `loanInterestRate: number`, `loanDueTurn: number | null`, `stocks: Record<string, { amount: number; avgPrice: number }>`, `stockPrices: Record<string, number>`, `rivals: Rival[]`, `depots`, `depotLevels`, `tutorial`, `year`, `production`, `productionPrices`, `ships`, `groundVehicles`, `atmosphericVehicles`, `habitations`, `logs: string[]` (max. 15 Einträge, neueste vorne).

**localStorage Key:** `neon_dynasty_save_v1` (in `src/data/constants.ts` als `STORAGE_KEY` exportiert).