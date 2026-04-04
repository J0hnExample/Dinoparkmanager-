import { useState, useEffect, useRef, useCallback } from "react";

// ─── C64 PALETTE (improved contrast) ───
const C64 = {
  black: "#000000", white: "#ffffff", red: "#cc3333", cyan: "#88ffdd",
  purple: "#cc44cc", green: "#44dd66", blue: "#2a2a8a", yellow: "#ffee55",
  orange: "#ee9944", brown: "#886622", lightRed: "#ff8888", darkGrey: "#444444",
  grey: "#999999", lightGreen: "#88ff66", lightBlue: "#aaaaff", lightGrey: "#cccccc",
  bgBlue: "#2a2a6a", borderBlue: "#7c71da", textBlue: "#ccccff",
  screenBg: "#1a1a4a",
};

const STAR_CHARS = ["☆","★","★★","★★★","★★★★","★★★★★"];
const STAR_COLORS = ["#666","#aa8800","#ccaa00","#eebb00","#ffdd22","#ffee66"];

// ─── PIXEL DINO SPRITES (12x10 grids) ───
const DINO_SPRITES = {
  triceratops: { color: "#44cc77", pixels: ["...11.......", "..1111......", ".111111.....", "1111.111111.", ".111111111..", "..11111111..", "..1.1111.1..", "..1..11..1..", ".....11.....", "....1..1...."] },
  raptor: { color: "#ee9944", pixels: ["........11..", ".......111..", "......1111..", ".1...11111..", ".11.111111..", "..1111111...", "...11111....", "...1..1.....", "..1...1.....", "..1....1...."] },
  trex: { color: "#ff6666", pixels: [".........11.", "........1111", ".......11111", "..1...11111.", "..11.111111.", "...11111111.", "....11111...", "....1..1....", "...1...1....", "...1....1..."] },
  stegosaurus: { color: "#ddcc44", pixels: ["....1.1.1...", "...1111111..", "..111111111.", ".11111111111", "1111111111..", ".1111111....", "..1..1.1....", ".1...1..1...", ".1....1.....", "1......1...."] },
  brachiosaurus: { color: "#66ddcc", pixels: [".1..........", ".11.........", "..11........", "...11.......", "....111.....", "....111111..", "....1111111.", "....1..1....", "...1...1....", "...1....1..."] },
  ankylosaurus: { color: "#aa88cc", pixels: ["............", "..11111111..", ".1111111111.", "1.111111.1.1", ".1111111111.", "..11111111..", "..1..11..1..", ".1....11..1.", ".1..........", "1..........1"] },
  pteranodon: { color: "#55aadd", pixels: ["......1.....", ".....111....", "....11111...", "1111111111..", "111111111111", "....11111...", ".....111....", "......1.....", "......1.....", ".....1.1...."] },
  parasaurolophus: { color: "#77cc55", pixels: [".......111..", "......11.1..", ".....111....", "....1111....", "...111111...", "..11111111..", "..1111111...", "...1..1.....", "..1...1.....", "..1....1...."] },
  spinosaurus: { color: "#dd6688", pixels: ["....111.....", "...11111....", "..1111111...", ".111111111..", "11.111111.1.", "...1111111..", "....11111...", "....1..1....", "...1...1....", "...1....1..."] },
  dilophosaurus: { color: "#ccaa33", pixels: [".....11.....", "....1111....", "...1.111....", "..1..1111...", ".1..111111..", "...1111111..", "....11111...", "....1..1....", "...1...1....", "...1....1..."] },
};

const DINO_TYPES = [
  { id: "triceratops", name: "Triceratops", sciName: "Triceratops horridus", epoch: "Kreidezeit", basePrice: 200, donationRate: 2, size: "large" },
  { id: "raptor", name: "Velociraptor", sciName: "Velociraptor mongoliensis", epoch: "Kreidezeit", basePrice: 350, donationRate: 5, size: "small" },
  { id: "trex", name: "T-Rex", sciName: "Tyrannosaurus Rex", epoch: "Kreidezeit", basePrice: 800, donationRate: 12, size: "large" },
  { id: "stegosaurus", name: "Stegosaurus", sciName: "Stegosaurus stenops", epoch: "Jura", basePrice: 300, donationRate: 3, size: "large" },
  { id: "brachiosaurus", name: "Brachiosaurus", sciName: "Brachiosaurus altithorax", epoch: "Jura", basePrice: 600, donationRate: 8, size: "large" },
  { id: "ankylosaurus", name: "Ankylosaurus", sciName: "Ankylosaurus magniventris", epoch: "Kreidezeit", basePrice: 450, donationRate: 6, size: "large" },
  { id: "pteranodon", name: "Pteranodon", sciName: "Pteranodon longiceps", epoch: "Kreidezeit", basePrice: 500, donationRate: 7, size: "small" },
  { id: "parasaurolophus", name: "Parasaurolophus", sciName: "Parasaurolophus walkeri", epoch: "Kreidezeit", basePrice: 380, donationRate: 4, size: "large" },
  { id: "spinosaurus", name: "Spinosaurus", sciName: "Spinosaurus aegyptiacus", epoch: "Kreidezeit", basePrice: 700, donationRate: 10, size: "large" },
  { id: "dilophosaurus", name: "Dilophosaurus", sciName: "Dilophosaurus wetherilli", epoch: "Jura", basePrice: 280, donationRate: 3, size: "small" },
];

const FOOD_ITEMS = [
  { id: "fern", name: "Farnbündel", price: 10, feedValue: 30, type: "herbivore", emoji: "🌿" },
  { id: "goat", name: "Ziege", price: 25, feedValue: 50, type: "carnivore", emoji: "🐐" },
  { id: "fish", name: "Fischkiste", price: 15, feedValue: 35, type: "any", emoji: "🐟" },
  { id: "vitamins", name: "Vitaminpaket", price: 40, feedValue: 20, type: "any", emoji: "💊", heals: 15 },
  { id: "candy", name: "Dino-Bonbon", price: 30, feedValue: 5, type: "any", emoji: "🍬", starBoost: 0.08 },
];

const FENCE_TYPES = [
  { id: "wood_fence", name: "Holzzaun", price: 60, holds: "small", desc: "Hält nur kleine Dinos" },
  { id: "steel_fence", name: "Stahlzaun", price: 200, holds: "all", desc: "Hält alle Dinos sicher" },
  { id: "electric_fence", name: "Elektrozaun", price: 400, holds: "all", desc: "Maximum Sicherheit!" },
];

const BUILDINGS = [
  { id: "shelter", name: "Unterstand", price: 150, desc: "Schutz vor Regen", happiness: 5, emoji: "🏠" },
  { id: "pond", name: "Teich", price: 200, desc: "Trinkwasser", happiness: 8, emoji: "💧" },
  { id: "lab", name: "Tierarzt-Labor", price: 500, desc: "Auto-Diagnose", happiness: 10, emoji: "🏥" },
  { id: "playground", name: "Spielplatz", price: 350, desc: "Mehr Glück", happiness: 15, emoji: "🎪" },
];

const STAFF = [
  { id: "vet", name: "Tierärztin Dr. Sauer", minDinos: 5, desc: "Auto-Untersuchungen", emoji: "👩‍⚕️" },
  { id: "keeper", name: "Tierpfleger Max", minDinos: 10, desc: "Räumt 💩 auf", emoji: "🧑‍🌾" },
  { id: "assistant", name: "Assistentin Lisa", minDinos: 20, desc: "Wählt Dinos aus", emoji: "👩‍💼" },
];

const CARNIVORES = ["raptor", "trex", "spinosaurus", "dilophosaurus"];

const EXAM_TOOLS = [
  { id: "scale", name: "Waage", icon: "⚖️", stat: "weight", zone: { x: 30, y: 40, w: 40, h: 30 } },
  { id: "ruler", name: "Maßband", icon: "📏", stat: "height", zone: { x: 20, y: 10, w: 60, h: 20 } },
  { id: "magnifier", name: "Lupe", icon: "🔍", stat: "skin", zone: { x: 50, y: 20, w: 30, h: 40 } },
  { id: "stethoscope", name: "Stethoskop", icon: "🩺", stat: "heart", zone: { x: 25, y: 30, w: 25, h: 25 } },
  { id: "thermometer", name: "Thermometer", icon: "🌡️", stat: "temp", zone: { x: 60, y: 50, w: 20, h: 20 } },
];

