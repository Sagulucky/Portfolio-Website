/// <reference types="vite/client" />
import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  ExternalLink,
  Github,
  Award,
  Shield,
  Zap,
  Cpu,
  Mail,
  Linkedin,
  MapPin,
  ChevronDown,
  Menu,
  X,
  Radio,
  Star,
  Trophy,
  BookOpen,
  CircuitBoard,
  Database,
  Building2,
  Satellite,
} from "lucide-react";
import { Toaster, toast } from "sonner";
// @ts-ignore
import confetti from "canvas-confetti";

// ─── DATA ────────────────────────────────────────────────────────────────────

const NAV_LINKS = [
  { id: "home", label: "HOME" },
  { id: "projects", label: "PROJECTS" },
  { id: "certificates", label: "CERTS" },
  { id: "achievements", label: "AWARDS" },
  { id: "contact", label: "CONTACT" },
];

const PROJECTS = [
  {
    id: 1,
    title: "SIEP E-Bike Challenge 2026",
    description:
      "Designed and 3D printed a complete E-bike dashboard using Fusion 360, assisted in battery procurement and the bike's high-voltage system (HVS), contributed to establishing 4G LTE-based connectivity between the E-bike and mobile devices using a cellular development board, and conducted training sessions for faculty members on the operation, workflow, and applications of 3D printing technology.",
    tech: ["Autocad", "fusion 360", "Kicad", "Raspberry-Pi",],
    category: "Major Projects",
    icon: Zap,
    color: "#00d4ff",
  },
  {
    id: 2,
    title: "Line Follower Robot",
    description:
      "Designed and developed an autonomous line-following robot using an Arduino Nano microcontroller by integrating IR sensors and motor driver modules for accurate path detection and movement, while testing and optimizing the system to ensure reliable line tracking and smooth, obstacle-free navigation.",
    tech: ["Arduino", "Arduino IDE"],
    category: "Mini Project",
    icon: CircuitBoard,
    color: "#f59e0b",
  },
]

const CERTIFICATES = [
  {
    id: 1,
    title: "Embedded Systems Design",
    issuer: "NPTEL",
    date: "May 2026",
    credential: "NPTEL26CS54S1450206442",
    color: "#00d4ff",
    logo: "ES",
  },
  {
    id: 2,
    title: "GDGoC all 19+1 courses",
    issuer: "Google Skill Boost",
    date: "Dec 2024 - Jan 2025",
    color: "#eecd0fff",
    logo: "GDGoC",
  },
  {
    id: 3,
    title: "Data Structures and Algorithms",
    issuer: "NPTEL",
    date: "November 2025",
    credential: "NPTEL25CS81S352603645",
    color: "#f59e0b",
    logo: "DSA",
  },
  {
    id: 4,
    title: "Introduction to Graphic Designing",
    issuer: "NPTEL",
    date: "April 2025",
    credential: "NOC25DE12S542200218",
    color: "#ef4444",
    logo: "GD",
  },
  {
    id: 5,
    title: "Information Technology",
    issuer: "MSDE Skill India",
    date: "July 2022",
    credential: "18121720",
    color: "#a855f7",
    logo: "IT",
  },
];

const ACHIEVEMENTS = [
  {
    id: 1,
    title: "1st Place — GDGoC Skill Boost Study Jam",
    description:
      "Won first place among 400+ student registrations for completing all 19 labs + 1 Gen3 Arcade level Game",
    date: "Dec 2024",
    type: "Competition",
    color: "#f59e0b",
    icon: Trophy,
  },
  {
    id: 2,
    title: "Cumulative Grade Point Average ",
    description:
      "Maintained a GPA of 8.8/10 across three semesters",
    date: "2024–2026",
    type: "Academic",
    color: "#00d4ff",
    icon: Star,
  },
  {
    id: 3,
    title: "Professional Experience",
    description: (
      <ul className="list-disc pl-5 space-y-1.5 mt-1 text-[#8aa0c0]">
        <li>
          <span className="text-white font-semibold">Software Engineer Intern (1 Month):</span> Developed a prototype web app using HTML, JS, and CSS; gained insight into startup ecosystems and market trends.
        </li>
        <li>
          <span className="text-white font-semibold">Technical Student Intern (2024–Present):</span> Analyzed RF measurement data using a Network Analyzer; assisted in assembly and evaluation of antenna components.
        </li>
      </ul>
    ),
    date: "2024–present",
    type: "Internship",
    color: "#00d4ff",
    icon: Building2,
  },
  {
    id: 4,
    title: "National Science Week 2025 - 1st Place in Science Quiz Comp",
    description:
      "1st Place in Science Quiz, 2nd Place in Debate Competition during the National Science Week Event on Campus 2025",
    date: "2024",
    type: "CCA Activities",
    color: "#22c55e",
    icon: Award,
  }
];

