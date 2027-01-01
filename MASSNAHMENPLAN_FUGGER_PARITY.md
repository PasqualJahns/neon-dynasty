# Maßnahmenplan: Fugger-Parity-Update (Phase 12)

## 1. Ausgangslage
Vergleich `Unterschiede_fugger.txt` vs. `gdd.md`: 38 fehlende Spielelemente in 4 Kategorien (Wirtschaft, Politik, Unterwelt/Militär, Gesellschaft/Dynastie) plus strukturelle Lücken (Spielstart, Geografie, Transport, Kriminalität/Justiz, UI/Endgame).

## 2. Priorisierung (Top 5: höchster Spielspaß bei geringstem Aufwand)

| Rang | System | Aufwand | Nutzen | Abhängigkeit |
|------|--------|---------|--------|--------------|
| 1 | Schuldturm / Insolvenz-Konsequenzen | Niedrig | Hoch | `loanDueTurn` existiert bereits |
| 2 | Kolonie-Lizenzen (Niederlassungs-Lizenzen) | Niedrig | Hoch | `branchOffices`, `factories` existieren |
| 3 | Ideal-Ratio / Arbeiter-Ratios mit Effizienz-Malus | Niedrig | Mittel | `idealRatio` in `ProductionGood` existiert |
| 4 | Warenqualität & Verderblichkeit | Mittel | Hoch | `factories`, `depots` existieren |
| 5 | Direktoren & Arbeitsmoral | Mittel | Mittel | `employees` mit `wagePerTurn` existiert |

## 3. Umsetzungsphasen (Phase 12)

### Phase 12a – Finanz & Einstiegshürden (Woche 1–2)
- Schuldturm: Zwangsliquidierung bei `loanDueTurn` bei Zahlungsunfähigkeit
- Kolonie-Lizenzen: Kaufpflicht vor Bau von Fabrik/Niederlassung in fremder Kolonie
- Startkapital & Schulden-Start: Definierte Startwerte (Tier I nur, kleine Niederlassung, nicht Earth L.A.)

### Phase 12b – Produktion & Qualität (Woche 3–4)
- Ideal-Ratio: Effizienz-Malus bei Über-/Unterbesetzung pro Fabrik
- Warenqualität: Altersabhängige Qualitätssteigerung, Verderb von Nahrungsmitteln im Depot
- Produktions-Obergrenze: Max. 2 Fabriken pro Kolonie, koloniespezifische Produktionsverbote
- Rohstoff-Spezialisierung: Erz nur in Bergen, Fisch nur am Meer etc. (Colony-Spezifikation)

### Phase 12c – Personal & Moral (Woche 5–6)
- Direktoren & Arbeitsmoral: `morale` pro Mitarbeiter, abhängt von Lohn, automatisiert Produktion/Verkauf
- Heiler/Krankheiten: Cyber-Doc-Kliniken, Verletzungen, akute Krankheiten
- Persönliche CEO-Skills: Kampf- & Verhandlungswerte für den Spieler

### Phase 12d – Politik & Ämter (Woche 7–8)
- Drei Karriere-Säulen (Weltlich, Kirchlich, Militärisch) mit Wahlen/Mehrheiten
- Aktive Amtsprivilegien: Steuersätze, Strafmaße, Konzern-Bann/Exkommunikation
- Gefängnisausbruch: Freikaufen/Befreien durch Verbündete/Söldner

### Phase 12e – Unterwelt & Militär (Woche 9–10)
- Eigene Zollstationen / Raum-Mautstellen auf Handelsrouten
- Eigene Piraten-Basen & Söldner-Eskorten
- Sabotage-Vielfalt: Fabriken anzünden, Arbeiter abwerben, Depots plündern, Beweise für Erpressung
- Kopfgelder auf Rivalen-Syndikate aussetzen

### Phase 12f – Gesellschaft & Endgame (Woche 11–12)
- Ausbildung der Erben & Partnerwahl: Werben, Ehegenehmigung, Universitäten
- Repräsentation & Feste: Bankette, Penthouse-Ausbau
- Tavernen-Gerüchte & Auftragskarten: Neon-Bar-Gerüchteküche, Szenario-Modus
- Katastrophen-Ökonomie: Lokale Brände/Seuchen/Hungersnöte → Preisspitzen
- Chronik & Statistik-Vergleich am Spielende (Highscore)

## 5. Weitere Lücken (Backlog, nicht in Top 5)

- Drei Karriere-Säulen & Wahlen (ersetzt lineare Büro-Leiter)
- Aktive Amtsprivilegien (Steuern, Strafmaße, Konzern-Bann)
- Duelle & Wortgefechte
- Gewissens- & Ablass-System
- Eigene Zollstationen / Raum-Mautstellen
- Eigene Piraten-Basen & Söldner-Eskorten
- Belagerungen & Kriege zwischen Sektoren
- Sabotage-Vielfalt & Erpressung
- Produktions-Obergrenze & Rohstoff-Spezialisierung (siehe Phase 12b)
- Aktionspunkte pro Runde
- Heiler, Krankheiten & Verwundungen (siehe Phase 12c)
- CEO-Skills (siehe Phase 12c)
- Kopfgelder auf Rivalen, Begnadigung, gegenseitige Anklagen
- Sichtbare Flottenbewegung & Abfangen
- Fahrzeug-Klassen mit Kapazitäts-/Speed-Stats
- Öffentliche Demütigung & Ruf-Sabotage
- Alchemie & Tech-Forschung (Forschungsbaum)
- Fahrende Händler & zeitlich begrenzte Auktionen
- Chronik & Statistik-Vergleich

