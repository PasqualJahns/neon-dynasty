# Neon Dynasty // Deep-Space Trade Simulator
## Dokumentation (v1.5.0)

---

## 1. Übersicht

**Neon Dynasty** ist ein Cyberpunk-Noir-Weltraumhandelsspiel, inspiriert von klassischen Handels- und Wirtschaftssimulationen (z. B. *Die Fugger 2*). Du schlüpfst in die Rolle eines interstellaren Frachtpiloten, der zwischen Kolonien reist, Waren handelt, Fabriken baut, rivalisierende Syndikate bekämpft und den Aufstieg in der Konzernhierarchie anstrebt.

Das Spiel läuft komplett im Browser und benötigt keine externen Audiodateien – alle Sounds und die Ambient-Musik werden prozedural über die Web Audio API erzeugt.

### Kernmerkmale
- Sternenkarte mit 8 Kolonien und Reiseverbindungen
- Handelsbörse mit 4 Warenarten und dynamischen Preisen
- Produktionsanlagen (Fabriken) zur Eigenproduktion
- **Aktienmarkt** mit 4 handelbaren Aktien und live-Kursschwankung
- **Kredit-Bank** mit 5% Zinsen pro Turn und Rückzahlungsplan
- **Heat / Ermittlungs-Level** (0–100) mit Farb-Coding im Header
- **Faction-Reputation** (Polizei, Tyrell, Wallace, Underworld, Citizens)
- Dynastie-System mit Klonen und Bio-Polizei-Verdacht
- Rivalen (3 gegnerische Syndikate) mit Sabotagemöglichkeit
- Konzern-Ämter mit Aufstieg und Boni
- **Noir-Events** (Piraten, Razzia, Schmuggler) mit zufälliger Auslösung und Entscheidungen
- Automatischer Speicherstand im Browser (localStorage)
- Prozedurale Synthwave-Musik und Sci-Fi-Soundeffekte

---

## 2. Installation & Start

