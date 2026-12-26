
import { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  FileText,
  UploadCloud,
  BrainCircuit,
  MessageCircle,
  ArrowUpRight,
  CheckCircle2,
  LoaderCircle,
  Zap,
  ShieldCheck,
  Send,
  X,
  Menu,
  FileCheck2,
  RotateCcw,
  LogOut,
  Settings as SettingsIcon,
  Palette,
  Moon,
  UserRound,
  Flame,
  Gauge,
  Leaf,
  Snowflake,
  Dumbbell,
  Gem,
  Ghost,
  Cpu,
  Fish,
  Sun,
} from "lucide-react";
import { supabase } from "./supabase";
import Auth from "./Auth";
import ResultRenderer from "./ResultRenderer";
import "./App.css";

// Accept either a backend origin or a base URL that already ends in /api.
const API_URL = (import.meta.env.VITE_API_URL || "")
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

// Vercel Functions impose a 4.5 MB request-body limit; keep headroom for multipart overhead.
const MAX_FILE_SIZE = 4 * 1024 * 1024;

function AlienFigure({ alien, className = "" }) {
  const shapes = {
    Heatblast: <g fill="currentColor"><path d="M32 3 25 15 17 10 20 23 11 28 21 34 17 48 27 43 32 58 37 43 47 48 43 34 53 28 44 23 47 10 39 15Z"/><path d="M24 31 28 35 24 38M40 31 36 35 40 38" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/><path d="M25 43 32 47 39 43" fill="none" stroke="#fff" strokeWidth="2"/></g>,
    XLR8: <g fill="currentColor"><path d="M22 12 39 5 49 13 43 24 37 28 42 43 35 56 28 43 30 29 18 24Z"/><path d="M37 9 54 2 48 18 42 22Z"/><path d="M20 25 7 19 15 32 26 35Z"/><path d="M38 27 55 36 49 42 39 37Z"/><path d="M27 55 17 62 29 60M37 54 46 62 35 60" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/></g>,
    Wildvine: <g fill="currentColor"><path d="M32 7 25 17 14 12 19 25 9 32 22 36 18 53 29 46 32 60 37 46 48 53 43 36 55 31 45 24 50 12 38 17Z"/><path d="M13 18Q2 10 6 3M48 18Q61 9 58 2M17 42Q5 45 4 55M47 42Q59 45 60 55" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/><circle cx="26" cy="29" r="2.5" fill="#fff"/><circle cx="38" cy="29" r="2.5" fill="#fff"/></g>,
    "Big Chill": <g fill="currentColor"><path d="M32 14 24 22 20 42 27 56 32 48 37 56 44 42 40 22Z"/><path d="M24 24 4 9 9 35 22 43ZM40 24 60 9 55 35 42 43Z"/><path d="M27 15 32 3 37 15" /><path d="M28 29 25 32M36 29 39 32" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/></g>,
    "Four Arms": <g fill="currentColor"><path d="M23 17 32 10 41 17 44 36 39 53 32 58 25 53 20 36Z"/><path d="M22 23 12 19 4 30 9 37 20 32M42 23 52 19 60 30 55 37 44 32M24 36 13 39 8 52 15 57 25 47M40 36 51 39 56 52 49 57 39 47"/><path d="M27 23 30 27M37 23 34 27" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/></g>,
    Diamondhead: <g fill="currentColor"><path d="M32 3 43 18 39 31 48 49 32 61 16 49 25 31 21 18Z"/><path d="M21 18 9 25 17 39 25 31ZM43 18 55 25 47 39 39 31Z"/><path d="M27 29 30 32M37 29 34 32" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/><path d="M32 37 28 45 36 45Z" fill="#fff"/></g>,
    Ghostfreak: <g fill="currentColor"><path d="M32 5Q48 8 47 28L54 48 43 43 39 58 32 49 25 58 21 43 10 48 17 28Q16 8 32 5Z"/><path d="M23 27 28 31M41 27 36 31" stroke="#fff" strokeWidth="3" strokeLinecap="round"/><path d="M28 39Q32 43 36 39" fill="none" stroke="#fff" strokeWidth="2"/></g>,
    Upgrade: <g fill="currentColor"><path d="M22 10 42 10 49 21 44 49 32 59 20 49 15 21Z"/><path d="M26 18 38 18 42 25 38 34 26 34 22 25Z" fill="#fff"/><circle cx="32" cy="26" r="5" /><path d="M19 35 8 42 14 49 24 44M45 35 56 42 50 49 40 44M25 51 21 62M39 51 43 62" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/><path d="M28 40 36 40 32 48Z" fill="#a3e635"/></g>,
    Ripjaws: <g fill="currentColor"><path d="M21 12 32 5 43 12 48 27 41 39 37 55 27 55 23 39 16 27Z"/><path d="M20 18 7 8 12 31 22 34ZM44 18 57 8 52 31 42 34Z"/><path d="M21 28 9 34 19 42M43 28 55 34 45 42" /><path d="M24 32 29 35 34 35 40 32 37 41 27 41Z" fill="#fff"/><path d="M28 34 30 38M36 34 34 38" stroke="#171717" strokeWidth="1.5"/></g>,
    Chromastone: <g fill="currentColor"><path d="M32 4 42 15 48 29 42 43 32 59 22 43 16 29 22 15Z"/><path d="M22 15 10 21 17 36 24 31ZM42 15 54 21 47 36 40 31Z"/><path d="M27 27 30 31M37 27 34 31" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/><path d="M32 35 26 43 32 48 38 43Z" fill="#fff"/></g>,
  };
  return <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">{shapes[alien] || shapes.Heatblast}</svg>;
}

