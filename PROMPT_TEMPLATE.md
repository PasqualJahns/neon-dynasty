# PROMPT_TEMPLATE.md — Neon Dynasty

Vorlage für wiederkehrende KI-Anfragen in diesem Projekt. Kopiere den passenden Abschnitt, fülle die Platzhalter aus und sende den vollständigen Text an den KI-Assistenten.

## Projekt-Kontext (immer mitliefern)

- **Tech-Stack:** React 18, Vite, TypeScript, Tailwind CSS 4, Web Audio API
- **Speicherung:** `localStorage` (`neon_dynasty_save_v1`)
- **Kern-Dateien:**
  - `src/App.tsx` — Hauptkomponente, Spielzustand, UI-Tabs
  - `src/context/GameContext.tsx` — Spielzustand-Verwaltung
  - `src/data/gameData.ts` — Waren, Kolonien, Ämter, Events, Initial State
  - `src/services/gameActions.ts` — Spiel-Logik (Kaufen, Verkaufen, Reisen, Produktion)
  - `src/hooks/useBuildingActions.ts` — Fabrik-/Gebäude-Logik
  - `src/types/game.ts` — TypeScript-Typen und Interfaces
  - `src/components/*.tsx` — UI-Menüs (DepotMenu, BankMenu, ProductionMenu etc.)
- **Konventionen:** Siehe `.clinerules.txt` (kein `any`, Self-Documenting Names, Fail-Fast, keine leeren Catch-Blöcke)

---

## 1. Neues Feature implementieren

```
# Aufgabe: [Kurzer Titel, z. B. Fabrik-Produktionsanzeige im Depot-Menü]

## Ziel
Ein Satz, was genau gebaut werden soll und welches Problem es löst.

## Betroffene Dateien
- `src/components/DepotMenu.tsx` — UI-Anpassung
- `src/hooks/useBuildingActions.ts` — neue Logik
- `src/types/game.ts` — Typ-Erweiterung (falls benötigt)

## Akzeptanzkriterien (Checkliste für die KI)
[ ] [Kriterium 1, z. B. Zeigt alle Fabriken der aktuellen Kolonie mit Output pro Ankunft]
[ ] [Kriterium 2, z. B. Prüft Frachtraum vor Produktion und blockiert bei Überfüllung]
[ ] [Kriterium 3, z. B. Schreibt Log-Eintrag ins Bordcomputer-Logbuch]
[ ] [Kriterium 4, z. B. Speichert Änderung in localStorage]

## Nicht erlaubt
- Keine Änderungen an `src/data/gameData.ts`
- Keine neuen Dependencies hinzufügen

## Kontext & Muster
Als UI-Vorlage dient `src/components/BankMenu.tsx`.
Als Logik-Muster dient `src/services/gameActions.ts` (Funktion `handleBuy`).
Relevante Types aus `src/types/game.ts` sind im folgenden Codeblock eingefügt:

<PASTE_RELEVANT_TYPES_HERE>

Relevanter Code aus der betroffenen Komponente:

<PASTE_RELEVANT_COMPONENT_CODE_HERE>
```

---

## 2. Fehler beheben / Bug fixen

```
# Aufgabe: Bugfix – [Kurze Beschreibung, z. B. TypeError bei Fabrikbau]

## Fehlerbild
Was passiert aktuell? Was sollte stattdessen passieren?
Schritte zur Reproduktion:
1. ...
2. ...

## Fehlermeldung (vollständig)
<PASTE_FULL_ERROR_MESSAGE_AND_STACK_TRACE_HERE>

## Betroffene Dateien
- `src/hooks/useBuildingActions.ts` (Zeile ~42)
- `src/components/DepotMenu.tsx` (Aufrufort)

## Relevanter Code
<PASTE_BETROFFENE_FUNKTION ODER COMPONENTE_HERE>

## Erwartetes Verhalten
<BESCHREIBUNG_WAS_PASSIEREN_SOLL>
```

---

## 3. Refactoring / Code aufräumen

```
# Aufgabe: Refactoring – [Bereich, z. B. Produktions-Logik aus App.tsx auslagern]

## Ziel
Wartbarkeit verbessern, Funktionsumfang bleibt identisch.

## Betroffene Dateien
- `src/App.tsx` — Logik extrahieren
- `src/services/gameActions.ts` — neue Ziel-Datei

## Akzeptanzkriterien
[ ] Keine Änderung am externen Verhalten
[ ] Alle bestehenden Types bleiben gültig
[ ] `npm run build` und `tsc --noEmit` laufen fehlerfrei durch
[ ] Keine neuen Dependencies

## Kontext
<PASTE_CURRENT_CODE_BLOCK_HERE>
```

---

## 4. Checkliste vor dem Absenden (KI-Anfrage)

- [ ] Ziel ist in einem Satz eindeutig definiert
- [ ] Alle betroffenen Dateien mit absolutem Pfad genannt
- [ ] Mindestens ein funktionierendes Muster aus dem Codebase referenziert
- [ ] Relevante Types und Code-Snippets eingefügt (kein "schau selbst im Projekt nach")
- [ ] Bei Fehlern: vollständige Fehlermeldung + Stack Trace + betroffener Code
- [ ] "Nicht erlaubt"-Liste definiert, falls bestimmte Bereiche unangetastet bleiben sollen

---

## 5. Projekt-spezifische Pfad-Referenz (Copy-Paste)

```
src/App.tsx
src/context/GameContext.tsx
src/data/gameData.ts
src/services/gameActions.ts
src/hooks/useBuildingActions.ts
src/hooks/useGameStateManagement.ts
src/types/game.ts
src/components/DepotMenu.tsx
src/components/BankMenu.tsx
src/components/ProductionMenu.tsx
```