const SKILLS = [
  { name: "Autocad Fusion 360", level: 100 },
  { name: "Embedded C / C++", level: 92 },
  { name: "MATLAB / Simulink", level: 88 },
  { name: "VHDL / Verilog", level: 85 },
  { name: "Control Systems", level: 82 },
  { name: "Python / NumPy", level: 80 },
  { name: "PCB Design (KiCad)", level: 50 },
];

// ─── CANVAS ──────────────────────────────────────────────────────────────────

interface CNode { x: number; y: number; vx: number; vy: number; r: number }
interface CPulse { fromIdx: number; toIdx: number; t: number; speed: number }

function useCircuitCanvas(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let w = 0, h = 0;
    const resize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    const nodes: CNode[] = Array.from({ length: 45 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.5 + 0.8,
    }));

    const pulses: CPulse[] = [];
    let tick = 0;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      }

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[j].x - nodes[i].x;
          const dy = nodes[j].y - nodes[i].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 220) {
            const alpha = (1 - dist / 220) * 0.2;
            const mx = nodes[i].x + dx * 0.5;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(0, 212, 255, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(mx, nodes[i].y);
            ctx.lineTo(mx, nodes[j].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      tick++;
      if (tick % 80 === 0) {
        const i = Math.floor(Math.random() * nodes.length);
        const j = Math.floor(Math.random() * nodes.length);
        if (i !== j) pulses.push({ fromIdx: i, toIdx: j, t: 0, speed: 0.006 + Math.random() * 0.008 });
      }

      for (let p = pulses.length - 1; p >= 0; p--) {
        const pulse = pulses[p];
        pulse.t += pulse.speed;
        if (pulse.t >= 1) { pulses.splice(p, 1); continue; }
        const from = nodes[pulse.fromIdx], to = nodes[pulse.toIdx];
        const mx = from.x + (to.x - from.x) * 0.5;
        let px: number, py: number;
        if (pulse.t < 0.5) {
          const s = pulse.t / 0.5;
          px = from.x + (mx - from.x) * s; py = from.y;
        } else {
          const s = (pulse.t - 0.5) / 0.5;
          px = mx + (to.x - mx) * s; py = from.y + (to.y - from.y) * s;
        }
        const g = ctx.createRadialGradient(px, py, 0, px, py, 10);
        g.addColorStop(0, "rgba(0, 212, 255, 0.85)");
        g.addColorStop(1, "rgba(0, 212, 255, 0)");
        ctx.beginPath(); ctx.fillStyle = g; ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.fill();
      }

      for (const n of nodes) {
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 212, 255, 0.45)"; ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);
}

// ─── 3D HERO ELEMENT ─────────────────────────────────────────────────────────

function Hero3D() {
  const [angle, setAngle] = useState(0);

  useEffect(() => {
    let frame: number;
    let a = 0;
    const tick = () => { a += 0.4; setAngle(a); frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const rad = (deg: number) => (deg * Math.PI) / 180;

  return (
    <div className="relative w-96 h-96 flex items-center justify-center select-none">
      {/* ambient glow */}
      <div className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(ellipse, rgba(0,212,255,0.08) 0%, transparent 70%)" }} />

      {/* outer orbit ring */}
      <div
        className="absolute w-80 h-80"
        style={{ transform: `rotateX(72deg) rotateZ(${angle}deg)`, transformStyle: "preserve-3d" }}
      >
        <div className="w-full h-full rounded-full" style={{ border: "1px solid rgba(0,212,255,0.35)", boxShadow: "0 0 24px rgba(0,212,255,0.15)" }} />
        {/* dot on outer ring */}
        <div
          className="absolute w-2.5 h-2.5 rounded-full bg-primary"
          style={{ top: -5, left: "50%", marginLeft: -5, boxShadow: "0 0 10px #00d4ff, 0 0 20px #00d4ff" }}
        />
      </div>

      {/* middle orbit ring — amber */}
      <div
        className="absolute w-60 h-60"
        style={{ transform: `rotateX(72deg) rotateZ(${-angle * 0.65}deg)`, transformStyle: "preserve-3d" }}
      >
        <div className="w-full h-full rounded-full" style={{ border: "1px solid rgba(245,158,11,0.35)", boxShadow: "0 0 16px rgba(245,158,11,0.1)" }} />
        <div
          className="absolute w-2 h-2 rounded-full"
          style={{ top: -4, left: "50%", marginLeft: -4, background: "#f59e0b", boxShadow: "0 0 8px #f59e0b, 0 0 16px #f59e0b" }}
        />
      </div>

      {/* inner orbit ring — purple */}
      <div
        className="absolute w-44 h-44"
        style={{ transform: `rotateX(60deg) rotateZ(${angle * 0.4 + 45}deg)`, transformStyle: "preserve-3d" }}
      >
        <div className="w-full h-full rounded-full" style={{ border: "1px solid rgba(168,85,247,0.3)" }} />
        <div
          className="absolute w-1.5 h-1.5 rounded-full"
          style={{ top: -3, left: "50%", marginLeft: -3, background: "#a855f7", boxShadow: "0 0 6px #a855f7" }}
        />
      </div>

      {/* equatorial ring flat */}
      <div
        className="absolute w-72 h-72"
        style={{ transform: `rotateX(84deg) rotateZ(${angle * 0.2}deg)` }}
      >
        <div className="w-full h-full rounded-full" style={{ border: "1px dashed rgba(0,212,255,0.12)" }} />
      </div>

      {/* 6 orbiting particles on the outer ring */}
      {[0, 60, 120, 180, 240, 300].map((offset, i) => {
        const a2 = rad(angle + offset);
        const rx = 140, ry = 42;
        const x = Math.cos(a2) * rx;
        const y = Math.sin(a2) * ry;
        const scale = 0.5 + (y / ry + 1) * 0.25;
        const opacity = 0.4 + (y / ry + 1) * 0.3;
        return (
          <div
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full bg-primary"
            style={{
              transform: `translate(${x}px, ${y}px) scale(${scale})`,
              opacity,
              boxShadow: "0 0 6px rgba(0,212,255,0.7)",
            }}
          />
        );
      })}

      {/* central chip */}
      <div
        className="relative flex items-center justify-center w-28 h-28"
        style={{
          background: "linear-gradient(135deg, #0a1628 0%, #0f2044 100%)",
          border: "1px solid rgba(0,212,255,0.45)",
          boxShadow: "0 0 40px rgba(0,212,255,0.15), inset 0 0 20px rgba(0,212,255,0.06)",
          clipPath: "polygon(8px 0%, calc(100% - 8px) 0%, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0% calc(100% - 8px), 0% 8px)",
        }}
      >
        {/* pins left */}
        {[-28, -10, 10, 28].map((off, i) => (
          <div key={`pl${i}`} className="absolute h-1.5 w-3.5" style={{ left: -14, top: "50%", marginTop: off - 3, background: "rgba(0,212,255,0.55)" }} />
        ))}
        {/* pins right */}
        {[-28, -10, 10, 28].map((off, i) => (
          <div key={`pr${i}`} className="absolute h-1.5 w-3.5" style={{ right: -14, top: "50%", marginTop: off - 3, background: "rgba(0,212,255,0.55)" }} />
        ))}
        {/* pins top */}
        {[-20, 0, 20].map((off, i) => (
          <div key={`pt${i}`} className="absolute w-1.5 h-3" style={{ top: -12, left: "50%", marginLeft: off - 3, background: "rgba(0,212,255,0.35)" }} />
        ))}
        <Cpu className="w-12 h-12 text-primary" style={{ filter: "drop-shadow(0 0 8px rgba(0,212,255,0.6))" }} />
      </div>

      {/* floating readout labels */}
      <div className="absolute top-6 right-10 font-mono text-xs" style={{ color: "rgba(0,212,255,0.6)", fontFamily: "JetBrains Mono, monospace" }}>
        f = 50 Hz
      </div>
      <div className="absolute bottom-10 left-4 font-mono text-xs" style={{ color: "rgba(245,158,11,0.65)", fontFamily: "JetBrains Mono, monospace" }}>
        Vpp = 3.3 V
      </div>
      <div className="absolute top-20 left-0 font-mono text-xs" style={{ color: "rgba(0,212,255,0.4)", fontFamily: "JetBrains Mono, monospace" }}>
        CLK: 120 MHz
      </div>
      <div className="absolute bottom-20 right-2 font-mono text-xs" style={{ color: "rgba(168,85,247,0.55)", fontFamily: "JetBrains Mono, monospace" }}>
        I²C: OK
      </div>
    </div>
  );
}

// ─── TYPED TEXT ──────────────────────────────────────────────────────────────

function TypedText({ texts }: { texts: string[] }) {
  const [idx, setIdx] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const target = texts[idx];
    let t: ReturnType<typeof setTimeout>;
    if (!deleting && displayed.length < target.length) {
      t = setTimeout(() => setDisplayed(target.slice(0, displayed.length + 1)), 75);
    } else if (!deleting && displayed.length === target.length) {
      t = setTimeout(() => setDeleting(true), 2200);
    } else if (deleting && displayed.length > 0) {
      t = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 38);
    } else {
      setDeleting(false);
      setIdx((idx + 1) % texts.length);
    }
    return () => clearTimeout(t);
  }, [displayed, deleting, idx, texts]);

  return (
    <span>
      {displayed}
      <span className="animate-pulse" style={{ color: "#00d4ff" }}>|</span>
    </span>
  );
}

// ─── SECTION HEADER ──────────────────────────────────────────────────────────

function SectionHeader({ label, title }: { label: string; title: string }) {
  return (
    <div className="mb-16">
      <p className="font-mono text-xs tracking-[0.3em] mb-3 uppercase" style={{ color: "#00d4ff", fontFamily: "JetBrains Mono, monospace" }}>
        {label}
      </p>
      <h2 className="text-5xl md:text-6xl font-bold text-foreground leading-none" style={{ fontFamily: "Rajdhani, sans-serif" }}>
        {title}
      </h2>
      <div className="mt-5 flex items-center gap-2">
        <div className="w-14 h-px bg-primary" style={{ boxShadow: "0 0 6px rgba(0,212,255,0.6)" }} />
        <div className="w-4 h-px" style={{ background: "rgba(0,212,255,0.4)" }} />
        <div className="w-2 h-px" style={{ background: "rgba(0,212,255,0.2)" }} />
      </div>
    </div>
  );
}

// ─── APP ─────────────────────────────────────────────────────────────────────

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Contact Form State
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error("Please fill in all fields.");
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus("idle");

    const accessKey = (import.meta.env && import.meta.env.VITE_WEB3FORMS_KEY) || "";

    try {
      if (accessKey) {
        // Real submission with Web3Forms
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: accessKey,
            name: formData.name,
            email: formData.email,
            message: formData.message,
            subject: `Portfolio Contact from ${formData.name}`,
            from_name: "Portfolio Contact Form",
          }),
        });

        const data = await response.json();
        if (data.success) {
          setSubmitStatus("success");
          toast.success("Message sent successfully!");
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
          setFormData({ name: "", email: "", message: "" });
        } else {
          setSubmitStatus("error");
          toast.error(data.message || "Failed to send message. Please try again.");
        }
      } else {
        // Simulated submission (for local testing/fallback)
        await new Promise((resolve) => setTimeout(resolve, 1500));
        setSubmitStatus("success");
        toast.success("Message sent successfully!");
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
        setFormData({ name: "", email: "", message: "" });
      }
    } catch (err) {
      console.error("Submission error:", err);
      setSubmitStatus("error");
      toast.error("An error occurred. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useCircuitCanvas(canvasRef);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden" style={{ fontFamily: "Inter, sans-serif" }}>
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" style={{ opacity: 0.55 }} />
      <Toaster position="bottom-right" theme="dark" closeButton richColors />

      {/* ── NAV ── */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
        style={{
          background: scrolled ? "rgba(3,9,18,0.92)" : "transparent",
          backdropFilter: scrolled ? "blur(12px)" : "none",
          borderBottom: scrolled ? "1px solid rgba(0,212,255,0.1)" : "none",
        }}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => scrollTo("home")}
            className="text-lg font-black tracking-widest"
            style={{ fontFamily: "Orbitron, monospace", color: "#00d4ff" }}
          >
            PORTFOLIO<span className="text-foreground"> </span>WEBSITE
          </button>
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((l) => (
              <button
                key={l.id}
                onClick={() => scrollTo(l.id)}
                className="font-mono text-xs tracking-widest text-muted-foreground hover:text-primary transition-colors duration-200"
                style={{ fontFamily: "JetBrains Mono, monospace" }}
              >
                {l.label}
              </button>
            ))}
          </div>
          <button className="md:hidden text-foreground" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
        {menuOpen && (
          <div className="md:hidden px-6 pb-6 flex flex-col gap-5" style={{ background: "rgba(3,9,18,0.97)" }}>
            {NAV_LINKS.map((l) => (
              <button
                key={l.id}
                onClick={() => scrollTo(l.id)}
                className="font-mono text-xs tracking-widest text-muted-foreground hover:text-primary transition-colors text-left"
              >
                {l.label}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* ── HERO ── */}
      <section id="home" className="relative min-h-screen flex items-center z-10" style={{ perspective: "1000px" }}>
        <div className="max-w-7xl mx-auto px-6 w-full grid md:grid-cols-2 gap-8 items-center pt-24 pb-16">
          {/* text */}
          <div>
            <p
              className="font-mono text-xs tracking-[0.3em] mb-7 uppercase"
              style={{ color: "#00d4ff", fontFamily: "JetBrains Mono, monospace" }}
            >
              &gt;&gt; initializing portfolio....
            </p>
            <h1
              className="font-black leading-none mb-4"
              style={{ fontFamily: "Rajdhani, sans-serif", fontSize: "clamp(3.5rem, 8vw, 6rem)", color: "#e2eaf8" }}
            >
              LAKSHMI<br />
              <span style={{ color: "#00d4ff", textShadow: "0 0 30px rgba(0,212,255,0.4)" }}>SAGAR</span>
            </h1>
            <div
              className="text-xl md:text-2xl mb-8 min-h-[2em]"
              style={{ color: "#8aa0c0", fontFamily: "JetBrains Mono, monospace" }}
            >
              <TypedText texts={["Electronics Engineer", "AI Enthusiast", "BTECH Student", "GDGoC Event Rank 1"]} />
            </div>
            <p className="leading-relaxed mb-10 max-w-lg" style={{ color: "#8aa0c0" }}>
              Third-year ECE student with a strong foundation in engineering principles and a keen interest in emerging technologies. Passionate about solving real-world problems through innovation and continuous learning.
            </p>

            <div className="flex flex-wrap gap-4 mb-12">
              <button
                onClick={() => scrollTo("projects")}
                className="px-7 py-3 font-mono text-sm tracking-widest transition-all duration-200 hover:brightness-110 active:scale-95"
                style={{
                  background: "#00d4ff",
                  color: "#030912",
                  fontFamily: "JetBrains Mono, monospace",
                  clipPath: "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))",
                }}
              >
                VIEW PROJECTS
              </button>
              <button
                onClick={() => scrollTo("contact")}
                className="px-7 py-3 font-mono text-sm tracking-widest transition-all duration-200 hover:bg-primary/10"
                style={{
                  color: "#00d4ff",
                  border: "1px solid rgba(0,212,255,0.4)",
                  fontFamily: "JetBrains Mono, monospace",
                  clipPath: "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))",
                }}
              >
                CONTACT ME
              </button>
            </div>

            <div className="flex gap-10">
              {[
                { value: "8.8", label: "GPA" },
                { value: "4", label: "CERTS" },
                { value: "2", label: "Projects" },
              ].map((s) => (
                <div key={s.label}>
                  <p className="text-3xl font-black" style={{ fontFamily: "Orbitron, monospace", color: "#00d4ff" }}>
                    {s.value}
                  </p>
                  <p className="font-mono text-xs tracking-widest mt-1" style={{ color: "#8aa0c0", fontFamily: "JetBrains Mono, monospace" }}>
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 3D element */}
          <div className="flex items-center justify-center" style={{ perspective: "800px" }}>
            <Hero3D />
          </div>
        </div>

        <button
          onClick={() => scrollTo("projects")}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground hover:text-primary transition-colors animate-bounce"
        >
          <span className="font-mono text-xs tracking-widest" style={{ fontFamily: "JetBrains Mono, monospace" }}>SCROLL</span>
          <ChevronDown className="w-4 h-4" />
        </button>
      </section>

      {/* ── PROJECTS ── */}
      <section id="projects" className="relative z-10 py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <SectionHeader label="// 01 — WORK" title="PROJECTS" />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {PROJECTS.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5, ease: "easeOut" }}
              >
                <div
                  className="group relative h-full p-6 transition-transform duration-300 hover:-translate-y-1"
                  style={{
                    background: "rgba(10,22,40,0.75)",
                    border: "1px solid rgba(0,212,255,0.09)",
                    backdropFilter: "blur(10px)",
                    clipPath: "polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 18px 100%, 0 calc(100% - 18px))",
                  }}
                >
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                    style={{ background: `linear-gradient(135deg, ${p.color}09 0%, transparent 60%)` }}
                  />
                  <div className="flex items-start justify-between mb-5">
                    <div
                      className="w-10 h-10 flex items-center justify-center"
                      style={{ background: `${p.color}14`, border: `1px solid ${p.color}28` }}
                    >
                      <p.icon className="w-5 h-5" style={{ color: p.color }} />
                    </div>
                    <span
                      className="font-mono text-xs tracking-wider px-2 py-1"
                      style={{ color: p.color, background: `${p.color}10`, border: `1px solid ${p.color}1a`, fontFamily: "JetBrains Mono, monospace" }}
                    >
                      {p.category}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-3 leading-snug" style={{ fontFamily: "Rajdhani, sans-serif" }}>
                    {p.title}
                  </h3>
                  <p className="text-sm leading-relaxed mb-5" style={{ color: "#8aa0c0" }}>
                    {p.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-5">
                    {p.tech.map((t) => (
                      <span
                        key={t}
                        className="font-mono text-xs px-2 py-0.5"
                        style={{ color: "#8aa0c0", background: "rgba(0,212,255,0.04)", border: "1px solid rgba(0,212,255,0.1)", fontFamily: "JetBrains Mono, monospace" }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-5">
                    <a href="#" className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-primary transition-colors" style={{ fontFamily: "JetBrains Mono, monospace" }}>
                      <Github className="w-3.5 h-3.5" /> CODE
                    </a>
                    <a href="#" className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-primary transition-colors" style={{ fontFamily: "JetBrains Mono, monospace" }}>
                      <ExternalLink className="w-3.5 h-3.5" /> DEMO
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CERTIFICATES ── */}
      <section id="certificates" className="relative z-10 py-32 px-6">
        <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(to bottom, transparent, rgba(0,212,255,0.018), transparent)" }} />
        <div className="max-w-7xl mx-auto">
          <SectionHeader label="// 02 — CREDENTIALS" title="CERTIFICATES" />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CERTIFICATES.map((cert, i) => (
              <motion.div
                key={cert.id}
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07, duration: 0.45 }}
                className="flex gap-4 p-5 group hover:-translate-y-0.5 transition-transform duration-200"
                style={{
                  background: "rgba(10,22,40,0.7)",
                  border: "1px solid rgba(0,212,255,0.08)",
                  backdropFilter: "blur(8px)",
                }}
              >
                <div
                  className="w-12 h-12 flex-shrink-0 flex items-center justify-center font-bold text-sm"
                  style={{
                    background: `${cert.color}12`,
                    border: `1px solid ${cert.color}38`,
                    color: cert.color,
                    fontFamily: "Orbitron, monospace",
                  }}
                >
                  {cert.logo}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground text-sm leading-snug mb-1" style={{ fontFamily: "Rajdhani, sans-serif" }}>
                    {cert.title}
                  </h3>
                  <p className="text-xs mb-2" style={{ color: "#8aa0c0" }}>{cert.issuer}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs" style={{ color: cert.color, fontFamily: "JetBrains Mono, monospace" }}>{cert.date}</span>
                    <Shield className="w-3.5 h-3.5 group-hover:text-primary transition-colors" style={{ color: "rgba(138,160,192,0.35)" }} />
                  </div>
                  <p className="font-mono text-xs mt-1 truncate" style={{ color: "rgba(138,160,192,0.35)", fontFamily: "JetBrains Mono, monospace" }}>
                    {cert.credential}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ACHIEVEMENTS ── */}
      <section id="achievements" className="relative z-10 py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <SectionHeader label="// 03 — RECOGNITION" title="ACHIEVEMENTS" />
          <div className="grid lg:grid-cols-2 gap-5 mb-20">
            {ACHIEVEMENTS.map((a, i) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.09, duration: 0.5 }}
                className="flex gap-5 p-6"
                style={{
                  background: "rgba(10,22,40,0.7)",
                  border: "1px solid rgba(0,212,255,0.06)",
                  borderLeft: `3px solid ${a.color}`,
                  backdropFilter: "blur(8px)",
                }}
              >
                <div
                  className="w-12 h-12 flex-shrink-0 flex items-center justify-center"
                  style={{ background: `${a.color}0e`, border: `1px solid ${a.color}28` }}
                >
                  <a.icon className="w-5 h-5" style={{ color: a.color }} />
                </div>
                <div>
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h3 className="font-bold text-foreground text-base leading-snug" style={{ fontFamily: "Rajdhani, sans-serif" }}>
                      {a.title}
                    </h3>
                    <span
                      className="flex-shrink-0 font-mono text-xs px-2 py-0.5"
                      style={{ color: a.color, background: `${a.color}0e`, border: `1px solid ${a.color}20`, fontFamily: "JetBrains Mono, monospace" }}
                    >
                      {a.type.toUpperCase()}
                    </span>
                  </div>
                  <div className="text-sm leading-relaxed mb-3" style={{ color: "#8aa0c0" }}>{a.description}</div>
                  <p className="font-mono text-xs" style={{ color: "rgba(138,160,192,0.45)", fontFamily: "JetBrains Mono, monospace" }}>{a.date}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Skills */}
          <p className="font-mono text-xs tracking-[0.3em] mb-8 uppercase" style={{ color: "#00d4ff", fontFamily: "JetBrains Mono, monospace" }}>
            // technical proficiency
          </p>
          <div className="grid md:grid-cols-2 gap-x-16 gap-y-6">
            {SKILLS.map((skill, i) => (
              <motion.div
                key={skill.name}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="flex justify-between mb-2">
                  <span className="font-mono text-xs tracking-wide text-foreground" style={{ fontFamily: "JetBrains Mono, monospace" }}>{skill.name}</span>
                  <span className="font-mono text-xs text-primary" style={{ fontFamily: "JetBrains Mono, monospace" }}>{skill.level}%</span>
                </div>
                <div className="h-px relative" style={{ background: "rgba(0,212,255,0.1)" }}>
                  <motion.div
                    className="absolute left-0 top-0 h-full"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${skill.level}%` }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 + 0.15, duration: 0.9, ease: "easeOut" }}
                    style={{ background: "#00d4ff", boxShadow: "0 0 8px rgba(0,212,255,0.7)" }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section id="contact" className="relative z-10 py-32 px-6">
        <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(to top, rgba(0,212,255,0.025), transparent)" }} />
        <div className="max-w-7xl mx-auto">
          <SectionHeader label="// 04 — CONNECT" title="CONTACT" />
          <div className="grid md:grid-cols-2 gap-14 items-start">
            <div>
              <p className="text-lg leading-relaxed mb-10" style={{ color: "#8aa0c0" }}>
                Open to internships, research collaborations, and interesting engineering
                challenges. Let's build something together.
              </p>
              <div className="space-y-6">
                {[
                  { icon: Mail, label: "EMAIL", value: "lakshmisagar985@gmail.com", href: "mailto:lakshmisagar985@gmail.com" },
                  { icon: Linkedin, label: "LINKEDIN", value: "linkedin.com/in/lakshmisagar-s", href: "https://linkedin.com/in/lakshmisagar-s" },
                  { icon: MapPin, label: "LOCATION", value: "Bengaluru, Karnataka", href: null },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-4">
                    <div
                      className="w-10 h-10 flex items-center justify-center flex-shrink-0"
                      style={{ background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.18)" }}
                    >
                      <item.icon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-mono text-xs tracking-wider mb-0.5" style={{ color: "#8aa0c0", fontFamily: "JetBrains Mono, monospace" }}>{item.label}</p>
                      {item.href ? (
                        <a
                          href={item.href}
                          target={item.href.startsWith("mailto:") ? undefined : "_blank"}
                          rel={item.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                          className="text-foreground hover:text-primary transition-colors text-sm"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="text-foreground text-sm">{item.value}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {submitStatus === "success" ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 text-center border space-y-6"
                style={{
                  background: "rgba(10,22,40,0.7)",
                  borderColor: "rgba(0,212,255,0.2)",
                  backdropFilter: "blur(8px)",
                }}
              >
                <div className="w-16 h-16 bg-primary/10 border border-primary/30 text-primary mx-auto flex items-center justify-center rounded-full">
                  <svg
                    className="w-8 h-8 text-[#00d4ff]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <div className="space-y-2">
                  <h3
                    className="text-2xl font-bold text-foreground"
                    style={{ fontFamily: "Rajdhani, sans-serif" }}
                  >
                    MESSAGE TRANSMITTED
                  </h3>
                  <p className="text-sm" style={{ color: "#8aa0c0" }}>
                    Thank you! Your transmission was successfully delivered. I will respond to your coordinates shortly.
                  </p>
                </div>
                <button
                  onClick={() => setSubmitStatus("idle")}
                  className="px-6 py-2.5 font-mono text-xs tracking-wider transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
                  style={{
                    background: "#00d4ff",
                    color: "#030912",
                    fontFamily: "JetBrains Mono, monospace",
                    clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))",
                  }}
                >
                  SEND ANOTHER TRANSMISSION
                </button>
                {!(import.meta.env && import.meta.env.VITE_WEB3FORMS_KEY) && (
                  <p className="text-[10px] text-amber-500/70 font-mono text-left pt-4 border-t border-white/5">
                    💡 <strong>Developer Note:</strong> The form is in local demo/simulation mode. To receive real emails in your inbox, set <code>VITE_WEB3FORMS_KEY</code> in your environment variables.
                  </p>
                )}
              </motion.div>
            ) : (
              <form className="space-y-5" onSubmit={handleSubmit}>
                <div>
                  <label className="block font-mono text-xs tracking-wider mb-2" style={{ color: "#8aa0c0", fontFamily: "JetBrains Mono, monospace" }}>
                    NAME
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Your name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 text-sm outline-none transition-colors"
                    style={{
                      background: "rgba(10,22,40,0.7)",
                      border: "1px solid rgba(0,212,255,0.14)",
                      color: "#e2eaf8",
                      fontFamily: "JetBrains Mono, monospace",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "rgba(0,212,255,0.45)")}
                    onBlur={(e) => (e.target.style.borderColor = "rgba(0,212,255,0.14)")}
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs tracking-wider mb-2" style={{ color: "#8aa0c0", fontFamily: "JetBrains Mono, monospace" }}>
                    EMAIL
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="your@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 text-sm outline-none transition-colors"
                    style={{
                      background: "rgba(10,22,40,0.7)",
                      border: "1px solid rgba(0,212,255,0.14)",
                      color: "#e2eaf8",
                      fontFamily: "JetBrains Mono, monospace",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "rgba(0,212,255,0.45)")}
                    onBlur={(e) => (e.target.style.borderColor = "rgba(0,212,255,0.14)")}
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs tracking-wider mb-2" style={{ color: "#8aa0c0", fontFamily: "JetBrains Mono, monospace" }}>
                    MESSAGE
                  </label>
                  <textarea
                    rows={5}
                    required
                    placeholder="Your message..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-3 text-sm outline-none transition-colors resize-none"
                    style={{
                      background: "rgba(10,22,40,0.7)",
                      border: "1px solid rgba(0,212,255,0.14)",
                      color: "#e2eaf8",
                      fontFamily: "JetBrains Mono, monospace",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "rgba(0,212,255,0.45)")}
                    onBlur={(e) => (e.target.style.borderColor = "rgba(0,212,255,0.14)")}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 font-mono text-sm tracking-widest transition-all duration-200 hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  style={{
                    background: "#00d4ff",
                    color: "#030912",
                    fontFamily: "JetBrains Mono, monospace",
                    clipPath: "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))",
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-[#030912]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      SENDING...
                    </>
                  ) : (
                    "SEND MESSAGE"
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="relative z-10 py-8 px-6" style={{ borderTop: "1px solid rgba(0,212,255,0.1)" }}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="font-black text-sm tracking-widest" style={{ fontFamily: "Orbitron, monospace", color: "#00d4ff" }}>
            PORTFOLIO WEBSITE
          </span>
          <p className="font-mono text-xs" style={{ color: "#8aa0c0", fontFamily: "JetBrains Mono, monospace" }}>
            © 2026 Lakshmi Sagar — Electronics and Communication Engineering Student
          </p>
          <p className="font-mono text-xs" style={{ color: "rgba(138,160,192,0.35)", fontFamily: "JetBrains Mono, monospace" }}>
            React + Tailwind
          </p>
        </div>
      </footer>
    </div>
  );
}