const themeOptions = [
  { id: "warm", name: "Warm Editorial", alien: "Heatblast", icon: Flame, description: "The original DocMate look", colors: ["#e4e0d1", "#7b3237", "#2e1816"] },
  { id: "midnight", name: "Premium Midnight", alien: "XLR8", icon: Gauge, description: "Navy with electric cyan", colors: ["#101827", "#38bdf8", "#0b1220"] },
  { id: "emerald", name: "Emerald Academia", alien: "Wildvine", icon: Leaf, description: "Forest green and mint", colors: ["#102a24", "#52b788", "#0b211b"] },
  { id: "lilac", name: "Cyber Lavender", alien: "Big Chill", icon: Snowflake, description: "Soft violet with a futuristic edge", colors: ["#f8f9ff", "#7965e8", "#302a65"] },
  { id: "terracotta", name: "Sunset Terracotta", alien: "Four Arms", icon: Dumbbell, description: "Warm clay and cream", colors: ["#fff4e9", "#d97757", "#2d1e1a"] },
  { id: "arctic", name: "Arctic Glass", alien: "Diamondhead", icon: Gem, description: "Icy blue and clean white", colors: ["#f0f9ff", "#4cc9f0", "#10212b"] },
  { id: "cherry", name: "Cherry Noir", alien: "Ghostfreak", icon: Ghost, description: "Burgundy with rose accents", colors: ["#fff0f5", "#e75480", "#21121b"] },
  { id: "graphite", name: "Graphite Lime", alien: "Upgrade", icon: Cpu, description: "Minimal charcoal and lime", colors: ["#fafaf9", "#a3e635", "#171717"] },
  { id: "ocean", name: "Ocean Teal", alien: "Ripjaws", icon: Fish, description: "Deep teal and turquoise", colors: ["#f0fdfa", "#2dd4bf", "#102a32"] },
  { id: "solar", name: "Solar Flare", alien: "Chromastone", icon: Sun, description: "Golden amber with midnight ink", colors: ["#fff7df", "#f4a900", "#33220b"] },
];

const tools = [
  {
    id: "summary",
    title: "Smart Summary",
    description: "Turn lengthy documents into clear, concise notes.",
    icon: Sparkles,
    color: "violet",
  },
  {
    id: "quiz",
    title: "AI Quiz Maker",
    description: "Generate questions to test your understanding.",
    icon: BrainCircuit,
    color: "cyan",
  },
  {
    id: "ask",
    title: "Ask your PDF",
    description: "Ask questions and explore your document.",
    icon: MessageCircle,
    color: "pink",
  },
];