// ─── AUDIO ───
const playSound = (type) => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination); gain.gain.value = 0.06;
    const t = ctx.currentTime;
    if (type === "boot") { osc.type = "square"; osc.frequency.value = 440; gain.gain.setValueAtTime(0.06, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3); osc.start(); osc.stop(t + 0.3); }
    else if (type === "key") { osc.type = "square"; osc.frequency.value = 800 + Math.random() * 400; gain.gain.setValueAtTime(0.03, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05); osc.start(); osc.stop(t + 0.05); }
    else if (type === "select") { osc.type = "square"; osc.frequency.value = 600; gain.gain.setValueAtTime(0.05, t); osc.frequency.setValueAtTime(900, t + 0.05); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15); osc.start(); osc.stop(t + 0.15); }
    else if (type === "buy") { osc.type = "triangle"; osc.frequency.value = 300; osc.frequency.setValueAtTime(600, t + 0.1); osc.frequency.setValueAtTime(900, t + 0.2); gain.gain.setValueAtTime(0.06, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3); osc.start(); osc.stop(t + 0.3); }
    else if (type === "poop") { osc.type = "sawtooth"; osc.frequency.value = 200; osc.frequency.setValueAtTime(100, t + 0.1); gain.gain.setValueAtTime(0.04, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15); osc.start(); osc.stop(t + 0.15); }
    else if (type === "error") { osc.type = "square"; osc.frequency.value = 200; gain.gain.setValueAtTime(0.05, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2); osc.start(); osc.stop(t + 0.2); }
    else if (type === "coin") { osc.type = "square"; osc.frequency.value = 1200; osc.frequency.setValueAtTime(1500, t + 0.05); gain.gain.setValueAtTime(0.04, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12); osc.start(); osc.stop(t + 0.12); }
    else if (type === "star") { osc.type = "triangle"; osc.frequency.value = 500; osc.frequency.setValueAtTime(700, t + 0.08); osc.frequency.setValueAtTime(1000, t + 0.16); osc.frequency.setValueAtTime(1300, t + 0.24); gain.gain.setValueAtTime(0.06, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4); osc.start(); osc.stop(t + 0.4); }
    else if (type === "pet") { osc.type = "sine"; osc.frequency.value = 600; osc.frequency.setValueAtTime(800, t + 0.05); osc.frequency.setValueAtTime(600, t + 0.1); gain.gain.setValueAtTime(0.04, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2); osc.start(); osc.stop(t + 0.2); }
    else if (type === "arg") { osc.type = "sawtooth"; osc.frequency.value = 300; osc.frequency.setValueAtTime(80, t + 0.3); gain.gain.setValueAtTime(0.08, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6); osc.start(); osc.stop(t + 0.6); }
  } catch (e) { /* silent */ }
};

// ─── PIXEL DINO RENDERER ───
function DinoPixelArt({ type, size = 4, flip = false, style = {} }) {
  const sprite = DINO_SPRITES[type];
  if (!sprite) return null;
  return (
    <div style={{ display: "inline-block", transform: flip ? "scaleX(-1)" : "none", ...style }}>
      {sprite.pixels.map((row, y) => (
        <div key={y} style={{ display: "flex", height: size }}>
          {row.split("").map((p, x) => (
            <div key={x} style={{ width: size, height: size, background: p === "1" ? sprite.color : "transparent" }} />
          ))}
        </div>
      ))}
    </div>
  );
}

// ─── CRT MONITOR ───
function CRTMonitor({ children }) {
  return (
    <div style={{ width: "100vw", height: "100vh", background: "#111", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Press Start 2P',monospace", overflow: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap" rel="stylesheet" />
      <style>{`
        @keyframes scanline{0%{top:-5%}100%{top:105%}}
        @keyframes flicker{0%,100%{opacity:1}50%{opacity:0.98}92%{opacity:0.97}}
        @keyframes textGlow{0%,100%{text-shadow:0 0 3px ${C64.lightBlue}60}50%{text-shadow:0 0 6px ${C64.lightBlue}90}}
        @keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
        @keyframes walkBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        @keyframes poopBounce{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}
        @keyframes starPulse{0%,100%{text-shadow:0 0 4px #ffee66}50%{text-shadow:0 0 12px #ffee66,0 0 20px #ffaa00}}
        @keyframes pixelFloat{0%{opacity:0}20%{opacity:1}80%{opacity:1}100%{opacity:0}}
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:6px}::-webkit-scrollbar-track{background:${C64.bgBlue}}::-webkit-scrollbar-thumb{background:${C64.lightBlue};border-radius:0}
        input,button{outline:none}
      `}</style>
      <div style={{ width: "min(96vw,980px)", height: "min(92vh,740px)", background: "radial-gradient(ellipse,#3a3a3a,#2a2a2a 40%,#1a1a1a)", borderRadius: 32, padding: "22px 26px 38px", position: "relative", boxShadow: "0 8px 40px rgba(0,0,0,0.8),inset 0 2px 4px rgba(255,255,255,0.05)" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 14, overflow: "hidden", border: "3px solid #555", position: "relative", boxShadow: "inset 0 0 30px rgba(0,0,0,0.5)" }}>
          <div style={{ width: "100%", height: "100%", position: "relative", background: C64.screenBg, overflow: "hidden", animation: "flicker 0.15s infinite" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.06) 2px,rgba(0,0,0,0.06) 4px)", pointerEvents: "none", zIndex: 100 }} />
            <div style={{ position: "absolute", left: 0, right: 0, height: 8, background: "linear-gradient(transparent,rgba(255,255,255,0.03),transparent)", animation: "scanline 8s linear infinite", pointerEvents: "none", zIndex: 100 }} />
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, boxShadow: "inset 0 0 60px rgba(0,0,0,0.35)", borderRadius: 6, pointerEvents: "none", zIndex: 99 }} />
            <div style={{ width: "100%", height: "100%", position: "relative", zIndex: 1, animation: "textGlow 4s ease-in-out infinite" }}>
              {children}
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", bottom: 10, left: "50%", transform: "translateX(-50%)", color: "#666", fontSize: 7, fontFamily: "'Press Start 2P'", letterSpacing: 2 }}>PROSAURIER 2025</div>
        <div style={{ position: "absolute", bottom: 14, right: 40, width: 7, height: 7, borderRadius: "50%", background: "#0f0", boxShadow: "0 0 6px #0f0,0 0 12px #0f080" }} />
      </div>
    </div>
  );
}

// ─── BOOT SEQUENCE ───
const BOOT_LINES = [
  { text: "", d: 300 }, { text: "    **** PROSAURIER 64 BASIC V2 ****", d: 100 }, { text: "", d: 50 },
  { text: " 64K RAM SYSTEM  38911 BASIC BYTES FREE", d: 100 }, { text: "", d: 50 }, { text: "READY.", d: 500 },
  { text: 'LOAD "PROSAURIER",8,1', d: 800, typing: true }, { text: "", d: 200 },
  { text: "SEARCHING FOR PROSAURIER", d: 600 }, { text: "LOADING", d: 800 }, { text: "READY.", d: 400 },
  { text: "RUN", d: 600, typing: true }, { text: "", d: 300 },
  { text: "INITIALIZING DINO PARK MANAGER...", d: 500 },
  { text: "GENOME DATABASE.......... OK", d: 200 }, { text: "ENCLOSURE SYSTEMS........ OK", d: 200 },
  { text: "FEEDING PROTOCOLS........ OK", d: 200 }, { text: "SECURITY FENCES.......... OK", d: 200 },
  { text: "STAFF MANAGEMENT......... OK", d: 200 }, { text: "STAR RATING SYSTEM....... OK", d: 200 },
  { text: "", d: 200 }, { text: "PROSAURIER V.2025 - READY", d: 400 }, { text: "", d: 100 },
  { text: "BY SASCHA ATHMER  ///  SINCE 2016", d: 600 },
];

function BootSequence({ onComplete }) {
  const [lines, setLines] = useState([]);
  const [done, setDone] = useState(false);
  useEffect(() => {
    let i = 0, tm;
    const add = () => {
      if (i >= BOOT_LINES.length) { setDone(true); return; }
      const l = BOOT_LINES[i];
      setLines(p => [...p, l.text]);
      if (l.text && !l.typing) playSound("key");
      if (l.typing) playSound("boot");
      i++;
      tm = setTimeout(add, l.d);
    };
    tm = setTimeout(add, 500);
    return () => clearTimeout(tm);
  }, []);
  return (
    <div style={{ width: "100%", height: "100%", padding: 16, color: C64.textBlue, fontSize: 10, lineHeight: "18px", cursor: done ? "pointer" : "default", overflow: "hidden" }} onClick={() => done && onComplete()}>
      {lines.map((l, i) => <div key={i} style={{ whiteSpace: "pre", minHeight: 18 }}>{l}</div>)}
      {done && <div style={{ marginTop: 16, animation: "blink 1s infinite", color: C64.yellow }}>▶ DRÜCKE IRGENDWO ZUM STARTEN</div>}
      {!done && <span style={{ animation: "blink 0.6s infinite" }}>█</span>}
    </div>
  );
}