### Voraussetzungen
- [Node.js](https://nodejs.org/) (ab v18 empfohlen)
- Ein moderner Webbrowser (Chrome, Firefox, Edge, Safari)

### Erstmalige Einrichtung

1. Projektordner in VS Code öffnen:
   ```
   c:\Users\pasqu\OneDrive\Dokumente\neon-dynasty
   ```

2. Terminal öffnen (`Strg + ö` oder `View → Terminal`)

3. Abhängigkeiten installieren:
   ```bash
   npm install
   ```

4. Entwicklungsserver starten:
   ```bash
   npm run dev
   ```

5. Im Browser öffnen:
   ```
   http://localhost:5173
   ```
   (oder den Port, den Vite im Terminal anzeigt, z. B. 5174)

### Befehle im Überblick

| Befehl | Beschreibung |
|--------|--------------|
| `npm run dev` | Startet den Entwicklungs-Server mit Hot-Reload |
| `npm run build` | Erstellt eine Produktions-Build im Ordner `dist/` |
| `npm run preview` | Startet eine lokale Vorschau der Produktions-Build |

---

## 3. Spielmechaniken

### 3.1 Hauptnavigation (Tabs)

Unten im Header befinden sich 5 Tabs:

| Tab | Symbol | Beschreibung |
|-----|--------|--------------|
| Sternenkarte | 🚀 | Reise zwischen Kolonien |
| Handel & Fabriken | 📦 | Waren kaufen/verkaufen, Fabriken bauen, Frachtraum erweitern |
| **Aktienmarkt** | 📈 | Aktien kaufen/verkaufen, Kurstafel, Portfolio |
| Dynastie & Intrigen | 👥 | Klone züchten, Rivalen sabotieren |
| Konzern-Ämter | 🏆 | Beförderungen kaufen und Boni freischalten |
| Kredit-Bank | 🏛️ | Kredite aufnehmen und Schulden tilgen |

### 3.2 Sternenkarte (Map)

Auf der interaktiven Karte siehst du alle 8 Kolonien als Marker:

- **Amber-Marker**: Dein aktueller Standort
- **Cyan-Marker**: Von deinem Standort aus erreichbar (verknüpft)
- **Graue Marker**: Noch nicht erreichbar
- **Roter Punkt**: Anzahl rivalisierender Syndikate auf dieser Kolonie

**Reisen:**
1. Klicke auf einen erreichbaren (cyan) Marker
2. Treibstoffkosten werden abgezogen (je nach Risiko des Ziels: niedrig 300 CR, mittel 500 CR, hoch 800 CR)
3. Bei Ankunft produzieren deine Fabriken automatisch Waren
4. Es besteht ein Risiko für ein Noir-Event (je höher das Risiko des Ziels, desto höher die Chance)

**Kolonien im Überblick:**

| Kolonie | ID | Risiko | Besonderheit |
|---------|----|--------|--------------|
| Earth (L.A.) | `earth` | Niedrig | Überbevölkertes Konzernzentrum |
| Luna | `luna` | Niedrig | Sichere Umschlagplatz im Erdorbit |
| Mars | `mars` | Mittel | Industrielles Herz der Kolonien |
| Kronos-7 | `kronos` | Mittel | Asteroidenbergbau, günstiges He-3 |
| Nexus Prime | `nexus` | Mittel | Zentraler Raumhafen (Verbindung zu allen wichtigen Sektoren) |
| Vulcanis | `vulcanis` | Hoch | Umkämpfte Grenzkolonie, hohe Nachfrage nach Synth-Workers |
| Elysium-4 | `elysium` | Niedrig | Agrarkolonie, günstige Synth-Bio-Produktion |
| Orion Rift | `orion` | Hoch | Ferner Sprungtor-Sektor, extreme Gewinnspannen |

### 3.3 Handel & Fabriken

**Waren:**
| Ware | ID | Kategorie | Basispreis |
|------|----|-----------|------------|
| He-3 Treibstoff | `he3` | Rohstoff | 120 CR |
| Seltene Erden | `ore` | Rohstoff | 180 CR |
| Synth-Bio Nahrung | `synthBio` | Veredelt | 320 CR |
| Synth-Workers | `synthWorkers` | Hightech | 650 CR |

**Preisbildung:**
Der Preis pro Ware wird dynamisch berechnet basierend auf:
- Kolonien-Modifikator (jede Kolonie hat eigene Preise pro Ware)
- Rivalen-Druck (mehr Rivalen = höhere Preise)
- Zufällige Schwankung (Sinus-Welle)
- Büro-Bonus (ab Büro-Stufe 2: -8% beim Kauf)

**Produktion (Rezepte):**
- **Synth-Bio**: 1× He-3 + 1× Seltene Erden → 1× Synth-Bio
- **Synth-Workers**: 2× Seltene Erden + 1× Synth-Bio → 1× Synth-Workers

Fabriken produzieren automatisch bei jeder Ankunft auf der Kolonie, wo sie gebaut wurden, sofern die Rohstoffe im Frachtraum verfügbar sind.

### 3.4 Dynasty & Intrigen

- **Klone**: Jeder Klon kostet 20.000 CR und erhöht den Bio-Polizei-Verdacht um 25%. Klone dienen als Reserve-Oberhaupt.
- **Verdacht**: Steigt bei Klonkauf. Bei 100% drohen Konsequenzen durch die Bio-Polizei.
- **Sabotage**: Kosten 5.000 CR. Zieht einem rivalisierenden Syndikat 9.000 CR ab.

### 3.5 Konzern-Ämter

| Stufe | Titel | Kosten | Bonus |
|-------|-------|--------|-------|
| 0 | Freier Frachtpilot | 0 CR | Keine Boni |
| 1 | Sektor-Inspektor | 15.000 CR | -10% Zoll & Hafensteuern |
| 2 | Zoll-Kommissar | 45.000 CR | +15% Handelsspanne (Verkauf) |
| 3 | Direktor der Bio-Polizei | 120.000 CR | Immunität gegen Razzien |
| 4 | Oberster Konzern-Gouverneur | 300.000 CR | System-Monopol & Sieg |

Ämter müssen nacheinander freigeschaltet werden (nur das nächste Amt ist käuflich).

### 3.6 Kredit-Bank

- **Kredit aufnehmen**: +15.000 CR Guthaben, +15.000 CR ausstehender Kredit, Fälligkeit in 12 Turns
- **Schulden tilgen**: Bis zum verfügbaren Guthaben
- **Zinsen**: 5% des offenen Kredits bei jedem `Warte`-Turn (automatisch abgezogen)
- **Heat-Effekt**: Hoher Heat erschwert den Zugang zu illegalen Aktien am Aktienmarkt

### 3.7 Aktienmarkt (Neo-Börse)

| Aktie | ID | Basispreis | Besonderheit |
|-------|-----|------------|--------------|
| Tyrell Corporation | `tyrell` | 100 CR | Standard-Korporation |
| Wallace Corp | `wallace` | 100 CR | Standard-Korporation |
| Underworld Syndicate | `underworld` | 50 CR | Hohe Volatilität, Heat-Effekt bei Handel |
| Citizen Trust | `citizen` | 100 CR | Bürger-orientiert |

- **Kursschwankung**: Bei jedem `Warte`-Turn schwanken die Kurse um ±3%
- **Kaufen/Verkaufen**: Portfolio-Ansicht mit Menge und Durchschnittspreis
- **Underworld-Aktien**: Erhöhen Heat bei Handel, beeinflussen Faction-Reputation (👮 Police −2, 🌑 Underworld +2)

### 3.8 Heat / Ermittlungs-Level

| Bereich | Bedeutung |
|---------|-----------|
| 0–39 | Normal, keine Einschränkungen |
| 40–69 | Erhöhte Polizeiaufmerksamkeit (amber im Header) |
| 70–100 | Kritisch (rot mit Pulse im Header), häufigere Events |

- Heat steigt bei illegalen Aktionen (Schwarzmarkt, Underworld-Aktien)
- Heat sinkt um −1 pro `Warte`-Turn
- Hohe Heat erhöht die Chance auf Noir-Events (z. B. Razzia)

### 3.9 Faction-Reputation

| Faktion | ID | Bedeutung |
|---------|-----|-----------|
| Polizei | `police` | Beeinflusst Razzia-Wahrscheinlichkeit |
| Tyrell | `tyrell` | Konzern-Reputation |
| Wallace | `wallace` | Konzern-Reputation |
| Underworld | `underworld` | Kriminelle Kontakte, beeinflusst Event-Häufigkeit |
| Citizens | `citizens` | Bürgerliche Akzeptanz |

- Werte zwischen −100 und +100, Startwert 50
- Werden durch Entscheidungen bei Noir-Events und Aktienmarkt-Handel geändert

---

## 4. Benutzeroberfläche

### Kopfzeile (Header)

| Element | Bedeutung |
|---------|-----------|
| Auto-Save | Zeigt den Zeitpunkt der letzten automatischen Speicherung |
| Credits | Dein aktuelles Guthaben |
| Frachtraum | Belegt / Kapazität |
| Alter / Klone | Alter des CEO und Anzahl Klone |
| Monat | Aktueller Spielzug (erhöht sich bei jedem `Warte`) |
| **Heat** | Ermittlungs-Level 0–100 (farbkodiert: grau/amber/rot) |
| **Reputation** | 👮 Police / 🌑 Underworld (Faction-Reputation) |
| BGM | Hintergrundmusik ein/aus |
| Audio | Alle Soundeffekte stumm schalten |
| Reset | Spielstand löschen und neu starten |

### Bordcomputer-Logbuch

Im rechten Seitenpanel werden alle wichtigen Ereignisse chronologisch aufgelistet (max. 15 Einträge).

### Ereignis-Fenster (Modal)

Bei einem Noir-Event erscheint ein Popup mit:
- Ereignistitel und Beschreibung
- 2 Auswahlmöglichkeiten mit verschiedenen Outcomes (Credits, Reputation, Risiko)

**Zufällige Events:**
- Bei jedem `Warte`-Turn besteht eine Basis-Chance von ~15% auf ein Event
- Die Chance steigt mit höherem Heat und positiver Underworld-Reputation
- Das "Razzia"-Event erscheint nur bei Heat ≥ 30
- Während ein Event aktiv ist, blockiert das Modal das Spiel bis zur Entscheidung

---

## 5. Spielstände & Speicherung

Das Spiel speichert automatisch nach jeder Zustandsänderung im `localStorage` des Browsers unter dem Schlüssel `neon_dynasty_save_v1`.

### Wichtige Hinweise
- Der Speicherstand ist **browsergebunden**. Beim Löschen des Browser-Cache oder dem Öffnen in einem anderen Browser ist der Fortschritt weg.
- Mit dem **Reset-Button** kann der Spielstand manuell gelöscht und ein neues Spiel gestartet werden.
- Beim Schließen des Tabs läuft die Hintergrundmusik weiter, bis der Tab geschlossen wird (dann wird sie gestoppt).

---

## 6. Technische Dokumentation

### Technologie-Stack

| Technologie | Version | Zweck |
|-------------|---------|-------|
| React | 18.3.1 | UI-Framework |
| Vite | 6.0.1 | Build-Tool & Dev-Server |
| Tailwind CSS | 4.0.0 | Styling |
| Lucide React | 0.460.0 | Icons |
| Web Audio API | – | Prozedurale Soundgenerierung |

### Dateistruktur

```
neon-dynasty/
├── index.html              # Einstiegspunkt (HTML)
├── vite.config.js          # Vite-Konfiguration (React + Tailwind Plugins)
├── package.json            # Projektabhängigkeiten & Skripte
├── README.md               # Kurzanleitung
├── public/
│   └── starmap.jpg         # Hintergrundkarte für die Sternenkarte
└── src/
    ├── main.jsx            # React Entry Point
    ├── index.css           # Tailwind CSS Imports
    ├── App.jsx             # Hauptkomponente (alle Spielmechaniken & UI)
    ├── data/
    │   └── gameData.js     # Spiel-Daten (Waren, Kolonien, Ämter, Events, Initial State)
    └── utils/
        └── soundEngine.js  # Sound-Engine (Web Audio API)
```

### Architektur (App.jsx)

Die Hauptkomponente `App.jsx` verwaltet:

- `gameState` – Der komplette Spielzustand (Credits, Standort, Fracht, Fabriken, Rivalen, Logs, etc.)
- `activeTab` – Aktiver UI-Tab
- `activeEvent` – Aktives Noir-Event (Modal)
- `isMuted` / `isMusicOn` – Audio-Einstellungen

**Wichtige Funktionen:**
- `handleBuy()` / `handleSell()` – Warenhandel
- `handleTravel()` – Reisen zwischen Kolonien inkl. Fabrikproduktion und Event-Check
- `resolveEvent()` – Auflösung von Noir-Events
- `buildFactory()` – Fabrikbau
- `buyClone()` – Klonzucht
- `sabotageRival()` – Sabotage rivalisierender Syndikate

### Sound-Engine (soundEngine.js)

Die `SoundEngine`-Klasse erzeugt alle Töne prozedural:

- **BGM**: 4-Akkord-Folge (Dm7, Bbmaj7, Cmaj7, A7sus) mit Bass, Pad und Arpeggio
- **SFX**: Klick, Handel (kaufen/verkaufen), Warp-Sprung, Alarm, Fehler, Erfolg

Alle Töne werden mit `OscillatorNode`, `BiquadFilterNode` und `GainNode` der Web Audio API erzeugt.

---

## 7. Tipps & Strategie

### Anfänger-Tipps

1. **Früh handeln**: Kaufe He-3 auf Earth (teuer) und verkaufe es auf Luna oder Mars günstiger – oder finde Waren mit niedrigem Kolonien-Modifikator und verkaufe sie dort, wo der Modifikator hoch ist.
2. **Frachtraum erweitern**: Ein größerer Frachtraum (+25 Kapazität für 8.000 CR) amortisiert sich schnell durch größere Handelsmengen.
3. **Fabriken bauen**: Baue Synth-Bio-Fabriken auf Kolonien mit günstigen Rohstoffen (z. B. Kronos für He-3 und Seltene Erden) und verkaufe die Produkte auf Kolonien mit hohem Nahrungs-Bedarf.
4. **Schulden vermeiden**: Die 5% Zinsen pro Flug summieren sich schnell. Tilge Schulden, sobald du überschüssige Credits hast.
5. **Büro-Stufe 2 anstreben**: Der +15% Verkaufsbonus beim Zoll-Kommissar macht den Handel deutlich profitabler.

### Fortgeschrittene Strategien

- **Rivalen beobachten**: Auf der Karte siehst du, wo Rivalen sind. Meide Sektoren mit vielen Rivalen, um Event-Risiken zu reduzieren, oder sabotiere sie, wenn sie zu stark werden.
- **Noir-Events**: Das "Durchbruch wagen" bei Piraten hat 50% Erfolgschance. Bei hohem Guthaben kann sich das Risiko lohnen (1.500 CR Gewinn vs. 6.000 CR Verlust).
- **Klon-Management**: Klone sind teuer und erhöhen den Verdacht. Kaufe sie erst, wenn du Büro-Stufe 3 (Bio-Polizei-Direktor) hast, um Razzien-Immunität zu genießen.

---

## 8. Bekannte Einschränkungen

- **Kein Multiplayer**: Das Spiel ist rein single-player.
- **Browser-Speicher**: Fortschritte sind an den Browser und das lokale `localStorage` gebunden.
- **Kein Spielende im klassischen Sinne**: Der Kauf des Amtes "Oberster Konzern-Gouverneur" (300.000 CR) gilt als Sieg, das Spiel kann aber weitergespielt werden.

---

## 9. Fehlerbehebung

| Problem | Lösung |
|---------|--------|
| Spiel lädt nicht / weiße Seite | `npm install` erneut ausführen, dann `npm run dev` |
| Kein Sound | Audio im Browser nicht stumm geschaltet? "Audio" Button im Header prüfen. Einige Browser blockieren Audio bis zur ersten Nutzerinteraktion. |
| Speicherstand nicht vorhanden | Browser-Cache gelöscht? `localStorage` ist dann weg. |
| Port bereits belegt | Vite wählt automatisch einen alternativen Port (z. B. 5174). Im Terminal nachschauen. |

---

## 10. Lizenz & Credits

Neon Dynasty v1.4.0  
Inspiriert von *Die Fugger 2* und klassischen Weltraumhandelsspielen.  
Alle Sounds werden prozedural generiert (keine externen Audiodateien).

---

*Letzte Aktualisierung: Dezember 2026*