export default function App() {
  const [session, setSession] = useState(undefined);

  const [file, setFile] = useState(null);
  const [documentData, setDocumentData] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [activeTool, setActiveTool] = useState("summary");
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activePage, setActivePage] = useState("home");
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [historySearch, setHistorySearch] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("docmate-theme") || "warm");
  const [reduceMotion, setReduceMotion] = useState(() => localStorage.getItem("docmate-reduce-motion") === "true");
  const [omniOpen, setOmniOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("docmate-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("docmate-reduce-motion", String(reduceMotion));
    document.documentElement.classList.toggle("reduce-motion", reduceMotion);
  }, [reduceMotion]);

  const lastOmniScrollSound = useRef(0);

  // Original synthesized sci-fi sound design: three distinct stages.
  // These are Omnitrix-inspired effects, not samples from the Ben 10 soundtrack.
  async function playOmniSound(kind = "activate") {
    let audio;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audio = new AudioContextClass();

      // Wait until Safari has actually resumed audio before scheduling any tones.
      // Scheduling against a suspended context can silently lose short UI sound effects.
      if (audio.state === "suspended") {
        await audio.resume();
      }
      if (audio.state !== "running") {
        console.debug("Colour core audio context did not start:", audio.state);
        return;
      }

      const now = audio.currentTime;
      const master = audio.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(kind === "transform" ? 0.38 : 0.18, now + 0.025);
      master.connect(audio.destination);

      const tone = ({ frequency, start = 0, duration = 0.2, endFrequency, wave = "sine", volume = 0.45, attack = 0.012 }) => {
        const oscillator = audio.createOscillator();
        const envelope = audio.createGain();
        oscillator.type = wave;
        oscillator.frequency.setValueAtTime(frequency, now + start);
        if (endFrequency) {
          oscillator.frequency.exponentialRampToValueAtTime(Math.max(35, endFrequency), now + start + duration);
        }
        envelope.gain.setValueAtTime(0.0001, now + start);
        envelope.gain.exponentialRampToValueAtTime(volume, now + start + attack);
        envelope.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);
        oscillator.connect(envelope);
        envelope.connect(master);
        oscillator.start(now + start);
        oscillator.stop(now + start + duration + 0.025);
      };

      if (kind === "activate") {
        // Heavy core press, mechanical energy pulse, then the dial powering up.
        tone({ frequency: 92, start: 0, duration: 0.32, endFrequency: 48, wave: "sine", volume: 0.9 });
        tone({ frequency: 210, start: 0.035, duration: 0.24, endFrequency: 115, wave: "sawtooth", volume: 0.2 });
        tone({ frequency: 460, start: 0.22, duration: 0.22, endFrequency: 720, wave: "triangle", volume: 0.38 });
        tone({ frequency: 920, start: 0.39, duration: 0.2, endFrequency: 1280, wave: "sine", volume: 0.22 });
        tone({ frequency: 1380, start: 0.57, duration: 0.24, endFrequency: 760, wave: "triangle", volume: 0.18 });
      } else if (kind === "select") {
        // A crisp alien-dial tick with a bright, slightly bending confirmation chirp.
        tone({ frequency: 680, start: 0, duration: 0.075, endFrequency: 390, wave: "square", volume: 0.13, attack: 0.004 });
        tone({ frequency: 880, start: 0.045, duration: 0.13, endFrequency: 1180, wave: "triangle", volume: 0.3, attack: 0.006 });
        tone({ frequency: 1320, start: 0.105, duration: 0.16, endFrequency: 990, wave: "sine", volume: 0.18, attack: 0.008 });
      } else if (kind === "transform") {
        // A rising transformation charge, low impact, and a bright energy release.
        tone({ frequency: 68, start: 0, duration: 0.72, endFrequency: 38, wave: "sine", volume: 0.95 });
        tone({ frequency: 150, start: 0.08, duration: 0.62, endFrequency: 520, wave: "sawtooth", volume: 0.22 });
        tone({ frequency: 280, start: 0.24, duration: 0.58, endFrequency: 1120, wave: "triangle", volume: 0.25 });
        tone({ frequency: 740, start: 0.66, duration: 0.34, endFrequency: 1680, wave: "sawtooth", volume: 0.16 });
        tone({ frequency: 1480, start: 0.82, duration: 0.42, endFrequency: 620, wave: "sine", volume: 0.28 });
        tone({ frequency: 110, start: 0.86, duration: 0.5, endFrequency: 52, wave: "triangle", volume: 0.7 });
      }

      const duration = kind === "transform" ? 1.55 : kind === "activate" ? 1.05 : 0.48;
      master.gain.setValueAtTime(kind === "transform" ? 0.38 : 0.18, now + duration * 0.58);
      master.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      window.setTimeout(() => { if (audio.state !== "closed") audio.close().catch(() => {}); }, (duration + 0.45) * 1000);
    } catch (soundError) {
      console.debug("Colour core sound unavailable:", soundError);
    }
  }

  const fileInput = useRef(null);

  // Check the existing Supabase session and listen for login/logout.
  useEffect(() => {
    let active = true;

    async function loadSession() {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      if (error) {
        console.error("Session error:", error.message);
        setSession(null);
        return;
      }

      setSession(data.session ?? null);
    }

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (activePage !== "history" && activePage !== "settings") return;
    const targetId = activePage === "history" ? "history" : "settings";
    document.getElementById(targetId)?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [activePage, reduceMotion]);

  useEffect(() => {
    if (!session) return;

    const revealItems = document.querySelectorAll(".reveal");

    if (!("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealItems.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, [session]);

  function scrollToSection(id) {
    setMobileMenu(false);
    if (id !== "history") setActivePage("home");

    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
async function loadHistory() {
  if (!session?.access_token) return;

  setHistoryLoading(true);
  setHistoryError("");

  try {
    const response = await fetch(`${API_URL}/api/documents`, {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || "Unable to load document history.");
    }

    setHistory(data.documents || []);
  } catch (err) {
    setHistoryError(err.message || "Unable to load document history.");
  } finally {
    setHistoryLoading(false);
  }
}

  async function handleSignOut() {
    setSigningOut(true);
    setError("");

    try {
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      setFile(null);
      setDocumentData(null);
      setResult("");
      setQuestion("");
    } catch (err) {
      setError(err.message || "Could not sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  function chooseFile(selectedFile) {
    if (!selectedFile) return;

    setError("");
    setResult("");

    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a PDF file.");
      return;
    }

    if (selectedFile.size === 0) {
      setError("This PDF file is empty. Please select another file.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("Your PDF exceeds the 4 MB limit on this deployment. Please choose a smaller file.");
      return;
    }

    setFile(selectedFile);
    setDocumentData(null);
  }

  async function uploadPDF() {
    if (!file) {
      setError("Please choose a PDF file first.");
      return;
    }

    setUploading(true);
    setError("");
    setResult("");

    try {
      const formData = new FormData();
      formData.append("pdf", file);

      const response = await fetch(`${API_URL}/api/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        body: formData,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.error || `Upload failed with status ${response.status}.`
        );
      }

      if (!data.id && !data.documentId) {
        throw new Error(
          "The server did not return a document ID. Please check your backend."
        );
      }

      setDocumentData({
        ...data,
        id: data.id || data.documentId,
      });

      scrollToSection("tools");
    } catch (err) {
      setError(
        err.message ||
          "Could not connect to DocMate. Check that your backend is running."
      );
    } finally {
      setUploading(false);
    }
  }

  async function runAI() {
    if (!documentData?.id) {
      setError("Upload a PDF successfully before using an AI tool.");
      scrollToSection("upload");
      return;
    }

    if (activeTool === "ask" && !question.trim()) {
      setError("Enter a question about your PDF first.");
      return;
    }

    setAnalyzing(true);
    setError("");
    setResult("");

    try {
      const response = await fetch(`${API_URL}/api/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          documentId: documentData.id,
          action: activeTool,
          question: question.trim(),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.error ||
            "AI analysis failed. Check that your backend implements /api/analyze."
        );
      }

      const answer = data.result || data.answer || data.summary;

      if (typeof answer !== "string" || !answer.trim()) {
        throw new Error("The server returned an empty result.");
      }

      setResult(answer);
      scrollToSection("result");
    } catch (err) {
      setError(
        err.message ||
          "Unable to analyze this document. Please try again."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  function resetDocument() {
    setFile(null);
    setDocumentData(null);
    setResult("");
    setError("");
    setQuestion("");

    if (fileInput.current) {
      fileInput.current.value = "";
    }
  }

  const fileSizeMB = file
    ? (file.size / (1024 * 1024)).toFixed(2)
    : "0";

  // Wait until Supabase finishes checking the session.
  if (session === undefined) {
    return (
      <div className="auth-page">
        <p>Loading DocMate...</p>
      </div>
    );
  }

  // Show login and registration when the user is signed out.
  if (!session) {
    return <Auth onLogin={setSession} />;
  }

  return (
    <div className={`app-shell theme-${theme}`}>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="ambient ambient-three" />
      <div className="grid-overlay" />

      <header className="topbar">
        <button
          className="brand"
          onClick={() => scrollToSection("home")}
          aria-label="DocMate home"
        >
          <span className="brand-icon">
            <FileText size={22} />
            <span className="brand-sparkle">
              <Sparkles size={11} />
            </span>
          </span>
          <span>
            doc<span className="brand-accent">mate</span>
          </span>
        </button>

        <button
          className="mobile-menu-button"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle navigation"
        >
          {mobileMenu ? <X size={21} /> : <Menu size={21} />}
        </button>

        <nav className={`nav-links ${mobileMenu ? "nav-open" : ""}`}>
          <button onClick={() => {setActivePage("history");setMobileMenu(false);loadHistory();
  }}
>
  <FileText size={16} />
  History
</button>
          <button
            className={activePage === "settings" ? "nav-active" : ""}
            onClick={() => { setActivePage("settings"); setMobileMenu(false); }}
          >
            <SettingsIcon size={16} /> Settings
          </button>
          <button onClick={() => { setActivePage("home"); scrollToSection("home"); }}>Home</button>
          <button onClick={() => scrollToSection("about")}>About</button>
          <button onClick={() => scrollToSection("features")}>
            Features
          </button>
          <button onClick={() => scrollToSection("upload")}>
            Workspace
          </button>
          <button
            className="nav-cta"
            onClick={() => scrollToSection("upload")}
          >
            Get started <ArrowUpRight size={15} />
          </button>
          <button onClick={handleSignOut} disabled={signingOut}>
            <LogOut size={15} />
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </nav>
      </header>

      <main>
        <section
          className="hero section-wrap"
          id="home"
          onPointerMove={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width - 0.5;
            const y = (event.clientY - bounds.top) / bounds.height - 0.5;
            event.currentTarget.style.setProperty("--pointer-x", x.toFixed(3));
            event.currentTarget.style.setProperty("--pointer-y", y.toFixed(3));
          }}
          onPointerLeave={(event) => {
            event.currentTarget.style.setProperty("--pointer-x", "0");
            event.currentTarget.style.setProperty("--pointer-y", "0");
          }}
        >
          <svg className="hero-circuit" viewBox="0 0 1432 860" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M0 262 H140 V444 H296" /><path d="M0 318 H280 V860" />
              <path d="M0 500 H86 V452 H1136" /><path d="M0 556 H114 V510 H1300 V564 H1432" />
              <path d="M0 618 H120" /><path d="M140 606 V556 H1280 V622 H1432" />
              <path d="M1432 262 H1290 V444 H1136" /><path d="M1432 318 H1152 V860" />
              <path d="M1340 452 V500 H1432" />
            </g>
            <g className="circuit-pulses" fill="none" stroke="#b98a55" strokeWidth="2" strokeLinecap="round">
              <path d="M0 500 H86 V452 H1136" strokeDasharray="60 1200" />
              <path d="M0 556 H114 V510 H1300 V564 H1432" strokeDasharray="60 1400" />
              <path d="M1432 262 H1290 V444 H1136" strokeDasharray="60 900" />
              <path d="M140 606 V556 H1280 V622 H1432" strokeDasharray="60 1200" />
            </g>
          </svg>
          <div className="hero-asterisk-node" aria-hidden="true">✳</div>
          <div className="hero-copy reveal">
            <div className="eyebrow">
              <span className="live-dot" />
              YOUR DOCUMENTS, REIMAGINED
              <Sparkles size={14} />
            </div>

            <h1>
              Less reading.
              <br />
              <span className="gradient-text">
                More understanding.
              </span>
            </h1>

            <p className="hero-description">
              Meet your intelligent PDF companion. Summarize complex
              documents, create quizzes, and discover insights without
              getting lost in pages.
            </p>

            <div className="hero-actions">
              <button
                className="button-primary"
                onClick={() => scrollToSection("upload")}
              >
                <UploadCloud size={18} />
                Explore your PDF
                <ArrowUpRight size={16} />
              </button>

              <button
                className="button-secondary"
                onClick={() => scrollToSection("features")}
              >
                Discover features
              </button>
            </div>

            <div className="trust-row">
              <div className="trust-icon">
                <ShieldCheck size={17} />
              </div>
              <span>Simple workflow</span>
              <span className="trust-separator">·</span>
              <span>PDFs up to 4 MB</span>
              <span className="trust-separator">·</span>
              <span>Made for learning</span>
            </div>
          </div>

          <div className="hero-visual reveal">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit orbit-three" />

            <div className="floating-chip chip-top">
              <Sparkles size={15} />
              <span>AI-powered insights</span>
            </div>

            <div className="document-preview">
              <div className="document-top">
                <div className="mini-pdf-icon">
                  <FileText size={21} />
                </div>

                <div>
                  <div className="document-title">Research.pdf</div>
                  <div className="document-subtitle">
                    Your smart workspace
                  </div>
                </div>

                <span className="document-status">
                  <span />
                  READY
                </span>
              </div>

              <div className="document-divider" />

              <div className="fake-heading">
                Your ideas, simplified.
              </div>
              <div className="fake-line line-long" />
              <div className="fake-line line-medium" />
              <div className="fake-line line-short" />

              <div className="insight-card">
                <div className="insight-icon">
                  <BrainCircuit size={19} />
                </div>

                <div className="insight-content">
                  <strong>Key insights</strong>
                  <span>Complex ideas made easier</span>
                  <div className="insight-progress">
                    <span />
                  </div>
                </div>

                <Sparkles className="insight-star" size={17} />
              </div>

              <div className="preview-footer">
                <span>
                  <CheckCircle2 size={14} /> Organized
                </span>
                <span>
                  <Zap size={14} /> Intelligent workflow
                </span>
              </div>
            </div>

            <div className="floating-chip chip-bottom">
              <span className="chip-check">
                <CheckCircle2 size={15} />
              </span>
              <span>Ready to understand</span>
            </div>

            <div className="visual-spark spark-one">✦</div>
            <div className="visual-spark spark-two">✧</div>
            <div className="visual-spark spark-three">✦</div>
          </div>
        </section>

        <section className="stats-row section-wrap reveal">
          <div className="stat-item">
            <span className="stat-icon violet-bg">
              <FileText size={19} />
            </span>
            <div>
              <strong>One workspace</strong>
              <span>Your PDF, all in one place</span>
            </div>
          </div>

          <div className="stat-item">
            <span className="stat-icon cyan-bg">
              <BrainCircuit size={19} />
            </span>
            <div>
              <strong>Smarter studying</strong>
              <span>Learn with more clarity</span>
            </div>
          </div>

          <div className="stat-item">
            <span className="stat-icon pink-bg">
              <Zap size={19} />
            </span>
            <div>
              <strong>Less busywork</strong>
              <span>Focus on what matters</span>
            </div>
          </div>
        </section>

        <section className="docmate-about" id="about">
          <div className="about-inner">
            <span className="about-pill"><span>✳</span> ABOUT DOCMATE</span>
            <h2>DocMate <span className="about-mark"><i>✳</i><i>✳</i><i>✳</i></span> turns every document into a clearer path to understanding.</h2>
            <p className="about-copy">Read less. Understand more. Turn your PDFs into useful summaries, interactive practice questions and answers that help you learn with confidence.</p>
            <div className="about-stats">
              <div><strong>01</strong><span>Upload your PDF</span></div>
              <div><strong>02</strong><span>Explore AI insights</span></div>
              <div><strong>03</strong><span>Learn at your pace</span></div>
            </div>
          </div>
          <div className="about-metal" aria-hidden="true"><span>DOCMATE / INTELLIGENT DOCUMENT WORKSPACE</span><b>MAKE EVERY PAGE COUNT.</b></div>
        </section>

        <section
          className="features-section section-wrap"
          id="features"
        >
          <div className="section-heading reveal">
            <div className="section-kicker">
              A BETTER WAY TO READ
            </div>
            <h2>
              Meet your new
              <span className="gradient-text">
                {" "}study superpower.
              </span>
            </h2>
            <p>
              Everything you need to turn documents into understanding.
            </p>
          </div>

          <div className="feature-grid">
            {tools.map((tool, index) => {
              const Icon = tool.icon;

              return (
                <button
                  className={`feature-card feature-${tool.color} reveal ${
                    activeTool === tool.id ? "feature-selected" : ""
                  }`}
                  key={tool.id}
                  onClick={() => {
                    setActiveTool(tool.id);
                    setError("");
                    scrollToSection("tools");
                  }}
                  style={{ "--delay": `${index * 120}ms` }}
                >
                  <span className="feature-icon">
                    <Icon size={23} />
                  </span>

                  <span className="feature-title">{tool.title}</span>

                  <span className="feature-description">
                    {tool.description}
                  </span>

                  <span className="feature-link">
                    Explore tool <ArrowUpRight size={16} />
                  </span>

                  <span className="feature-glow" />
                </button>
              );
            })}
          </div>
        </section>

        <section
          className="workspace-section section-wrap"
          id="upload"
        >
          <div className="workspace-heading reveal">
            <div>
              <div className="section-kicker">
                YOUR PERSONAL WORKSPACE
              </div>

              <h2>
                Let's make your PDF{" "}
                <span className="gradient-text">work for you.</span>
              </h2>

              <p>
                Upload a document up to 4 MB on this deployment. DocMate will extract
                its available text for analysis.
              </p>
            </div>

            <div className="workspace-badge">
              <ShieldCheck size={16} /> PDF workspace
            </div>
          </div>

          <div
            className={`upload-panel reveal ${
              dragging ? "is-dragging" : ""
            }`}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setDragging(false);
              }
            }}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              chooseFile(event.dataTransfer.files?.[0]);
            }}
          >
            <div className="upload-decoration upload-decoration-one" />
            <div className="upload-decoration upload-decoration-two" />

            <div className="upload-icon-wrap">
              <UploadCloud size={29} />
              <span className="upload-icon-pulse" />
            </div>

            <h3>Drop your PDF into the future.</h3>

            <p>
              Drag and drop your document here, or choose it from
              your device.
            </p>

            <input
              ref={fileInput}
              type="file"
              accept=".pdf,application/pdf"
              hidden
              onChange={(event) => {
                chooseFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />

            <button
              className="button-secondary choose-file-button"
              onClick={() => fileInput.current?.click()}
              disabled={uploading}
            >
              <FileText size={17} /> Choose PDF file
            </button>

            <div className="upload-format">
              <span>PDF FORMAT</span>
              <span className="format-dot" />
              <span>MAXIMUM 4 MB</span>
            </div>

            {file && (
              <div className="selected-file">
                <span className="selected-file-icon">
                  <FileCheck2 size={21} />
                </span>

                <span className="selected-file-details">
                  <strong>{file.name}</strong>
                  <small>{fileSizeMB} MB · PDF document</small>
                </span>

                <button
                  className="remove-file"
                  onClick={resetDocument}
                  disabled={uploading}
                  aria-label="Remove selected file"
                >
                  <X size={17} />
                </button>
              </div>
            )}

            {documentData && (
              <div className="upload-success">
                <CheckCircle2 size={18} />
                <span>
                  PDF processed · {documentData.pages ?? "?"} page(s)
                  {typeof documentData.characters === "number" &&
                    ` · ${documentData.characters.toLocaleString()} characters extracted`}
                </span>
              </div>
            )}

            <button
              className="button-primary upload-submit"
              onClick={uploadPDF}
              disabled={!file || uploading}
            >
              {uploading ? (
                <>
                  <LoaderCircle className="spin" size={18} />
                  Processing PDF...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Upload & prepare PDF
                  <ArrowUpRight size={16} />
                </>
              )}
            </button>

            {error && (
              <div className="error-message" role="alert">
                {error}
              </div>
            )}
          </div>
        </section>

        <section className="tools-section section-wrap" id="tools">
          <div className="section-heading reveal">
            <div className="section-kicker">
              CHOOSE YOUR NEXT MOVE
            </div>

            <h2>
              What would you like{" "}
              <span className="gradient-text">to discover?</span>
            </h2>

            <p>Choose a tool for your uploaded document.</p>
          </div>

          <div className="tool-selector reveal">
            {tools.map((tool) => {
              const Icon = tool.icon;

              return (
                <button
                  key={tool.id}
                  className={`tool-option ${
                    activeTool === tool.id ? "tool-active" : ""
                  }`}
                  onClick={() => {
                    setActiveTool(tool.id);
                    setError("");
                    setResult("");
                  }}
                >
                  <span className={`tool-option-icon ${tool.color}`}>
                    <Icon size={20} />
                  </span>

                  <span className="tool-option-text">
                    <strong>{tool.title}</strong>
                    <small>{tool.description}</small>
                  </span>

                  <span className="tool-radio">
                    {activeTool === tool.id && <span />}
                  </span>
                </button>
              );
            })}
          </div>

          {activeTool === "ask" && (
            <div className="question-box reveal visible">
              <label htmlFor="question">Your question</label>

              <div className="question-input-row">
                <input
                  id="question"
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !analyzing) {
                      runAI();
                    }
                  }}
                  placeholder="What are the main ideas in this document?"
                />

                <button
                  onClick={runAI}
                  disabled={analyzing}
                  aria-label="Send question"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          )}

          <div className="generate-row reveal">
            <div className="generate-hint">
              <Sparkles size={17} />
              <span>
                {documentData
                  ? `Ready to work with ${documentData.name}`
                  : "Upload a PDF first to get started"}
              </span>
            </div>

            <button
              className="button-primary generate-button"
              onClick={runAI}
              disabled={analyzing || !documentData}
            >
              {analyzing ? (
                <>
                  <LoaderCircle size={18} className="spin" />
                  Working...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Generate insights
                  <ArrowUpRight size={16} />
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="error-message tool-error" role="alert">
              {error}
            </div>
          )}
        </section>

        {result && (
          <section className="result-section section-wrap" id="result">
            <div className="result-card reveal visible">
              <div className="result-header">
                <div className="result-heading-icon">
                  <Sparkles size={21} />
                </div>

                <div>
                  <div className="section-kicker">YOUR AI INSIGHTS</div>
                  <h2>Your results</h2>
                </div>

                <button
                  className="reset-button"
                  onClick={() => setResult("")}
                >
                  <RotateCcw size={15} /> Clear
                </button>
              </div>

              <div className="result-content"><ResultRenderer content={result} /></div>
            </div>
          </section>
        )}
      </main>

      {activePage === "history" && (
        <section className="history-section section-wrap" id="history">
          <div className="section-heading">
            <div className="section-kicker">YOUR WORKSPACE</div>
            <h2>Document history</h2>
            <p>Previously uploaded PDFs saved to your account.</p>
          </div>

          <div className="history-controls">
            <input
              type="search"
              value={historySearch}
              onChange={(event) => setHistorySearch(event.target.value)}
              placeholder="Search your documents..."
              aria-label="Search document history"
            />
            <button
              className="button-secondary"
              onClick={loadHistory}
              disabled={historyLoading}
            >
              {historyLoading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {historyLoading && <p className="history-message">Loading your documents...</p>}
          {historyError && <div className="error-message" role="alert">{historyError}</div>}

          {!historyLoading && !historyError && history.length === 0 && (
            <div className="history-empty">
              <FileText size={28} />
              <strong>No saved documents yet</strong>
              <p>Upload a PDF and it will appear here.</p>
              <button
                className="button-primary"
                onClick={() => { setActivePage("home"); scrollToSection("upload"); }}
              >
                Upload a PDF
              </button>
            </div>
          )}

          {history.length > 0 && (
            <div className="history-grid">
              {history
                .filter((item) => (item.name || "").toLowerCase().includes(historySearch.trim().toLowerCase()))
                .map((item) => (
                  <article className="history-card" key={item.id}>
                    <span className="history-file-icon"><FileText size={21} /></span>
                    <div className="history-card-body">
                      <strong title={item.name}>{item.name}</strong>
                      <p>{item.pages ?? "—"} pages · {Number(item.characters || 0).toLocaleString()} characters</p>
                      <small>{item.created_at ? new Date(item.created_at).toLocaleDateString() : "Saved document"}</small>
                    </div>
                  </article>
                ))}
            </div>
          )}
        </section>
      )}

      {activePage === "settings" && (
        <section className="settings-section section-wrap" id="settings">
          <div className="section-heading settings-heading">
            <div className="section-kicker">MAKE DOCMATE YOURS</div>
            <h2>Settings <span className="gradient-text"> & preferences.</span></h2>
            <p>Personalize how DocMate looks and feels. Your choices are saved on this device.</p>
          </div>

          <div className="settings-account-card">
            <span className="settings-account-icon"><UserRound size={21} /></span>
            <div>
              <strong>Signed in account</strong>
              <p>{session?.user?.email || "Your DocMate account"}</p>
            </div>
            <span className="settings-account-status"><CheckCircle2 size={15} /> Active</span>
          </div>

          <div className="settings-block">
            <div className="settings-block-heading">
              <span className="settings-block-icon"><Palette size={19} /></span>
              <div><h3>Appearance</h3><p>Choose a colour palette for your workspace.</p></div>
            </div>
            <div
              className={`omni-selector ${omniOpen ? "is-open" : "is-closed"}`}
              role="group"
              aria-label="Omnitrix colour selector"
              onWheel={(event) => {
                if (!omniOpen) return;
                event.preventDefault();
                const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
                if (Math.abs(delta) < 2) return;
                const direction = delta > 0 ? 1 : -1;
                const tickNow = Date.now();
                if (tickNow - lastOmniScrollSound.current > 95) {
                  playOmniSound("select");
                  lastOmniScrollSound.current = tickNow;
                }
                setTheme((current) => {
                  const currentIndex = themeOptions.findIndex((option) => option.id === current);
                  return themeOptions[(currentIndex + direction + themeOptions.length) % themeOptions.length].id;
                });
              }}
            >
              <div className="omni-instruction"><span className="omni-scroll-mark">↕</span> {omniOpen ? "SCROLL TO CYCLE COLOURS" : "TAP THE CORE TO POWER UP"}</div>
              <div className="omni-watch">
                <div className="omni-outer-ring" />
                <div className="omni-inner-ring" />
                <div className="omni-orbit" style={{ transform: omniOpen ? `rotate(${-Math.max(0, themeOptions.findIndex((option) => option.id === theme)) * 36}deg)` : "scale(.35) rotate(-45deg)" }}>
                  {themeOptions.map((option, index) => {
                    const angle = index * (360 / themeOptions.length);
                    return (
                      <button
                        type="button"
                        key={option.id}
                        className={`omni-theme-dot ${theme === option.id ? "is-active" : ""}`}
                        style={{ transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-112px) rotate(-${angle}deg) rotate(${Math.max(0, themeOptions.findIndex((item) => item.id === theme)) * 36}deg)` }}
                        onClick={() => { playOmniSound("transform"); setTheme(option.id); setOmniOpen(false); }}
                        aria-label={`Select ${option.alien} palette: ${option.name}`}
                        aria-pressed={theme === option.id}
                        title={`${option.alien} · ${option.name}`}
                        tabIndex={omniOpen ? 0 : -1}
                      >
                        <span className="omni-dot-figure" style={{ color: option.colors[1], background: `linear-gradient(145deg, ${option.colors[0]}, ${option.colors[2]})` }}>
                          <AlienFigure alien={option.alien} />
                        </span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  className="omni-center"
                  onClick={() => { if (!omniOpen) playOmniSound("activate"); setOmniOpen((open) => !open); }}
                  aria-expanded={omniOpen}
                  aria-label={omniOpen ? "Close colour selector" : "Open colour selector"}
                >
                  <span className="omni-center-label">{omniOpen ? "CORE ONLINE" : "TAP TO ACTIVATE"}</span>
                  {(() => {
                    const activeTheme = themeOptions.find((option) => option.id === theme) || themeOptions[0];
                    return (
                      <>
                        <span className="omni-hologram" key={activeTheme.alien} style={{ "--holo-colour": activeTheme.colors[1], "--holo-glow": activeTheme.colors[0] }}>
                          <span className="omni-holo-scan" />
                          <AlienFigure alien={activeTheme.alien} />
                        </span>
                        <strong className="omni-alien-name">{activeTheme.alien}</strong>
                        <div className="omni-current-swatch">
                          {activeTheme.colors.map((color) => <i key={color} style={{ backgroundColor: color }} />)}
                        </div>
                        <small className="omni-palette-name">{activeTheme.name}</small>
                      </>
                    );
                  })()}
                  <small>{omniOpen ? "Scroll to rotate · Tap an alien to lock in" : "Your current alien colour mode"}</small>
                  <span className="omni-powered"><Sparkles size={11} /> {omniOpen ? "SELECT YOUR COLOUR" : "DOCMATE COLOUR CORE"}</span>
                </button>
              </div>
              <div className="omni-theme-caption">{omniOpen ? "The dial is live — each colour is powered by a different Ben 10 alien." : "One tap unlocks ten colour dimensions."}</div>
            </div>
          </div>

          <div className="settings-block settings-preferences">
            <div className="settings-block-heading">
              <span className="settings-block-icon"><Moon size={19} /></span>
              <div><h3>Preferences</h3><p>Adjust motion and reset your appearance choices.</p></div>
            </div>
            <div className="settings-preference-row">
              <div><strong>Reduce animations</strong><p>Use simpler transitions and disable decorative motion.</p></div>
              <button type="button" className={`settings-switch ${reduceMotion ? "is-on" : ""}`} onClick={() => setReduceMotion((value) => !value)} aria-pressed={reduceMotion} aria-label="Toggle reduced motion"><span /></button>
            </div>
            <div className="settings-preference-row settings-reset-row">
              <div><strong>Reset appearance</strong><p>Restore the original Warm Editorial palette and motion settings.</p></div>
              <button type="button" className="button-secondary settings-reset-button" onClick={() => { setTheme("warm"); setReduceMotion(false); }}>Reset settings <RotateCcw size={15} /></button>
            </div>
          </div>
        </section>
      )}

      <footer className="footer">
        <button
          className="brand footer-brand"
          onClick={() => scrollToSection("home")}
        >
          <span className="brand-icon">
            <FileText size={19} />
          </span>
          <span>
            doc<span className="brand-accent">mate</span>
          </span>
        </button>

        <p>Make every page count.</p>

        <span className="footer-status">
          <span /> Built for curious minds
        </span>
      </footer>
    </div>
  );
}
