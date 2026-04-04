# 🦕 ProSaurier V.2025 — Dino Park Manager

**Ein Retro-Dino-Park-Management-Game im C64-Style, geframet in einem Röhrenmonitor mit Scanlines, CRT-Verzerrung und SID-artiger Audiomodulation.**

Baue deinen eigenen Dinosaurier-Park auf! Kaufe Dinos von Händlern, päppele Fundtiere auf, untersuche sie mit Lupe, Waage und Stethoskop, und manage deine Wiese mit Futter, Gebäuden und Zäunen. Stelle Personal ein, streichle deine Dinos zu 5-Sterne-Bewohnern — und finde das geheime Ende.

---

### Features

- **CRT-Röhrenmonitor** mit Scanlines, Flicker und Phosphor-Glow
- **C64 Boot-Sequenz** — `LOAD "PROSAURIER",8,1` → `RUN`
- **10 Dinosaurier-Arten** als Pixel-Sprites (Triceratops, T-Rex, Velociraptor, Spinosaurus, ...)
- **★ Sterne-System (1–5)** — bessere Dinos erscheinen mit wachsendem Park
- **Untersuchungs-Minigame** — Werkzeuge auswählen, an der richtigen Stelle klicken
- **Wiesenansicht** — Dinos laufen 2D rum, 💩 wegklicken, Futter liefern
- **Gebäude & Zäune** — Unterstände, Teiche, Holz- bis Elektrozäune
- **Personal** — Tierärztin (ab 5 Dinos), Tierpfleger (ab 10), Assistentin (ab 20)
- **Progressives Geldsystem** — man geht praktisch nie pleite
- **Speichern & Laden** über Persistent Storage
- **Geheimes Ende** bei 40 × 5★ Dinos
- **C64 Sound** — Square/Triangle/Sawtooth-Wave Audiomodulation

### Starten

**Voraussetzung:** Node.js und npm müssen installiert sein.

```bash
# Arch / CachyOS
paru -S nodejs npm

# Ubuntu / Debian
sudo apt install nodejs npm
```

**Spiel starten:**

```bash
git clone https://github.com/J0hnExample/Dinoparkmanager-.git
cd Dinoparkmanager-
chmod +x run.sh
./run.sh dev
```

Das Script erstellt automatisch ein Vite+React-Projekt, installiert alle Abhängigkeiten und öffnet das Spiel im Browser unter `http://localhost:5173`.

**Weitere Befehle:**

```bash
./run.sh build   # Baut statische HTML/JS Dateien nach ./dist/
./run.sh clean   # Löscht alle Build-Artefakte
```

Die gebaute Version aus `./dist/` kann mit jedem Webserver gehostet werden, z.B.:

```bash
cd dist && python3 -m http.server 8080
```

**Ohne Setup:** Das `.jsx` kann auch direkt in [claude.ai](https://claude.ai) als Artifact gerendert werden — dort läuft es ohne Installation.

### Cheat

> `xyzzy`

---

> **Ursprung — ProSaurier V.1.0 (2016)**
>
> Dieses Projekt basiert auf meinem allerersten Programm aus dem Studium: *ProSaurier V.1.0*, geschrieben in C am 10.01.2016. Ein Terminal-basierter Dino-Park-Manager mit `struct`-Arrays, `gotoXY`-Cursor-Steuerung, `getch()`-Eingabe und Dateispeicherung über `fwrite`/`fread`. Die originalen Quelldateien (`zoo.c`, `lib.h`) liegen weiterhin im Repo.
>
> *By Sascha Athmer — seit 2016*
