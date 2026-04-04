#!/usr/bin/env bash
set -euo pipefail

# ─── ProSaurier 2025 — Local Dev Setup ───
# Erstellt ein Vite+React Projekt und startet das Spiel im Browser.
# Voraussetzung: node + npm (paru -S nodejs npm)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BUILD_DIR="$SCRIPT_DIR/.prosaurier-dev"
GAME_FILE="$SCRIPT_DIR/dino-park.jsx"

RED='\033[0;31m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${CYAN}"
echo "  ╔══════════════════════════════════════╗"
echo "  ║   🦕 PROSAURIER V.2025 — SETUP 🦕   ║"
echo "  ╚══════════════════════════════════════╝"
echo -e "${NC}"

# Check prerequisites
if ! command -v node &>/dev/null; then
    echo -e "${RED}Node.js nicht gefunden!${NC}"
    echo "Installieren mit: paru -S nodejs npm"
    exit 1
fi

if [ ! -f "$GAME_FILE" ]; then
    echo -e "${RED}dino-park.jsx nicht gefunden im Repo-Root!${NC}"
    exit 1
fi

NODE_VERSION=$(node -v)
echo -e "${GREEN}Node.js: $NODE_VERSION${NC}"

case "${1:-}" in
    dev)
        echo -e "${YELLOW}► Dev-Server starten...${NC}"
        
        if [ ! -d "$BUILD_DIR" ]; then
            echo -e "${CYAN}Erstelle Vite-Projekt...${NC}"
            mkdir -p "$BUILD_DIR"
            
            cat > "$BUILD_DIR/package.json" << 'PKGJSON'
{
  "name": "prosaurier-2025",
  "private": true,
  "version": "2.0.25",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "vite": "^6.0.0"
  }
}
PKGJSON

            cat > "$BUILD_DIR/vite.config.js" << 'VITECONF'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  server: { open: true }
})
VITECONF

            cat > "$BUILD_DIR/index.html" << 'HTML'
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ProSaurier V.2025 — Dino Park Manager</title>
  <style>
    * { margin: 0; padding: 0; }
    html, body, #root { width: 100%; height: 100%; overflow: hidden; background: #111; }
  </style>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>
</html>
HTML

            mkdir -p "$BUILD_DIR/src"
            
            cat > "$BUILD_DIR/src/main.jsx" << 'MAIN'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
ReactDOM.createRoot(document.getElementById('root')).render(<App />)
MAIN

            # Stub window.storage for local use (persistent via localStorage)
            cat > "$BUILD_DIR/src/storage-polyfill.js" << 'STORAGE'
if (!window.storage) {
  window.storage = {
    async get(key) {
      const val = localStorage.getItem('ps25_' + key);
      if (val === null) throw new Error('Key not found');
      return { key, value: val, shared: false };
    },
    async set(key, value) {
      localStorage.setItem('ps25_' + key, value);
      return { key, value, shared: false };
    },
    async delete(key) {
      localStorage.removeItem('ps25_' + key);
      return { key, deleted: true, shared: false };
    },
    async list(prefix = '') {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k.startsWith('ps25_' + prefix)) keys.push(k.replace('ps25_', ''));
      }
      return { keys, prefix, shared: false };
    }
  };
}
STORAGE

            echo -e "${CYAN}npm install...${NC}"
            cd "$BUILD_DIR" && npm install --silent 2>&1 | tail -1
        fi

        # Kopiere aktuelle Spielversion + Storage-Polyfill
        echo -e "${CYAN}Kopiere dino-park.jsx...${NC}"
        
        # Prepend storage polyfill import to the game file
        echo 'import "./storage-polyfill.js"' > "$BUILD_DIR/src/App.jsx"
        cat "$GAME_FILE" >> "$BUILD_DIR/src/App.jsx"
        
        echo -e "${GREEN}► Starte Dev-Server (öffnet Browser automatisch)...${NC}"
        cd "$BUILD_DIR" && npx vite --open
        ;;

    build)
        echo -e "${YELLOW}► Baue statische Version...${NC}"

        # Ensure dev setup exists
        "$0" dev &
        DEV_PID=$!
        sleep 1
        kill $DEV_PID 2>/dev/null || true

        # Actually just run setup without starting server
        if [ ! -d "$BUILD_DIR/node_modules" ]; then
            echo "Erst einmal 'dev' ausführen zum Setup."
            exit 1
        fi

        # Copy latest game file
        echo 'import "./storage-polyfill.js"' > "$BUILD_DIR/src/App.jsx"
        cat "$GAME_FILE" >> "$BUILD_DIR/src/App.jsx"

        cd "$BUILD_DIR" && npx vite build
        
        DIST="$SCRIPT_DIR/dist"
        rm -rf "$DIST"
        cp -r "$BUILD_DIR/dist" "$DIST"
        
        echo ""
        echo -e "${GREEN}═══════════════════════════════════════${NC}"
        echo -e "${GREEN}  Build fertig! Dateien in: ./dist/   ${NC}"
        echo -e "${GREEN}═══════════════════════════════════════${NC}"
        echo ""
        echo "Starten mit:"
        echo "  cd dist && python3 -m http.server 8080"
        echo "  → http://localhost:8080"
        ;;

    clean)
        echo -e "${YELLOW}Räume auf...${NC}"
        rm -rf "$BUILD_DIR" "$SCRIPT_DIR/dist"
        echo -e "${GREEN}Fertig.${NC}"
        ;;

    *)
        echo "Usage: $0 {dev|build|clean}"
        echo ""
        echo "  dev    — Startet Dev-Server mit Hot-Reload (öffnet Browser)"
        echo "  build  — Baut statische HTML/JS Dateien nach ./dist/"
        echo "  clean  — Löscht Build-Artefakte"
        echo ""
        echo "Erster Start: $0 dev"
        ;;
esac
