# Neon Dynasty // Deep-Space Trade Simulator (v1.5.0)

Ein Cyberpunk-Noir-Weltraumhandelsspiel inspiriert von *Die Fugger 2* – inklusive prozedural erzeugter Ambient-Synthwave-Hintergrundmusik & Sci-Fi-Soundeffekten über die Web Audio API (komplett ohne externe Audiodateien), integrierter Sternenkarte, automatischer `localStorage`-Speicherfunktion, **Aktienmarkt, Kredite mit Zinsen, Heat/Ermittlungs-Level, Faction-Reputation und zufälligen Noir-Events**.

## Installation & Start in VS Code

1. Projektordner in VS Code öffnen.
2. Terminal öffnen (`Strg + ö` / `Cmd + J`).
3. Abhängigkeiten installieren:
   ```bash
   npm install
   ```
4. Entwicklungsserver starten:
   ```bash
   npm run dev
   ```
5. Den angezeigten Link (meist `http://localhost:5173`) im Browser öffnen.

## Neue Features (v1.5.0)

### Wirtschaft
- **Aktienmarkt**: 4 handelbare Aktien (Tyrell, Wallace, Underworld, Citizen Trust) mit live-Kursschwankung pro Turn. Portfolio-Ansicht mit Gewinn/Verlust-Anzeige.
- **Kredite**: 15.000 CR pro Kredit, 5% Zinsen pro Turn (automatisch bei `Warte` fällig), Rückzahlung jederzeit möglich.
- **Heat / Ermittlungs-Level**: 0–100, steigt bei illegalen Aktionen, sinkt −1 pro Turn. Ab 80 sind illegale Aktien gesperrt. Farb-Coding im Header.
- **Faction-Reputation**: Polizei, Tyrell, Wallace, Underworld, Citizens (−100 bis +100). Beeinflusst Event-Häufigkeit und Spielmechaniken.

### Noir-Events & Untergrund
- **Zufällige Events**: Bei jedem `Warte`-Turn ~15% Basis-Chance auf ein Event (Piraten, Razzia, Schmuggler). Chance steigt mit Heat und positiver Underworld-Reputation.
- **Event-Panel**: Modal mit Entscheidungen, die Credits und Reputation beeinflussen.
- **Schwarzmarkt**: Bereits vorhanden, nun mit Heat-Abhängigkeit und Exposure-Logik.
- **Header**: Heat-Anzeige (grau/amber/rot mit Pulse ab 70) und Faction-Reputation (👮 Police / 🌑 Underworld) direkt sichtbar.