// ─── ENDING SEQUENCE ───
function EndingSequence({ dinos, cheat }) {
  const [phase, setPhase] = useState("init");
  const [floatingDinos, setFloatingDinos] = useState([]);

  useEffect(() => {
    const timers = [];
    if (cheat) {
      playSound("arg");
      setPhase("cheatText");
      timers.push(setTimeout(() => setPhase("black"), 3500));
      timers.push(setTimeout(() => setPhase("grave"), 5000));
      timers.push(setTimeout(() => setPhase("thanks"), 10000));
      timers.push(setTimeout(() => setPhase("credits"), 14000));
    } else {
      setPhase("grave");
      timers.push(setTimeout(() => setPhase("thanks"), 5000));
      timers.push(setTimeout(() => setPhase("credits"), 9000));
    }
    return () => timers.forEach(clearTimeout);
  }, [cheat]);

  useEffect(() => {
    if (phase !== "credits") return;
    const iv = setInterval(() => {
      setFloatingDinos(p => {
        const n = [...p, { id: Date.now(), type: DINO_TYPES[Math.floor(Math.random() * 10)].id, x: Math.random() * 90 + 5, y: Math.random() * 80 + 10 }];
        return n.slice(-20);
      });
    }, 600);
    return () => clearInterval(iv);
  }, [phase]);

  const bg = phase === "cheatText" || phase === "black" || phase === "credits" ? C64.black : C64.screenBg;
  return (
    <div style={{ width: "100%", height: "100%", background: bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: C64.textBlue, fontSize: 10, transition: "background 1.5s", position: "relative", overflow: "hidden" }}>
      {phase === "cheatText" && (
        <div style={{ animation: "fadeIn 1s", textAlign: "center", color: C64.yellow, fontSize: 11, lineHeight: "24px" }}>
          "Oh... wo kommen denn<br />die ganzen Dinos her?!"
        </div>
      )}
      {phase === "black" && <div />}
      {phase === "grave" && (
        <div style={{ animation: "fadeIn 2s", textAlign: "center" }}>
          <div style={{ fontSize: 40, marginBottom: 24 }}>🪦</div>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6, maxWidth: 520 }}>
            {dinos.slice(0, 40).map((d, i) => <DinoPixelArt key={i} type={d.typeId} size={3} flip={i % 2 === 0} />)}
          </div>
        </div>
      )}
      {phase === "thanks" && (
        <div style={{ animation: "fadeIn 2s", textAlign: "center", lineHeight: "26px" }}>
          <div style={{ color: C64.yellow, fontSize: 12, marginBottom: 16 }}>Du hast dein Leben für die<br />Dinosaurier gelebt!</div>
          <div style={{ color: C64.green, fontSize: 16, animation: "starPulse 2s infinite" }}>DANKE!</div>
        </div>
      )}
      {phase === "credits" && (
        <div style={{ animation: "fadeIn 2s", textAlign: "center", zIndex: 2 }}>
          <div style={{ fontSize: 18, color: C64.yellow, marginBottom: 28 }}>═══ ENDE ═══</div>
          <div style={{ fontSize: 8, lineHeight: "20px", color: C64.textBlue }}>
            <div style={{ marginBottom: 14 }}>PROSAURIER V.2025</div>
            <div>DINO PARK MANAGER</div>
            <div style={{ marginTop: 14, color: C64.grey }}>ORIGINAL: 10.01.2016</div>
            <div style={{ color: C64.grey }}>REMASTER: 2025</div>
            <div style={{ marginTop: 14, color: C64.cyan }}>BY SASCHA ATHMER</div>
            <div style={{ marginTop: 24, fontSize: 7, color: C64.grey }}>DANKE FÜRS SPIELEN</div>
          </div>
          {floatingDinos.map(fd => (
            <div key={fd.id} style={{ position: "absolute", left: `${fd.x}%`, top: `${fd.y}%`, animation: "pixelFloat 3s forwards", zIndex: 1, pointerEvents: "none" }}>
              <DinoPixelArt type={fd.type} size={2} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── MAIN GAME ───
export default function DinoParkerGame() {
  const [phase, setPhase] = useState("boot");
  const [money, setMoney] = useState(1500);
  const [dinos, setDinos] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [fences, setFences] = useState([]);
  const [staff, setStaff] = useState([]);
  const [event, setEvent] = useState(null);
  const [message, setMessage] = useState("");
  const [selectedDino, setSelectedDino] = useState(null);
  const [examDino, setExamDino] = useState(null);
  const [examResults, setExamResults] = useState({});
  const [examTool, setExamTool] = useState(null);
  const [poops, setPoops] = useState([]);
  const [meadowDinos, setMeadowDinos] = useState([]);
  const [showShop, setShowShop] = useState(false);
  const [shopTab, setShopTab] = useState("food");
  const [inputMode, setInputMode] = useState(null);
  const [inputValue, setInputValue] = useState("");
  const [inputTarget, setInputTarget] = useState(null);
  const [showRetirement, setShowRetirement] = useState(false);
  const [retirementShown, setRetirementShown] = useState(false);
  const [ending, setEnding] = useState(false);
  const [endingCheat, setEndingCheat] = useState(false);
  const [cheatBuffer, setCheatBuffer] = useState("");
  const lastTickRef = useRef(Date.now());
  const TARGET_MONEY = 1500;
  const MAX_DINOS = 40;

  const getMaxStarForNew = useCallback(() => {
    const n = dinos.length;
    if (n >= 34) return 5;
    if (n >= 26) return 4;
    if (n >= 13) return 3;
    if (n >= 5) return 2;
    return 1;
  }, [dinos.length]);

  const getStarForNew = useCallback(() => {
    const max = getMaxStarForNew();
    if (max <= 1) return 1;
    const r = Math.random();
    if (max >= 5 && r < 0.05) return 5;
    if (max >= 4 && r < 0.12) return 4;
    if (max >= 3 && r < 0.25) return 3;
    if (max >= 2 && r < 0.45) return 2;
    return 1;
  }, [getMaxStarForNew]);

  const getMoneyRate = useCallback(() => {
    const deficit = Math.max(0, TARGET_MONEY - money);
    const base = 0.5 + dinos.length * 0.3;
    const urgency = deficit > 800 ? 4 : deficit > 400 ? 2.5 : deficit > 100 ? 1.5 : 1;
    return base * urgency;
  }, [money, dinos.length]);

  const earnMoney = useCallback((amount, reason) => {
    setMoney(m => m + amount);
    if (reason) setMessage(`+${amount}$ Spende: ${reason}`);
    playSound("coin");
  }, []);

  // Cheat code: xyzzy
  useEffect(() => {
    if (phase !== "menu" && phase !== "meadow") return;
    const handler = (e) => {
      const nb = (cheatBuffer + e.key).slice(-5);
      setCheatBuffer(nb);
      if (nb.toLowerCase() === "xyzzy") {
        const cheats = [];
        for (let i = 0; i < 40; i++) {
          const t = DINO_TYPES[i % 10];
          cheats.push({
            id: Date.now() + i, typeId: t.id, name: t.name, sciName: t.sciName, epoch: t.epoch,
            health: 100, hunger: 100, happiness: 100, donationRate: t.donationRate,
            examined: true, stars: 5, starProgress: 1,
            weight: (500 + Math.random() * 2000).toFixed(0) + " kg",
            height: (2 + Math.random() * 4).toFixed(1) + " m",
            notes: "", customName: "",
          });
        }
        setDinos(cheats);
        setEndingCheat(true);
        setEnding(true);
        setPhase("ending");
      }
    };
    window.addEventListener("keypress", handler);
    return () => window.removeEventListener("keypress", handler);
  }, [phase, cheatBuffer]);

  // Secret ending: all 40 at 5 stars
  useEffect(() => {
    if (dinos.length === 40 && dinos.every(d => d.stars >= 5) && !ending) {
      setEnding(true);
      setEndingCheat(false);
      setPhase("ending");
    }
  }, [dinos, ending]);

  // Event generator
  const generateEvent = useCallback(() => {
    if (dinos.length >= MAX_DINOS) return null;
    const roll = Math.random();
    const typeIdx = Math.floor(Math.random() * DINO_TYPES.length);
    const type = DINO_TYPES[typeIdx];
    const stars = getStarForNew();
    if (roll < 0.45) {
      const health = 50 + stars * 10 + Math.floor(Math.random() * 10);
      return { kind: "buy", type, price: type.basePrice + stars * 80 + Math.floor(Math.random() * 50) - 25, health, stars, desc: `Händler: ${stars}★ ${type.name}!` };
    } else {
      const health = 10 + Math.floor(Math.random() * 25);
      return { kind: "found", type, healCost: Math.floor((100 - health) * 2), health, stars: Math.max(1, stars - 1), desc: `Fund: ${type.name}!` };
    }
  }, [dinos.length, getStarForNew]);

  // Game loop
  useEffect(() => {
    if (phase !== "meadow" && phase !== "menu" && phase !== "dino_detail") return;
    const iv = setInterval(() => {
      const now = Date.now();
      const dt = Math.min((now - lastTickRef.current) / 1000, 2);
      lastTickRef.current = now;
      const hasKeeper = staff.find(s => s.id === "keeper");
      const hasVet = staff.find(s => s.id === "vet");

      setDinos(prev => {
        let totalDon = 0;
        const up = prev.map(d => {
          let hunger = Math.max(0, d.hunger - dt * 0.6);
          let happiness = d.happiness;
          let health = d.health;
          let sp = d.starProgress || 0;
          if (hunger < 20) { happiness = Math.max(0, happiness - dt * 0.3); health = Math.max(3, health - dt * 0.08); }
          if (hunger > 60) happiness = Math.min(100, happiness + dt * 0.08);
          if (hasVet && health < 80) health = Math.min(100, health + dt * 0.15);
          if (health > 70 && hunger > 50 && happiness > 50) sp += dt * 0.002;
          let stars = d.stars;
          if (sp >= 1 && stars < 5) { stars++; sp = 0; }
          if (d.health > 40 && d.hunger > 25) totalDon += d.donationRate * dt * 0.08 * (1 + d.stars * 0.3);
          return { ...d, hunger, happiness, health, starProgress: sp, stars };
        });
        if (totalDon > 0) setMoney(m => m + Math.floor(totalDon * 10) / 10);
        return up;
      });

      // Progressive passive income
      setMoney(m => m + getMoneyRate() * dt * 0.3);

      // Keeper auto-clean
      if (hasKeeper && Math.random() < 0.03) {
        setPoops(prev => { if (prev.length > 0) { setMoney(m => m + 5); return prev.slice(1); } return prev; });
      }

      // Random poops
      if (Math.random() < 0.004 * dinos.length) {
        setPoops(prev => [...prev, { id: Date.now(), x: 8 + Math.random() * 78, y: 18 + Math.random() * 62 }]);
      }
    }, 400);
    return () => clearInterval(iv);
  }, [phase, dinos.length, staff, getMoneyRate]);

  // Meadow movement
  useEffect(() => {
    if (phase !== "meadow") return;
    setMeadowDinos(dinos.map((d, i) => ({
      ...d, mx: 8 + (i * 17) % 82, my: 22 + (i * 13) % 56,
      dx: (Math.random() - 0.5) * 0.35, dy: (Math.random() - 0.5) * 0.18, flip: Math.random() > 0.5,
    })));
    const iv = setInterval(() => {
      setMeadowDinos(prev => prev.map(d => {
        let nx = d.mx + d.dx, ny = d.my + d.dy, ndx = d.dx, ndy = d.dy;
        if (nx < 4 || nx > 88) { ndx = -ndx; nx = Math.max(4, Math.min(88, nx)); }
        if (ny < 18 || ny > 78) { ndy = -ndy; ny = Math.max(18, Math.min(78, ny)); }
        if (Math.random() < 0.02) { ndx = (Math.random() - 0.5) * 0.35; ndy = (Math.random() - 0.5) * 0.18; }
        return { ...d, mx: nx, my: ny, dx: ndx, dy: ndy, flip: ndx < 0 };
      }));
    }, 100);
    return () => clearInterval(iv);
  }, [phase, dinos]);

  // Event timer
  useEffect(() => {
    if (phase !== "menu" && phase !== "meadow") return;
    if (event || dinos.length >= MAX_DINOS) return;
    const hasAssistant = staff.find(s => s.id === "assistant");
    const delay = hasAssistant ? 4000 + Math.random() * 5000 : 8000 + Math.random() * 12000;
    const tm = setTimeout(() => {
      const ev = generateEvent();
      if (ev) { setEvent(ev); playSound("select"); }
    }, delay);
    return () => clearTimeout(tm);
  }, [phase, event, generateEvent, dinos.length, staff]);

  // Retirement prompt
  useEffect(() => {
    if (dinos.length >= MAX_DINOS && !retirementShown && !ending) {
      setShowRetirement(true);
      setRetirementShown(true);
    }
  }, [dinos.length, retirementShown, ending]);

  const addDino = (type, health, bought, stars) => {
    const nd = {
      id: Date.now(), typeId: type.id, name: type.name, sciName: type.sciName,
      epoch: type.epoch, health, hunger: bought ? 80 : 30, happiness: bought ? 60 : 20,
      donationRate: type.donationRate, examined: bought, stars: stars || 1, starProgress: 0,
      weight: bought ? (200 + Math.random() * 2000).toFixed(0) + " kg" : "?",
      height: bought ? (1 + Math.random() * 5).toFixed(1) + " m" : "?",
      notes: "", customName: "",
    };
    setDinos(prev => [...prev, nd]);
    playSound("buy");
    return nd;
  };

  const handleBuyEvent = () => {
    if (!event) return;
    if (dinos.length >= MAX_DINOS) { setMessage("Park voll! Max 40 Dinos."); setEvent(null); return; }
    if (event.kind === "buy") {
      if (money >= event.price) {
        setMoney(m => m - event.price);
        addDino(event.type, event.health, true, event.stars);
        setMessage(`${event.stars}★ ${event.type.name} gekauft für ${event.price}$!`);
      } else { setMessage("Nicht genug Geld!"); playSound("error"); }
    } else {
      const d = addDino(event.type, event.health, false, event.stars);
      setMessage(`${event.type.name} aufgenommen! Untersuchung nötig.`);
      setExamDino(d); setExamResults({}); setPhase("exam");
    }
    setEvent(null);
  };

  const feedDino = (dinoId, food) => {
    if (money < food.price) { setMessage("Nicht genug Geld!"); playSound("error"); return; }
    setMoney(m => m - food.price);
    let starMsg = "";
    setDinos(prev => prev.map(d => {
      if (d.id !== dinoId) return d;
      const isCarni = CARNIVORES.includes(d.typeId);
      const canEat = food.type === "any" || (food.type === "carnivore" && isCarni) || (food.type === "herbivore" && !isCarni);
      if (!canEat) { setMessage(`${d.customName || d.name} frisst das nicht!`); return d; }
      let sp = d.starProgress || 0;
      if (food.starBoost) sp += food.starBoost;
      let stars = d.stars;
      if (sp >= 1 && stars < 5) { stars++; sp = 0; playSound("star"); starMsg = `${d.customName || d.name} ist jetzt ${stars}★!`; }
      return { ...d, hunger: Math.min(100, d.hunger + food.feedValue), health: food.heals ? Math.min(100, d.health + food.heals) : d.health, happiness: Math.min(100, d.happiness + 5), starProgress: sp, stars };
    }));
    playSound("coin");
    setMessage(starMsg || `${food.name} verfüttert! -${food.price}$`);
  };

  const petDino = (dinoId) => {
    let starMsg = "";
    setDinos(prev => prev.map(d => {
      if (d.id !== dinoId) return d;
      let sp = (d.starProgress || 0) + 0.03;
      let stars = d.stars;
      if (sp >= 1 && stars < 5) { stars++; sp = 0; playSound("star"); starMsg = `${d.customName || d.name} ist jetzt ${stars}★!`; }
      return { ...d, happiness: Math.min(100, d.happiness + 3), starProgress: sp, stars };
    }));
    playSound("pet");
    setMessage(starMsg || "Gestreichelt! +Glück +★");
  };

  const cleanPoop = (poopId) => {
    setPoops(prev => prev.filter(p => p.id !== poopId));
    earnMoney(10, "Haufen aufgeräumt");
    playSound("poop");
  };

  const buyBuilding = (b) => {
    if (money < b.price) { setMessage("Nicht genug Geld!"); playSound("error"); return; }
    if (buildings.find(bb => bb.id === b.id)) return;
    setMoney(m => m - b.price);
    setBuildings(prev => [...prev, b]);
    setDinos(prev => prev.map(d => ({ ...d, happiness: Math.min(100, d.happiness + b.happiness) })));
    playSound("buy"); setMessage(`${b.name} gebaut!`);
  };

  const buyFence = (f) => {
    if (money < f.price) { setMessage("Nicht genug Geld!"); playSound("error"); return; }
    if (fences.find(ff => ff.id === f.id)) return;
    setMoney(m => m - f.price);
    setFences(prev => [...prev, f]);
    playSound("buy"); setMessage(`${f.name} errichtet!`);
  };

  const hireStaff = (s) => {
    if (dinos.length < s.minDinos) { setMessage(`Benötigt ${s.minDinos} Dinos!`); playSound("error"); return; }
    if (staff.find(ss => ss.id === s.id)) return;
    setStaff(prev => [...prev, s]);
    playSound("buy"); setMessage(`${s.name} eingestellt!`);
  };

  const handleExamClick = (e, tool) => {
    if (!examDino || !tool) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const z = tool.zone;
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
      playSound("select");
      const vals = { weight: (200 + Math.random() * 2000).toFixed(0) + " kg", height: (1 + Math.random() * 5).toFixed(1) + " m", skin: ["Rissig", "Trocken", "Normal", "Gesund"][Math.floor(Math.random() * 4)], heart: (50 + Math.floor(Math.random() * 40)) + " bpm", temp: (35 + Math.random() * 5).toFixed(1) + "°C" };
      setExamResults(prev => ({ ...prev, [tool.stat]: vals[tool.stat] }));
      earnMoney(10, `${tool.name} Untersuchung`);
    } else { playSound("error"); setMessage("Falscher Bereich!"); }
  };

  const finishExam = () => {
    if (!examDino) return;
    setDinos(prev => prev.map(d => d.id === examDino.id ? { ...d, examined: true, weight: examResults.weight || d.weight, height: examResults.height || d.height } : d));
    earnMoney(20, "Untersuchung fertig");
    setExamDino(null); setExamResults({}); setExamTool(null); setPhase("menu");
  };

  const saveGame = async () => { try { await window.storage.set("dp25", JSON.stringify({ money, dinos, buildings, fences, staff, poops })); playSound("select"); setMessage("✓ Gespeichert!"); } catch { setMessage("Fehler!"); } };
  const loadGame = async () => { try { const r = await window.storage.get("dp25"); if (r) { const s = JSON.parse(r.value); setMoney(s.money); setDinos(s.dinos); setBuildings(s.buildings || []); setFences(s.fences || []); setStaff(s.staff || []); setPoops(s.poops || []); playSound("select"); setMessage("Geladen!"); } } catch { setMessage("Kein Spielstand!"); } };

  const StatusBar = () => (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "3px 8px", background: C64.bgBlue + "e0", borderBottom: `1px solid ${C64.lightBlue}30`, fontSize: 8, color: C64.textBlue, flexShrink: 0 }}>
      <span style={{ color: C64.yellow }}>💰 {Math.floor(money)}$</span>
      <span>🦕 {dinos.length}/{MAX_DINOS}</span>
      <span>★max:{getMaxStarForNew()}</span>
      <span style={{ color: C64.grey }}>👥{staff.length}/3</span>
    </div>
  );

  // ─── RENDER ───
  if (ending) return <CRTMonitor><EndingSequence dinos={dinos} cheat={endingCheat} /></CRTMonitor>;

  return (
    <CRTMonitor>
      {phase === "boot" && <BootSequence onComplete={() => { setPhase("menu"); playSound("boot"); }} />}

      {/* ─── MAIN MENU ─── */}
      {phase === "menu" && (
        <div style={{ display: "flex", width: "100%", height: "100%", color: C64.textBlue, fontSize: 9 }}>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", borderRight: `2px solid ${C64.lightBlue}20` }}>
            <StatusBar />
            <div style={{ flex: 1, padding: 10, display: "flex", flexDirection: "column", overflow: "auto" }}>
              <div style={{ textAlign: "center", marginBottom: 6, color: C64.cyan, fontSize: 10, lineHeight: "16px", whiteSpace: "pre" }}>
                {"╔══════════════════════════════╗\n║  PROSAURIER 2025 - TERMINAL  ║\n╚══════════════════════════════╝"}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 1, marginTop: 4 }}>
                {[
                  { k: "1", l: `DINO-KARTEI (${dinos.length})`, a: () => { setPhase("dino_detail"); setSelectedDino(dinos[0] || null); } },
                  { k: "2", l: "WIESENANSICHT", a: () => setPhase("meadow") },
                  { k: "3", l: "SORTIEREN (A-Z)", a: () => { setDinos(p => [...p].sort((a, b) => (a.customName || a.name).localeCompare(b.customName || b.name))); setMessage("Sortiert!"); playSound("select"); } },
                  { k: "4", l: "SORTIEREN (★)", a: () => { setDinos(p => [...p].sort((a, b) => b.stars - a.stars)); setMessage("Nach ★ sortiert!"); playSound("select"); } },
                  { k: "5", l: "SUCHEN", a: () => { setInputMode("search"); setInputValue(""); } },
                  { k: "S", l: "SPEICHERN", a: saveGame },
                  { k: "L", l: "LADEN", a: loadGame },
                ].map(it => (
                  <div key={it.k} onClick={() => { playSound("key"); it.a(); }}
                    style={{ padding: "3px 6px", cursor: "pointer", borderLeft: "2px solid transparent", transition: "all 0.1s" }}
                    onMouseEnter={e => { e.currentTarget.style.background = C64.lightBlue + "18"; e.currentTarget.style.borderLeftColor = C64.cyan; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderLeftColor = "transparent"; }}>
                    ({it.k}) {it.l}
                  </div>
                ))}
              </div>
              {inputMode === "search" && (
                <div style={{ marginTop: 6, display: "flex", gap: 4, alignItems: "center" }}>
                  <span style={{ fontSize: 8 }}>SUCHE:</span>
                  <input autoFocus value={inputValue} onChange={e => setInputValue(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === "Enter") { const f = dinos.find(d => (d.customName || d.name).toLowerCase().includes(inputValue.toLowerCase())); if (f) { setSelectedDino(f); setPhase("dino_detail"); } else setMessage("Nicht gefunden!"); setInputMode(null); }
                      if (e.key === "Escape") setInputMode(null);
                    }}
                    style={{ background: "transparent", border: `1px solid ${C64.cyan}`, color: C64.textBlue, fontFamily: "'Press Start 2P'", fontSize: 8, padding: "2px 4px", width: 160 }} />
                </div>
              )}
              {/* Staff */}
              <div style={{ marginTop: 8, borderTop: `1px solid ${C64.lightBlue}20`, paddingTop: 6 }}>
                <div style={{ fontSize: 7, color: C64.grey, marginBottom: 3 }}>PERSONAL:</div>
                {STAFF.map(s => {
                  const hired = staff.find(ss => ss.id === s.id);
                  const can = dinos.length >= s.minDinos;
                  return (
                    <div key={s.id} onClick={() => !hired && can && hireStaff(s)}
                      style={{ fontSize: 7, padding: "2px 4px", cursor: hired ? "default" : can ? "pointer" : "default", color: hired ? C64.green : can ? C64.textBlue : C64.grey + "60", marginBottom: 1 }}
                      onMouseEnter={e => { if (!hired && can) e.currentTarget.style.background = C64.lightBlue + "15"; }}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      {s.emoji} {s.name} {hired ? "✓" : can ? "[Einstellen]" : `(ab ${s.minDinos})`}
                    </div>
                  );
                })}
              </div>
              {/* Quick dino list */}
              <div style={{ marginTop: 6, borderTop: `1px solid ${C64.lightBlue}20`, paddingTop: 4, flex: 1, overflow: "auto", minHeight: 0 }}>
                <div style={{ fontSize: 7, color: C64.grey, marginBottom: 2 }}>DINOS ({dinos.length}):</div>
                {dinos.length === 0 ? <div style={{ fontSize: 7, color: C64.grey + "60" }}>Warte auf Angebote...</div> :
                  dinos.slice(0, 14).map(d => (
                    <div key={d.id} onClick={() => { setSelectedDino(d); setPhase("dino_detail"); playSound("key"); }}
                      style={{ fontSize: 6, padding: "1px 3px", cursor: "pointer", display: "flex", alignItems: "center", gap: 3 }}
                      onMouseEnter={e => e.currentTarget.style.background = C64.lightBlue + "12"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <DinoPixelArt type={d.typeId} size={2} />
                      <span>{(d.customName || d.name).slice(0, 10)}</span>
                      <span style={{ color: STAR_COLORS[d.stars], marginLeft: "auto", fontSize: 5 }}>{STAR_CHARS[d.stars]}</span>
                    </div>
                  ))}
                {dinos.length > 14 && <div style={{ fontSize: 6, color: C64.grey }}>...+{dinos.length - 14} mehr</div>}
              </div>
            </div>
            <div style={{ padding: "3px 8px", background: C64.bgBlue + "e0", borderTop: `1px solid ${C64.lightBlue}30`, fontSize: 7, color: C64.yellow, minHeight: 16 }}>
              {message && `► ${message}`}
            </div>
          </div>

          {/* Right: Events */}
          <div style={{ width: 255, display: "flex", flexDirection: "column", padding: 10 }}>
            <div style={{ textAlign: "center", color: C64.yellow, marginBottom: 6, fontSize: 8 }}>── DINO-ANGEBOTE ──</div>
            {event ? (
              <div style={{ border: `2px solid ${event.kind === "buy" ? C64.green : C64.orange}`, padding: 8, borderRadius: 3, animation: "fadeIn 0.4s" }}>
                <div style={{ textAlign: "center", marginBottom: 4, color: event.kind === "buy" ? C64.green : C64.orange, fontSize: 8 }}>
                  {event.kind === "buy" ? "💰 HÄNDLER" : "🦕 FUNDTIER"}
                </div>
                <div style={{ display: "flex", justifyContent: "center", marginBottom: 4 }}><DinoPixelArt type={event.type.id} size={4} /></div>
                <div style={{ fontSize: 7, lineHeight: "13px" }}>
                  <div>ART: {event.type.name}</div>
                  <div style={{ fontSize: 6, color: C64.grey }}>({event.type.sciName})</div>
                  <div>STERNE: <span style={{ color: STAR_COLORS[event.stars] }}>{STAR_CHARS[event.stars]}</span></div>
                  <div>GRÖSSE: {event.type.size === "large" ? "Groß" : "Klein"}</div>
                  <div>HP: <span style={{ color: event.health > 50 ? C64.green : C64.lightRed }}>{event.health}%</span></div>
                  {event.kind === "buy" ? <div style={{ color: C64.yellow }}>PREIS: {event.price}$</div> : <div style={{ color: C64.orange }}>PFLEGE: ~{event.healCost}$</div>}
                </div>
                <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                  <button onClick={handleBuyEvent} style={{ flex: 1, padding: "5px 3px", background: C64.green, color: C64.black, border: "none", fontFamily: "'Press Start 2P'", fontSize: 7, cursor: "pointer" }}>{event.kind === "buy" ? "KAUFEN" : "AUFNEHMEN"}</button>
                  <button onClick={() => { setEvent(null); setMessage("Abgelehnt."); }} style={{ flex: 1, padding: "5px 3px", background: C64.red, color: C64.white, border: "none", fontFamily: "'Press Start 2P'", fontSize: 7, cursor: "pointer" }}>NEIN</button>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", color: C64.grey, fontSize: 7, marginTop: 16 }}>
                <div style={{ animation: "blink 2s infinite" }}>WARTE AUF ANGEBOTE...</div>
                <div style={{ marginTop: 8, fontSize: 6, color: C64.textBlue + "50" }}>Händler und Fundtiere{"\n"}erscheinen automatisch</div>
                {dinos.length >= MAX_DINOS && <div style={{ marginTop: 8, color: C64.yellow }}>PARK VOLL (40/40)</div>}
              </div>
            )}
            {/* Star legend */}
            <div style={{ marginTop: "auto", borderTop: `1px solid ${C64.lightBlue}20`, paddingTop: 6, fontSize: 6 }}>
              <div style={{ color: C64.grey, marginBottom: 3 }}>STERN-STUFEN:</div>
              {[1, 2, 3, 4, 5].map(s => (
                <div key={s} style={{ color: s <= getMaxStarForNew() ? STAR_COLORS[s] : C64.grey + "40", marginBottom: 1 }}>
                  {STAR_CHARS[s]} {s === 1 ? "Ab Start" : s === 2 ? "Ab 5 Dinos" : s === 3 ? "Ab 13 Dinos" : s === 4 ? "Ab 26 Dinos" : "Ab 34 Dinos"}
                </div>
              ))}
            </div>
          </div>

          {/* Retirement modal */}
          {showRetirement && (
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
              <div style={{ background: C64.bgBlue, border: `3px solid ${C64.yellow}`, padding: 24, borderRadius: 4, textAlign: "center", maxWidth: 360 }}>
                <div style={{ fontSize: 12, color: C64.yellow, marginBottom: 14 }}>🏖️ RENTE?</div>
                <div style={{ fontSize: 8, lineHeight: "18px", marginBottom: 18, color: C64.textBlue }}>
                  Du hast 40 Dinos!{"\n"}Bist du nicht etwas{"\n"}zu alt für den Scheiß?
                </div>
                <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                  <button onClick={() => { setShowRetirement(false); setEnding(true); setEndingCheat(false); setPhase("ending"); }}
                    style={{ padding: "8px 18px", background: C64.green, color: C64.black, border: "none", fontFamily: "'Press Start 2P'", fontSize: 8, cursor: "pointer" }}>JA, RENTE!</button>
                  <button onClick={() => setShowRetirement(false)}
                    style={{ padding: "8px 18px", background: C64.red, color: C64.white, border: "none", fontFamily: "'Press Start 2P'", fontSize: 8, cursor: "pointer" }}>NIEMALS!</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── EXAMINATION ─── */}
      {phase === "exam" && examDino && (
        <div style={{ width: "100%", height: "100%", color: C64.textBlue, fontSize: 9, display: "flex", flexDirection: "column" }}>
          <StatusBar />
          <div style={{ textAlign: "center", color: C64.cyan, padding: "6px 0", fontSize: 10, flexShrink: 0 }}>
            ═══ UNTERSUCHUNG: {examDino.name} ({examDino.stars}★) ═══
          </div>
          <div style={{ flex: 1, display: "flex", gap: 8, padding: "0 10px", minHeight: 0 }}>
            <div style={{ width: 90, display: "flex", flexDirection: "column", gap: 3, overflow: "auto" }}>
              <div style={{ fontSize: 7, color: C64.grey }}>WERKZEUGE:</div>
              {EXAM_TOOLS.map(tool => (
                <button key={tool.id} onClick={() => { setExamTool(tool); playSound("key"); }}
                  style={{ padding: "4px 3px", fontSize: 7, background: examTool?.id === tool.id ? C64.lightBlue + "30" : "transparent", border: `1px solid ${examTool?.id === tool.id ? C64.cyan : C64.lightBlue + "30"}`, color: C64.textBlue, fontFamily: "'Press Start 2P'", cursor: "pointer", textAlign: "left" }}>
                  {tool.icon} {tool.name}{examResults[tool.stat] && <span style={{ color: C64.green }}> ✓</span>}
                </button>
              ))}
              <div style={{ fontSize: 6, color: C64.grey, marginTop: 4 }}>Jede Messung{"\n"}= +10$ Spende!</div>
            </div>
            <div style={{ flex: 1, position: "relative", border: `2px solid ${C64.lightBlue}30`, borderRadius: 3, cursor: examTool ? "crosshair" : "default", overflow: "hidden" }}
              onClick={e => examTool && handleExamClick(e, examTool)}>
              <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }}><DinoPixelArt type={examDino.typeId} size={9} /></div>
              {examTool && <div style={{ position: "absolute", top: `${examTool.zone.y}%`, left: `${examTool.zone.x}%`, width: `${examTool.zone.w}%`, height: `${examTool.zone.h}%`, border: `1px dashed ${C64.yellow}35`, borderRadius: 2, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", opacity: 0.5, fontSize: 16 }}>{examTool.icon}</div>}
              {!examTool && <div style={{ position: "absolute", bottom: 8, left: 0, right: 0, textAlign: "center", fontSize: 7, color: C64.grey }}>← Werkzeug wählen, dann klicken</div>}
            </div>
            <div style={{ width: 140, fontSize: 7, overflow: "auto" }}>
              <div style={{ color: C64.yellow, marginBottom: 6 }}>ERGEBNISSE:</div>
              {Object.entries(examResults).map(([k, v]) => <div key={k} style={{ marginBottom: 3 }}><span style={{ color: C64.grey }}>{k.toUpperCase()}:</span> <span style={{ color: C64.green }}>{v}</span></div>)}
              {Object.keys(examResults).length === 0 && <div style={{ color: C64.grey + "60" }}>Noch keine Daten...</div>}
              <button onClick={finishExam} style={{ marginTop: 12, padding: "6px 10px", background: Object.keys(examResults).length >= 3 ? C64.green : C64.grey, color: C64.black, border: "none", fontFamily: "'Press Start 2P'", fontSize: 7, cursor: "pointer", width: "100%" }}>
                FERTIG ({Object.keys(examResults).length}/5)
              </button>
            </div>
          </div>
          <div style={{ padding: "3px 8px", background: C64.bgBlue + "e0", borderTop: `1px solid ${C64.lightBlue}30`, fontSize: 7, color: C64.yellow, minHeight: 16, flexShrink: 0 }}>
            {message && `► ${message}`}
          </div>
        </div>
      )}

      {/* ─── DINO DETAIL ─── */}
      {phase === "dino_detail" && (
        <div style={{ width: "100%", height: "100%", color: C64.textBlue, fontSize: 9, display: "flex", flexDirection: "column" }}>
          <StatusBar />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 10px", flexShrink: 0 }}>
            <span style={{ color: C64.cyan, fontSize: 10 }}>═══ DINO-KARTEI ═══</span>
            <button onClick={() => { setPhase("menu"); playSound("key"); }}
              style={{ background: "transparent", border: `1px solid ${C64.cyan}`, color: C64.textBlue, fontFamily: "'Press Start 2P'", fontSize: 7, padding: "3px 8px", cursor: "pointer" }}>◄ ZURÜCK</button>
          </div>
          {dinos.length === 0 ? (
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: C64.grey, fontSize: 8 }}>Keine Dinos. Warte auf Angebote!</div>
          ) : (
            <div style={{ flex: 1, display: "flex", gap: 8, padding: "0 10px", minHeight: 0, overflow: "hidden" }}>
              <div style={{ width: 145, borderRight: `1px solid ${C64.lightBlue}20`, paddingRight: 6, overflow: "auto" }}>
                {dinos.map(d => (
                  <div key={d.id} onClick={() => { setSelectedDino(d); playSound("key"); }}
                    style={{ padding: "3px 3px", cursor: "pointer", marginBottom: 1, background: selectedDino?.id === d.id ? C64.lightBlue + "18" : "transparent", borderLeft: selectedDino?.id === d.id ? `2px solid ${C64.cyan}` : "2px solid transparent", display: "flex", alignItems: "center", gap: 4 }}>
                    <DinoPixelArt type={d.typeId} size={2} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 6, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 85 }}>{d.customName || d.name}</div>
                      <div style={{ fontSize: 5, color: STAR_COLORS[d.stars] }}>{STAR_CHARS[d.stars]}</div>
                    </div>
                    <span style={{ marginLeft: "auto", fontSize: 5, color: d.health > 50 ? C64.green : C64.lightRed }}>{Math.floor(d.health)}%</span>
                  </div>
                ))}
              </div>
              {selectedDino ? (
                <div style={{ flex: 1, overflow: "auto", paddingBottom: 8 }}>
                  <div style={{ display: "flex", gap: 12, marginBottom: 6 }}>
                    <div><DinoPixelArt type={selectedDino.typeId} size={5} /></div>
                    <div style={{ fontSize: 7, lineHeight: "13px" }}>
                      <div style={{ fontSize: 9, color: C64.cyan, marginBottom: 2 }}>{selectedDino.customName || selectedDino.name}</div>
                      <div style={{ fontSize: 6, color: C64.grey }}>({selectedDino.sciName})</div>
                      <div style={{ color: STAR_COLORS[selectedDino.stars], fontSize: 9, margin: "2px 0" }}>{STAR_CHARS[selectedDino.stars]}</div>
                      <div>EPOCHE: {selectedDino.epoch}</div>
                      <div>HP: <span style={{ color: selectedDino.health > 50 ? C64.green : C64.lightRed }}>{Math.floor(selectedDino.health)}%</span> | HUNGER: <span style={{ color: selectedDino.hunger > 30 ? C64.green : C64.lightRed }}>{Math.floor(selectedDino.hunger)}%</span></div>
                      <div>GLÜCK: {Math.floor(selectedDino.happiness)}% | ★PROG: {((selectedDino.starProgress || 0) * 100).toFixed(0)}%</div>
                      <div>GEWICHT: {selectedDino.weight} | GRÖSSE: {selectedDino.height}</div>
                      <div>TYP: {DINO_TYPES.find(t => t.id === selectedDino.typeId)?.size === "large" ? "Groß" : "Klein"} | SPENDEN: {selectedDino.donationRate}$/s ×{(1 + selectedDino.stars * 0.3).toFixed(1)}</div>
                    </div>
                  </div>
                  {/* Name & Notes */}
                  <div style={{ fontSize: 7, borderTop: `1px solid ${C64.lightBlue}20`, paddingTop: 4, marginBottom: 4 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 3 }}>
                      <span style={{ color: C64.grey }}>NAME:</span>
                      {inputMode === "name" && inputTarget === selectedDino.id ? (
                        <input autoFocus value={inputValue} onChange={e => setInputValue(e.target.value)}
                          onKeyDown={e => { if (e.key === "Enter") { setDinos(p => p.map(d => d.id === selectedDino.id ? { ...d, customName: inputValue } : d)); setSelectedDino(p => ({ ...p, customName: inputValue })); setInputMode(null); playSound("select"); } if (e.key === "Escape") setInputMode(null); }}
                          style={{ background: "transparent", border: `1px solid ${C64.cyan}`, color: C64.textBlue, fontFamily: "'Press Start 2P'", fontSize: 7, padding: "1px 3px", width: 140 }} />
                      ) : (
                        <span onClick={() => { setInputMode("name"); setInputTarget(selectedDino.id); setInputValue(selectedDino.customName || ""); }}
                          style={{ cursor: "pointer", borderBottom: `1px dashed ${C64.cyan}40`, padding: "0 3px" }}>{selectedDino.customName || "[Benennen]"}</span>
                      )}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <span style={{ color: C64.grey }}>NOTIZ:</span>
                      {inputMode === "notes" && inputTarget === selectedDino.id ? (
                        <input autoFocus value={inputValue} onChange={e => setInputValue(e.target.value)}
                          onKeyDown={e => { if (e.key === "Enter") { setDinos(p => p.map(d => d.id === selectedDino.id ? { ...d, notes: inputValue } : d)); setSelectedDino(p => ({ ...p, notes: inputValue })); setInputMode(null); playSound("select"); } if (e.key === "Escape") setInputMode(null); }}
                          style={{ background: "transparent", border: `1px solid ${C64.cyan}`, color: C64.textBlue, fontFamily: "'Press Start 2P'", fontSize: 7, padding: "1px 3px", flex: 1 }} />
                      ) : (
                        <span onClick={() => { setInputMode("notes"); setInputTarget(selectedDino.id); setInputValue(selectedDino.notes || ""); }}
                          style={{ cursor: "pointer", borderBottom: `1px dashed ${C64.cyan}40`, padding: "0 3px" }}>{selectedDino.notes || "[Notiz]"}</span>
                      )}
                    </div>
                  </div>
                  {/* Actions */}
                  <div style={{ display: "flex", gap: 3, flexWrap: "wrap", marginBottom: 4 }}>
                    <button onClick={() => petDino(selectedDino.id)} style={{ padding: "3px 5px", background: C64.cyan + "25", border: `1px solid ${C64.cyan}60`, color: C64.textBlue, fontFamily: "'Press Start 2P'", fontSize: 6, cursor: "pointer" }}>🤚 STREICHELN</button>
                    {!selectedDino.examined && <button onClick={() => { setExamDino(selectedDino); setExamResults({}); setPhase("exam"); }} style={{ padding: "3px 5px", background: C64.orange + "25", border: `1px solid ${C64.orange}60`, color: C64.textBlue, fontFamily: "'Press Start 2P'", fontSize: 6, cursor: "pointer" }}>🔍 UNTERSUCHEN</button>}
                    <button onClick={() => { setDinos(prev => prev.filter(d => d.id !== selectedDino.id)); setSelectedDino(null); playSound("error"); setMessage("Dino entfernt."); }} style={{ padding: "3px 5px", background: C64.red + "25", border: `1px solid ${C64.red}60`, color: C64.lightRed, fontFamily: "'Press Start 2P'", fontSize: 6, cursor: "pointer" }}>✕ ENTFERNEN</button>
                  </div>
                  {/* Feed */}
                  <div style={{ borderTop: `1px solid ${C64.lightBlue}20`, paddingTop: 3 }}>
                    <div style={{ fontSize: 6, color: C64.grey, marginBottom: 2 }}>FÜTTERN / BONBON:</div>
                    <div style={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                      {FOOD_ITEMS.map(f => (
                        <button key={f.id} onClick={() => feedDino(selectedDino.id, f)}
                          style={{ padding: "2px 4px", background: "transparent", border: `1px solid ${C64.lightBlue}35`, color: C64.textBlue, fontFamily: "'Press Start 2P'", fontSize: 5, cursor: "pointer" }}>
                          {f.emoji}{f.name} {f.price}$
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: C64.grey, fontSize: 8 }}>← Dino auswählen</div>
              )}
            </div>
          )}
          <div style={{ padding: "3px 8px", background: C64.bgBlue + "e0", borderTop: `1px solid ${C64.lightBlue}30`, fontSize: 7, color: C64.yellow, minHeight: 16, flexShrink: 0 }}>
            {message && `► ${message}`}
          </div>
        </div>
      )}

      {/* ─── MEADOW ─── */}
      {phase === "meadow" && (
        <div style={{ width: "100%", height: "100%", color: C64.textBlue, fontSize: 9, display: "flex", flexDirection: "column", position: "relative" }}>
          <StatusBar />
          <div style={{ flex: 1, position: "relative", overflow: "hidden", transition: "all 0.3s", background: "linear-gradient(180deg,#1a3a1a 0%,#2a5a2a 25%,#3a7a3a 60%,#2a6a2a 100%)" }}>
            <div style={{ position: "absolute", top: "3%", left: "12%", color: "#ffffff18", fontSize: 18 }}>☁</div>
            <div style={{ position: "absolute", top: "6%", left: "55%", color: "#ffffff12", fontSize: 14 }}>☁</div>
            <div style={{ position: "absolute", top: "2%", right: "15%", color: "#ffffff10", fontSize: 10 }}>☁</div>
            {/* Fences */}
            {fences.map(f => (
              <div key={f.id} style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: f.id === "wood_fence" ? 10 : f.id === "steel_fence" ? 12 : 14, borderTop: f.id === "wood_fence" ? "2px solid #886644" : f.id === "steel_fence" ? "2px solid #aaa" : `2px solid ${C64.yellow}`, background: f.id === "wood_fence" ? "#66442220" : f.id === "steel_fence" ? "#88888815" : `${C64.yellow}08`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 4, color: C64.grey }}>
                {f.name}
              </div>
            ))}
            {/* Buildings */}
            {buildings.map(b => (
              <div key={b.id} style={{ position: "absolute", fontSize: 14, top: b.id === "shelter" ? "8%" : b.id === "pond" ? "72%" : b.id === "lab" ? "10%" : "65%", left: b.id === "shelter" ? "3%" : b.id === "pond" ? "72%" : b.id === "lab" ? "82%" : "42%" }}>
                {b.emoji}<div style={{ fontSize: 4, color: C64.white + "80", textAlign: "center" }}>{b.name}</div>
              </div>
            ))}
            {/* Dinos */}
            {meadowDinos.map(d => (
              <div key={d.id} style={{ position: "absolute", left: `${d.mx}%`, top: `${d.my}%`, transition: "left 0.1s linear,top 0.1s linear", cursor: "pointer", animation: "walkBob 0.6s infinite" }}
                onClick={() => { setSelectedDino(d); setPhase("dino_detail"); playSound("key"); }}
                title={`${d.customName || d.name} ${STAR_CHARS[d.stars]} HP:${Math.floor(d.health)}`}>
                <DinoPixelArt type={d.typeId} size={3} flip={d.flip} />
                <div style={{ fontSize: 4, textAlign: "center", color: C64.white, textShadow: "1px 1px 0 #000" }}>{(d.customName || d.name).slice(0, 8)}</div>
                <div style={{ fontSize: 4, textAlign: "center", color: STAR_COLORS[d.stars] }}>{STAR_CHARS[d.stars]}</div>
                {d.hunger < 25 && <div style={{ fontSize: 7, textAlign: "center" }}>😫</div>}
              </div>
            ))}
            {/* Poops */}
            {poops.map(p => (
              <div key={p.id} onClick={() => cleanPoop(p.id)}
                style={{ position: "absolute", left: `${p.x}%`, top: `${p.y}%`, fontSize: 11, cursor: "pointer", animation: "poopBounce 2s infinite", filter: "drop-shadow(1px 1px 1px rgba(0,0,0,0.5))" }}
                title="+10$ fürs Aufräumen">💩</div>
            ))}
            {dinos.length === 0 && <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", textAlign: "center", color: C64.white + "60", fontSize: 8 }}>Die Wiese ist leer...{"\n"}Kaufe Dinos im Terminal!</div>}
          </div>
          {/* Shop */}
          {showShop && (
            <div style={{ height: 130, background: C64.bgBlue + "f0", borderTop: `2px solid ${C64.lightBlue}40`, padding: 6, overflow: "auto", animation: "fadeIn 0.2s", flexShrink: 0 }}>
              <div style={{ display: "flex", gap: 3, marginBottom: 4 }}>
                {["food", "build", "fence", "staff"].map(tab => (
                  <button key={tab} onClick={() => setShopTab(tab)} style={{ background: shopTab === tab ? C64.lightBlue + "25" : "transparent", border: `1px solid ${C64.lightBlue}40`, color: C64.textBlue, fontFamily: "'Press Start 2P'", fontSize: 5, padding: "2px 5px", cursor: "pointer" }}>
                    {tab === "food" ? "🌿FUTTER" : tab === "build" ? "🏠GEBÄUDE" : tab === "fence" ? "🔒ZÄUNE" : "👥PERSONAL"}
                  </button>
                ))}
              </div>
              {shopTab === "food" && dinos.length > 0 && (
                <div style={{ fontSize: 5 }}>
                  {FOOD_ITEMS.map(f => (
                    <div key={f.id} style={{ display: "flex", alignItems: "center", gap: 3, marginBottom: 2, flexWrap: "wrap" }}>
                      <span style={{ minWidth: 110 }}>{f.emoji} {f.name} ({f.price}$)</span>
                      {dinos.slice(0, 8).map(d => (
                        <button key={d.id} onClick={() => feedDino(d.id, f)} style={{ background: "transparent", border: `1px solid ${C64.lightBlue}25`, color: C64.textBlue, fontFamily: "'Press Start 2P'", fontSize: 4, padding: "1px 2px", cursor: "pointer" }}>
                          →{(d.customName || d.name).slice(0, 5)}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              )}
              {shopTab === "build" && (
                <div style={{ display: "flex", gap: 3, flexWrap: "wrap", fontSize: 5 }}>
                  {BUILDINGS.map(b => { const built = buildings.find(bb => bb.id === b.id); return (
                    <button key={b.id} onClick={() => !built && buyBuilding(b)} disabled={!!built}
                      style={{ padding: "3px 5px", background: built ? C64.grey + "20" : "transparent", border: `1px solid ${C64.lightBlue}40`, color: built ? C64.grey : C64.textBlue, fontFamily: "'Press Start 2P'", fontSize: 5, cursor: built ? "default" : "pointer", textAlign: "left" }}>
                      {b.emoji} {b.name} {b.price}$ {built && "✓"}<br /><span style={{ color: C64.grey }}>{b.desc}</span>
                    </button>
                  ); })}
                </div>
              )}
              {shopTab === "fence" && (
                <div style={{ display: "flex", gap: 3, flexWrap: "wrap", fontSize: 5 }}>
                  {FENCE_TYPES.map(f => { const built = fences.find(ff => ff.id === f.id); return (
                    <button key={f.id} onClick={() => !built && buyFence(f)} disabled={!!built}
                      style={{ padding: "3px 5px", background: built ? C64.grey + "20" : "transparent", border: `1px solid ${C64.lightBlue}40`, color: built ? C64.grey : C64.textBlue, fontFamily: "'Press Start 2P'", fontSize: 5, cursor: built ? "default" : "pointer", textAlign: "left" }}>
                      🔒 {f.name} {f.price}$ {built && "✓"}<br /><span style={{ color: C64.grey }}>{f.desc}</span>
                    </button>
                  ); })}
                </div>
              )}
              {shopTab === "staff" && (
                <div style={{ display: "flex", gap: 3, flexWrap: "wrap", fontSize: 5 }}>
                  {STAFF.map(s => { const hired = staff.find(ss => ss.id === s.id); const can = dinos.length >= s.minDinos; return (
                    <button key={s.id} onClick={() => !hired && can && hireStaff(s)}
                      style={{ padding: "3px 5px", background: hired ? C64.green + "20" : "transparent", border: `1px solid ${hired ? C64.green : can ? C64.lightBlue : C64.grey}40`, color: hired ? C64.green : can ? C64.textBlue : C64.grey, fontFamily: "'Press Start 2P'", fontSize: 5, cursor: hired || !can ? "default" : "pointer", textAlign: "left" }}>
                      {s.emoji} {s.name} {hired && "✓"}<br /><span style={{ color: C64.grey }}>{s.desc}</span><br /><span style={{ color: can ? C64.yellow : C64.grey }}>Ab {s.minDinos} Dinos</span>
                    </button>
                  ); })}
                </div>
              )}
            </div>
          )}
          {/* Bottom bar */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "3px 6px", background: C64.bgBlue + "e0", borderTop: `1px solid ${C64.lightBlue}30`, flexShrink: 0 }}>
            <button onClick={() => { setPhase("menu"); playSound("key"); }} style={{ background: "transparent", border: `1px solid ${C64.cyan}`, color: C64.textBlue, fontFamily: "'Press Start 2P'", fontSize: 6, padding: "3px 6px", cursor: "pointer" }}>◄ TERMINAL</button>
            <button onClick={() => setShowShop(s => !s)} style={{ background: showShop ? C64.lightBlue + "20" : "transparent", border: `1px solid ${C64.cyan}`, color: C64.textBlue, fontFamily: "'Press Start 2P'", fontSize: 6, padding: "3px 6px", cursor: "pointer" }}>{showShop ? "▼" : "▲"} SHOP</button>
            <span style={{ fontSize: 6, color: C64.yellow }}>{message && `► ${message}`}</span>
            <span style={{ fontSize: 6, color: C64.grey }}>💩×{poops.length}</span>
          </div>
          {/* Event overlay */}
          {event && (
            <div style={{ position: "absolute", top: 30, right: 6, width: 175, background: C64.bgBlue + "f0", border: `2px solid ${event.kind === "buy" ? C64.green : C64.orange}`, padding: 6, borderRadius: 3, zIndex: 20, animation: "fadeIn 0.3s", fontSize: 6 }}>
              <div style={{ color: event.kind === "buy" ? C64.green : C64.orange, marginBottom: 3, fontSize: 7 }}>{event.kind === "buy" ? "💰 ANGEBOT!" : "🦕 FUNDTIER!"}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 3 }}>
                <DinoPixelArt type={event.type.id} size={3} />
                <div>
                  <div>{event.type.name}</div>
                  <div style={{ color: STAR_COLORS[event.stars] }}>{STAR_CHARS[event.stars]}</div>
                  <div style={{ color: C64.yellow }}>{event.kind === "buy" ? `${event.price}$` : `~${event.healCost}$`}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 3 }}>
                <button onClick={handleBuyEvent} style={{ flex: 1, padding: 3, background: C64.green, color: C64.black, border: "none", fontFamily: "'Press Start 2P'", fontSize: 5, cursor: "pointer" }}>{event.kind === "buy" ? "KAUFEN" : "JA"}</button>
                <button onClick={() => setEvent(null)} style={{ flex: 1, padding: 3, background: C64.red, color: C64.white, border: "none", fontFamily: "'Press Start 2P'", fontSize: 5, cursor: "pointer" }}>NEIN</button>
              </div>
            </div>
          )}
        </div>
      )}
    </CRTMonitor>
  );
}