## 6. Definition of Done (Akzeptanzkriterien)

- [ ] `npx tsc --noEmit` ohne neue Fehler
- [ ] `npx vitest run --silent` alle bestehenden Tests grün
- [ ] Für jedes Top-5-System: mindestens ein Vitest-Test in `tests/`
- [ ] GDD (`gdd.md`) Abschnitt 3 und 5 um die neuen Felder/Formeln ergänzt
- [ ] UI-Menü für jede neue Funktion vorhanden (Lizenzen, Schuldturm-Bericht, Qualitäts-Anzeige, Moral-Anzeige)
- [ ] Speicherkompatibilität: Alte Savegames laden ohne Crash (default-Werte für neue Felder)

## 7. Nächster Schritt
Entscheidung: Welches Top-5-System wird als Erstes als konkrete TypeScript-Implementierung (Interface + Aktions-Logik + Test) ausgearbeitet?

## 4. Konkrete Datenmodell-Erweiterungen (Top 5)

### 4.1 Schuldturm / Insolvenz
**Neue Felder in `GameState`:**
```typescript
loanDefaulted: boolean;          // Zahlungsunfähigkeit eingetreten
liquidationTurn: number | null;  // Turn der Zwangsliquidierung
seizedAssets: string[];          // Pfändete Fabrik-/Depot-IDs
```
**Formel:**
```
if (turn >= loanDueTurn && credits < loanAmount) {
  loanDefaulted = true;
  liquidationTurn = turn;
  seizedAssets = sortByValue(factories, depots).slice(0, neededToCoverDebt);
}
```

### 4.2 Kolonie-Lizenzen
**Neue Felder in `GameState`:**
```typescript
colonyLicenses: Record<colonyId, { purchased: boolean; price: number; turnPurchased: number }>;
```
**Neue Konstante:**
```typescript
COLONY_LICENSE_BASE_PRICE = 25000;  // CR, skaliert mit Kolonie-Risiko
```
**Logik:** Bau von Fabrik/Niederlassung in Kolonie X nur möglich wenn `colonyLicenses[X].purchased === true`. Kauf über neues Menü-Element „Niederlassungs-Lizenz“.

### 4.3 Ideal-Ratio / Effizienz-Malus
**Erweiterung `ProductionGood`:** `idealRatio` existiert bereits.
**Neues Feld in Factory-Produktionsergebnis:**
```typescript
efficiencyMultiplier: number;  // 0.5 – 1.5
```
**Formel:**
```
ratio = actualWorkers / idealRatio;
if (ratio === 1) efficiencyMultiplier = 1.0;          // Optimum
if (ratio < 1) efficiencyMultiplier = 0.5 + 0.5 * ratio;  // Unterbesetzung
if (ratio > 1) efficiencyMultiplier = 1.5 - 0.5 * (ratio - 1);  // Überbesetzung, Minimum 0.5
```

### 4.4 Warenqualität & Verderblichkeit
**Neue Felder:**
```typescript
// Pro Fabrik
factoryQuality: Record<factoryId, number>;  // 0–100, steigt mit Alter der Fabrik
// Pro Depot-Ware
depotSpoilage: Record<colonyId, Record<goodId, { amount: number; acquiredTurn: number }>>;
```
**Formel Qualität:**
```
quality = min(100, baseQuality + floor((turn - factoryBuiltTurn) / 4) * 5);  // +5 alle 4 Turns
sellPrice = basePrice * (1 + quality / 100);
```
**Formel Verderb (Nahrungsmittel kategorie `Grundnahrung` / `Veredelt`):**
```
if (good.category in ['Grundnahrung', 'Veredelt'] && turn - acquiredTurn > shelfLife) {
  spoiledAmount = amount * spoilageRate;  // z. B. 10 % pro überfälligem Turn
  amount -= spoiledAmount;
}
```

### 4.5 Direktoren & Arbeitsmoral
**Neue Felder in `Employee`:**
```typescript
morale: number;        // 0–100, sinkt wenn wagePerTurn < marktüblich
isDirector: boolean;   // Ob Mitarbeiter als Direktor eine Fabrik automatisiert leitet
assignedFactoryId: string | null;
```
**Formel Moral:**
```
morale = clamp(morale + (wagePerTurn - marketWage) * 0.1, 0, 100);
if (morale < 30) factoryEfficiency *= 0.7;  // Niedrige Moral senkt Effizienz
if (morale >= 80) factoryEfficiency *= 1.1;  // Hohe Moral steigert Effizienz
```