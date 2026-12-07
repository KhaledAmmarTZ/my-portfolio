"use client";

// E:\porfolio\my-portfolio\src\app\projects\dukan\page.tsx
// npm i framer-motion
// Real screenshots (optional): export Figma frames to /public/projects/dukan/screens/<slug>.png
// Edit the ABOUT object at the bottom of the config to fill in "About me".

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as RKE, PointerEvent as RPE, ReactNode, RefObject } from "react";
import Link from "next/link";
import { Work_Sans, Hind_Siliguri } from "next/font/google";
import {
  AnimatePresence, animate, motion, useInView, useMotionValue, useMotionValueEvent,
  useReducedMotion, useScroll, useSpring, useTransform, MotionValue, MotionConfig, useVelocity, type Variants,
} from "framer-motion";

const sans = Work_Sans({ subsets: ["latin"], variable: "--f-sans", weight: ["400", "500", "600", "800"] });
const bn = Hind_Siliguri({ subsets: ["bengali", "latin"], variable: "--f-bn", weight: ["400", "600"] });

/* Tokens from the Figma file */
const G = "#0E5A52", GD = "#0A4540", GT = "#E1EFEB", SAF = "#C9881A", BG = "#F5F3EE", INK = "#26221E", RED = "#BF3B2B";
const GOLD = "#F3C46B";
const font = { fontFamily: "var(--f-sans), var(--f-bn), sans-serif" };
const bangla = { fontFamily: "var(--f-bn), var(--f-sans), sans-serif" };
const H = { ...font, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.02 } as const;
/* One layout system for every section, so all content lines up on the same left edge */
const PAD = "px-6 py-20 md:px-14 md:py-28";
const WRAP = "mx-auto w-full max-w-6xl";
const H2 = { ...H, fontSize: "clamp(2rem, 4.5vw, 3.5rem)" } as const;

/* ---------------- CONTENT: everything below comes from the Figma design ---------------- */
const ABOUT = {
  name: "Khaled Ammar",
  role: "UI/UX Designer",
  place: "Chittagong, Bangladesh",
  bio: "Computer Science graduate who designs intuitive, visually engaging products in Figma and understands how they get built. I add motion, micro-interactions and AI-assisted React and Tailwind to turn designs into working screens.",
  skills: ["Figma", "Prototyping", "React + Tailwind", "Motion"],
  langs: "Bangla native · English intermediate · Hindi conversational",
  links: [["Email", "mailto:khaledammartz@gmail.com"], ["Portfolio", "/"], ["LinkedIn", "https://www.linkedin.com/in/khaled-ammar-a66a94340"], ["GitHub", "https://github.com/KhaledAmmarTZ"]] as [string, string][],
};
const MODULES: Record<string, { line: string; head?: string[]; rows?: string[][]; toggles?: [string, string][] }> = {
  Inventory: { line: "Flags what is running low before the shelf is empty.", head: ["Product", "Stock", "Status", "Price"], rows: [["চাল (মিনিকেট)", "320 kg", "In stock", "৳84/kg"], ["সয়াবিন তেল", "4 L", "Low", "৳172/L"], ["মসুর ডাল", "58 kg", "In stock", "৳148/kg"], ["চিনি", "0 kg", "Out of stock", "৳122/kg"]] },
  Suppliers: { line: "Keep every distributor in one place and know what is still owed.", head: ["Supplier", "Supplies", "Outstanding", ""], rows: [["Abdul Karim", "Sugar, Salt, Flour", "৳42,500", "overdue"], ["Meghna Group", "Oil, Flour, Ghee", "৳18,200", ""], ["Sanjoy Das", "Lentils, Chickpea, Mung", "", "Cleared"], ["Rafiqul Islam", "Miniket, Polao, Nazirshail", "৳76,000", ""]] },
  "Due book": { line: "Track বাকি per customer, send a reminder, and clear it when they settle.", head: ["Customer", "Last transaction", "Amount due", ""], rows: [["Momtaz Begum", "09 Sep 2026", "৳1,240", "Mark as paid"], ["Shefali Khatun", "07 Sep 2026", "৳540", "Mark as paid"], ["Anwara Bibi", "05 Sep 2026", "৳2,100", "Mark as paid"], ["Kamal Uddin", "04 Sep 2026", "৳760", "Mark as paid"]] },
  Staff: { line: "Attendance, salary and advances for each person, with a payslip ready at month end.", head: ["Role", "Contract", "Monthly salary", ""], rows: [["Counter salesman", "Full time", "৳14,000", "View"], ["Cashier", "Full time", "৳16,500", "View"], ["Stock keeper", "Full time", "৳15,000", "View"], ["Delivery / helper", "Full time", "৳11,000", "View"]] },
  Reports: { line: "See your best hours, top sellers and slow stock across the week and month.", head: ["Date", "Item", "Qty", "Amount"], rows: [["09 Sep", "চাল (মিনিকেট)", "42 kg", "৳3,528"], ["09 Sep", "সয়াবিন তেল", "18 L", "৳3,096"], ["08 Sep", "মসুর ডাল", "24 kg", "৳3,552"], ["07 Sep", "চিনি", "30 kg", "৳3,660"]] },
  Settings: { line: "Manage your shop, team and preferences.", toggles: [["Low stock alerts", "When a product drops below its threshold"], ["Delivery reminders", "A day before a supply is expected"], ["Salary due dates", "At the start of each month for payroll"], ["Hide cost price and profit margin from staff", "Staff still see the selling price and can ring up sales"]] },
};

const TYPES = [
  ["Small shop", "Grocery, pharmacy or corner store"], ["Big shop", "Wholesale or multi-counter retail"],
  ["Market stall", "Bazaar or footpath vendor"], ["Factory", "Production and distribution"],
];

/* Screens gallery: slug = file name in /public/projects/dukan/screens/<slug>.png */
type Shot = { slug: string; title: string; group: string; device: "web" | "phone"; note: string };
const SHOTS: Shot[] = [
  { slug: "landing", title: "Landing page", group: "Start", device: "web", note: "The first thing a shop owner sees. One promise: your shop, in your pocket." },
  { slug: "desktop", title: "Desktop app page", group: "Start", device: "web", note: "Download Dokan and run it on the computer already at the counter." },
  { slug: "signup", title: "Set up your shop", group: "Start", device: "web", note: "Pick a business type, name the shop, and the shutter rolls up." },
  { slug: "login", title: "Owner log in", group: "Start", device: "web", note: "A short, calm sign in for the person who owns the books." },
  { slug: "staff-login", title: "Staff log in", group: "Start", device: "web", note: "Staff get their own entry, with cost price and profit kept out of sight." },
  { slug: "dashboard", title: "Owner dashboard", group: "Owner", device: "web", note: "Today's sales, low stock and money owed, on one screen." },
  { slug: "inventory", title: "Inventory", group: "Owner", device: "web", note: "Flags what is running low before the shelf is empty." },
  { slug: "add-product", title: "Add product", group: "Owner", device: "web", note: "Sell by weight or by piece. Name it in Bangla or English." },
  { slug: "suppliers", title: "Suppliers", group: "Owner", device: "web", note: "Every distributor in one place, with what is still owed." },
  { slug: "staff", title: "Staff", group: "Owner", device: "web", note: "Attendance, salary and advances, with a payslip at month end." },
  { slug: "due-book", title: "Customer due book", group: "Owner", device: "web", note: "The বাকি notebook, replaced. Remind, then mark as paid." },
  { slug: "reports", title: "Reports", group: "Owner", device: "web", note: "Best hours, top sellers and slow stock across the week." },
  { slug: "settings", title: "Settings", group: "Owner", device: "web", note: "Alerts, reminders and what staff are allowed to see." },
  { slug: "sell", title: "Sell on the counter", group: "Counter", device: "web", note: "Tap a product, pick cash, bKash or due, and the bill is done." },
  { slug: "mobile-sell", title: "Staff mobile: sell", group: "Mobile", device: "phone", note: "The same till, sized for the thumb of someone behind the counter." },
  { slug: "mobile-bill", title: "Staff mobile: bill", group: "Mobile", device: "phone", note: "A clear bill the customer can read at a glance." },
];
const SWATCHES: [string, string, string][] = [
  ["Shutter green", G, "Money in"], ["Deep green", GD, "Structure"], ["Mint", GT, "Calm surfaces"],
  ["Saffron", SAF, "Needs attention"], ["Due red", RED, "Money owed"], ["Paper", BG, "The page"],
];

const ITEMS: [string, string, number, string][] = [
  ["চাল (মিনিকেট)", "Miniket Rice", 84, "kg"], ["সয়াবিন তেল", "Soybean Oil", 172, "L"], ["মসুর ডাল", "Red Lentil", 148, "kg"],
  ["আটা", "Wheat Flour", 55, "kg"], ["চিনি", "Sugar", 122, "kg"], ["হলুদ গুঁড়া", "Turmeric Powder", 310, "kg"],
];
/* ------------------------------------------------------------------------------------- */

const Section = ({ children, bg = BG, color = INK, className = "" }: any) => (
  <section style={{ background: bg, color, ...font }} className={`${PAD} ${className}`}>
    <div className={WRAP}>{children}</div>
  </section>
);
const Kicker = ({ children, color = SAF }: any) => <p className="mb-4 text-sm font-semibold" style={{ color }}>{children}</p>;

function Num({ v }: { v: number }) {
  const s = useSpring(v, { stiffness: 140, damping: 22 });
  useEffect(() => { s.set(v); }, [v, s]);
  const t = useTransform(s, (n) => "৳" + Math.round(n).toLocaleString("en-IN"));
  return <motion.span>{t}</motion.span>;
}

/* Scroll-linked shutter that rolls up between sections */
function Slat({ i, p, off }: { i: number; p: MotionValue<number>; off: boolean }) {
  const y = useTransform(p, [i * 0.07, 0.55 + i * 0.07], ["0%", "-110%"]);
  return <motion.div className="flex-1" style={{ y: off ? "-110%" : y, background: `linear-gradient(180deg, ${G}, ${GD})`, borderBottom: `1px solid ${GD}` }} />;
}
function Roll({ bg }: { bg: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const off = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "start 30%"] });
  return (
    <div ref={ref} aria-hidden className="relative h-24 overflow-hidden" style={{ background: bg }}>
      <div className="absolute inset-0 flex flex-col">{Array.from({ length: 6 }).map((_, i) => <Slat key={i} i={i} p={scrollYProgress} off={off} />)}</div>
    </div>
  );
}

/* ---------- Characters (Rahima the owner, Karim the staff) ---------- */
const JC = ["#F3EBD3", "#E0A82E", "#C65A3A", "#E8D9B0", "#FFFFFF", "#D9A21B"];
const SHORT = ["চাল", "তেল", "ডাল", "আটা", "চিনি", "হলুদ"];
function Jar({ x, y, i, label }: { x: number; y: number; i: number; label?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="0" y="8" width="46" height="50" rx="9" fill={JC[i]} stroke={GD} strokeWidth="2" />
      <rect x="6" y="0" width="34" height="11" rx="4" fill={GD} />
      <rect x="8" y="24" width="30" height="20" rx="4" fill="#fff" opacity=".85" />
      <text x="23" y="38" textAnchor="middle" fontSize="10" fill={GD} style={bangla}>{label ?? SHORT[i]}</text>
    </g>
  );
}

/* Face variants: the default stays the same smile, so nothing else on the page changes */
type Feel = "happy" | "cheer" | "wow" | "worried";
function Face({ mood, hair }: { mood: Feel; hair: string }) {
  const s = { stroke: hair, strokeWidth: 2.2, fill: "none", strokeLinecap: "round" } as const;
  if (mood === "cheer") return <g><path d="M40 75 Q50 92 60 75Z" fill="#fff" stroke={hair} strokeWidth="2" strokeLinejoin="round" /><path d="M35 57 Q41 53 47 57 M53 57 Q59 53 65 57" {...s} /></g>;
  if (mood === "wow") return <g><ellipse cx="50" cy="79" rx="3.6" ry="4.6" fill={hair} /><path d="M35 56 Q41 51 47 56 M53 56 Q59 51 65 56" {...s} /></g>;
  if (mood === "worried") return (
    <g>
      <path d="M43 81 Q50 76 57 81" {...s} strokeWidth={2.4} />
      <path d="M35 61 L46 56 M65 61 L54 56" {...s} />
      <motion.path d="M73 50 q4 7 0 10 q-4 -3 0 -10Z" fill="#8EC9E8" animate={{ y: [0, 12], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 1.6 }} />
    </g>
  );
  return <path d="M42 77 Q50 84 58 77" {...s} strokeWidth={2.4} />;
}

function PersonArt({ who, phone = false, wave = false, lookX, lookY, mood = "happy" }: { who: "owner" | "staff" | "me"; phone?: boolean; wave?: boolean; lookX?: MotionValue<number>; lookY?: MotionValue<number>; mood?: Feel }) {
  const reduce = useReducedMotion();
  const o = who === "owner", m = who === "me";
  const skin = o ? "#C98F6B" : m ? "#D4A27C" : "#B8805B";
  const cloth = o ? G : m ? "#2F4A5E" : SAF, hair = "#2A1C16";
  const still = !!reduce;
  const eye = lookX && lookY ? { x: lookX, y: lookY } : undefined;
  return (
    <motion.g animate={still ? undefined : { y: [0, -2.5, 0] }} transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}>
      <path d="M20 108 Q8 140 16 172" stroke={cloth} strokeWidth="14" strokeLinecap="round" fill="none" />
      <circle cx="16" cy="174" r="7" fill={skin} />
      {phone ? (
        <g>
          <path d="M80 108 Q98 128 76 140" stroke={cloth} strokeWidth="14" strokeLinecap="round" fill="none" />
          <rect x="64" y="112" width="17" height="28" rx="3.5" fill={GD} /><rect x="66.5" y="115" width="12" height="20" rx="2" fill={GT} />
          <rect x="68" y="119" width="9" height="3" rx="1.5" fill={G} /><rect x="68" y="125" width="6" height="3" rx="1.5" fill={SAF} />
          <circle cx="76" cy="140" r="6.5" fill={skin} />
        </g>
      ) : (
        <g>
          <path d="M80 108 Q92 140 84 172" stroke={cloth} strokeWidth="14" strokeLinecap="round" fill="none" />
          <circle cx="84" cy="174" r="7" fill={skin} />
          {wave && !still && <animateTransform attributeName="transform" type="rotate" values="0 80 108;-24 80 108;4 80 108;-24 80 108;0 80 108" dur="2.6s" repeatCount="indefinite" />}
        </g>
      )}
      <path d="M18 190 C18 130 22 98 50 94 C78 98 82 130 82 190Z" fill={cloth} />
      {o ? <path d="M30 100 Q50 124 70 100 L75 114 Q50 144 25 114Z" fill={GT} />
        : m ? <g><path d="M38 96 L50 120 L62 96Z" fill={GT} /><rect x="58" y="140" width="14" height="5" rx="2.5" fill={SAF} /></g>
        : <g><path d="M33 114 H67 V190 H33Z" fill="#fff" opacity=".92" /><rect x="40" y="140" width="20" height="14" rx="3" fill="none" stroke={GD} strokeWidth="1.6" /></g>}
      <rect x="44" y="80" width="12" height="18" rx="5" fill={skin} />
      <circle cx="50" cy="64" r="24" fill={skin} />
      {o ? <g><path d="M25 66 Q22 34 50 34 Q78 34 75 66 Q70 48 50 48 Q30 48 25 66Z" fill={hair} /><circle cx="50" cy="31" r="9" fill={hair} /></g>
        : <g><path d="M26 62 Q24 36 50 36 Q76 36 74 62 Q68 46 50 47 Q32 46 26 62Z" fill={hair} />{!m && <path d="M42 74 Q50 71 58 74" stroke={hair} strokeWidth="3" fill="none" strokeLinecap="round" />}</g>}
      {[41, 59].map((cx) => <motion.ellipse key={cx} cx={cx} cy="66" rx="2.6" ry="3.3" fill={hair} style={eye} animate={still ? undefined : { scaleY: [1, 1, 0.1, 1] }} transition={{ repeat: Infinity, duration: 4.5, times: [0, 0.92, 0.96, 1] }} />)}
      {m && <g fill="none" stroke={hair} strokeWidth="2"><circle cx="41" cy="66" r="7.5" /><circle cx="59" cy="66" r="7.5" /><path d="M48.5 66 H51.5" /></g>}
      <Face mood={mood} hair={hair} />
      <circle cx="35" cy="74" r="3.5" fill="#E58C7A" opacity=".45" /><circle cx="65" cy="74" r="3.5" fill="#E58C7A" opacity=".45" />
    </motion.g>
  );
}
function Person({ who, phone = false, wave = false, avatar = false, className = "" }: { who: "owner" | "staff" | "me"; phone?: boolean; wave?: boolean; avatar?: boolean; className?: string }) {
  return (
    <svg viewBox={avatar ? "16 20 68 86" : "0 0 100 190"} className={className} role="img" aria-label={who === "owner" ? "Rahima, the shop owner" : who === "me" ? "You" : "Karim, shop staff"}>
      <PersonArt who={who} phone={phone} wave={wave} />
    </svg>
  );
}

/* ---------- HERO: the shop you can open ---------- */
const OPEN_H = 250;
const START_STOCK = [24, 6, 14, 30, 8, 5];
type Bill = { amt: number; n: number };
type Phase = "in" | "wait" | "out";
/* Customers: look + what they came to buy ([item index, qty]) */
const CUST = [
  { skin: "#D4A27C", cloth: "#6B4E9B", hair: "#2A1C16", look: "cover" },
  { skin: "#B8805B", cloth: "#3E6FA8", hair: "#2A1C16", look: "cap" },
  { skin: "#C98F6B", cloth: "#C65A3A", hair: "#2A1C16", look: "bun" },
  { skin: "#A9714F", cloth: "#4B7F52", hair: "#8A8A8A", look: "plain" },
];
const WANTS: [number, number][][] = [[[0, 2], [1, 1]], [[2, 1], [3, 2], [4, 1]], [[1, 1], [5, 1]], [[0, 1], [2, 2], [4, 1]]];

function CustomerArt({ k, walking, bag }: { k: number; walking: boolean; bag: boolean }) {
  const c = CUST[k % CUST.length], reduce = useReducedMotion();
  return (
    <motion.g animate={walking && !reduce ? { y: [0, -4, 0] } : { y: 0 }} transition={walking ? { repeat: Infinity, duration: 0.45 } : { duration: 0.2 }}>
      <path d="M20 108 Q8 140 16 172" stroke={c.cloth} strokeWidth="14" strokeLinecap="round" fill="none" /><circle cx="16" cy="174" r="7" fill={c.skin} />
      <path d="M80 108 Q92 140 84 172" stroke={c.cloth} strokeWidth="14" strokeLinecap="round" fill="none" /><circle cx="84" cy="174" r="7" fill={c.skin} />
      <path d="M18 190 C18 130 22 98 50 94 C78 98 82 130 82 190Z" fill={c.cloth} />
      <path d="M38 96 L50 118 L62 96Z" fill="#fff" opacity=".85" />
      <rect x="44" y="80" width="12" height="18" rx="5" fill={c.skin} /><circle cx="50" cy="64" r="24" fill={c.skin} />
      {c.look === "cover" ? <g fill={c.cloth}><path d="M24 70 Q20 30 50 30 Q80 30 76 70 Q72 46 50 46 Q28 46 24 70Z" /><path d="M24 70 Q18 98 34 104 L40 88Z" /></g>
        : <path d="M26 62 Q24 36 50 36 Q76 36 74 62 Q68 46 50 47 Q32 46 26 62Z" fill={c.hair} />}
      {c.look === "cap" && <g><path d="M28 50 Q50 28 72 50Z" fill="#fff" /><rect x="28" y="48" width="44" height="5" rx="2" fill="#E1EFEB" /></g>}
      {c.look === "bun" && <circle cx="50" cy="31" r="8" fill={c.hair} />}
      {[41, 59].map((x) => <circle key={x} cx={x} cy="66" r="2.6" fill="#2A1C16" />)}
      <path d="M42 77 Q50 84 58 77" stroke="#2A1C16" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx="35" cy="74" r="3.5" fill="#E58C7A" opacity=".45" /><circle cx="65" cy="74" r="3.5" fill="#E58C7A" opacity=".45" />
      {bag && (
        <motion.g initial={{ opacity: 0, x: -50, y: -70 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ duration: 0.5, ease: "easeOut" }}>
          <rect x="76" y="143" width="9" height="14" rx="2" fill={G} /><rect x="89" y="147" width="9" height="11" rx="2" fill={RED} />
          <rect x="72" y="156" width="32" height="36" rx="3" fill="#C9A66B" stroke="#8A6A45" strokeWidth="1.5" /><path d="M72 164 H104" stroke="#8A6A45" strokeWidth="1.2" />
          <circle cx="84" cy="174" r="7" fill={c.skin} />
        </motion.g>)}
    </motion.g>
  );
}

function ShopScene({ open, stock, cart, total, last, onAdd, cust, phase }: { open: MotionValue<number>; stock: number[]; cart: number[]; total: number; last: Bill | null; onAdd: (i: number) => void; cust: number; phase: Phase }) {
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ y: number; o: number } | null>(null);
  const uid = useRef(0);
  const reduce = useReducedMotion();
  const y = useTransform(open, (o) => -o * OPEN_H);
  const [tip, setTip] = useState<number | null>(null);
  const [pops, setPops] = useState<{ id: number; x: number; y: number; t: string; bad: boolean }[]>([]);
  const sub = cart.reduce((s, q, i) => s + q * ITEMS[i][2], 0);
  const ready = phase === "wait";
  const jars = ITEMS.map((_, i) => ({ i, x: 64 + (i % 3) * 56, y: i < 3 ? 152 : 232 }));
  const wants = WANTS[cust % WANTS.length].map(([i, q]) => `${SHORT[i]} ×${q}`);
  const ring = (i: number, x: number, yy: number) => {
    const out = ready && stock[i] - cart[i] <= 0;
    setPops((p) => [...p, { id: ++uid.current, x, y: yy, t: !ready ? "Wait…" : out ? "Sold out" : `+1 ${SHORT[i]}`, bad: !ready || out }]);
    if (ready && !out) onAdd(i);
  };
  return (
    <svg ref={svg} viewBox="0 0 760 440" className="w-full select-none" style={{ touchAction: "pan-y" }}>
      <defs>
        <clipPath id="hole"><rect x="44" y="136" width="372" height={OPEN_H} /></clipPath>
        <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity=".28" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
      </defs>
      {/* street */}
      <rect y="410" width="760" height="30" fill="#07332F" />
      {Array.from({ length: 14 }).map((_, k) => <line key={k} x1={k * 60 + 30} x2={k * 60} y1="410" y2="440" stroke="#0C4F48" strokeWidth="2" />)}
      {/* facade */}
      <rect x="20" y="66" width="420" height="344" rx="8" fill={BG} />
      <rect x="14" y="58" width="432" height="14" rx="4" fill={GD} />
      <rect x="20" y="78" width="24" height="332" fill="#E8E2D4" /><rect x="416" y="78" width="24" height="332" fill="#E8E2D4" />
      <rect x="20" y="386" width="420" height="24" fill="#CFC8B3" /><rect x="20" y="386" width="420" height="3" fill="#B9B198" />
      {/* signboard with lamps */}
      {[150, 310].map((x) => <g key={x}><path d={`M${x} 18 v-8 h12`} stroke={GD} strokeWidth="3" fill="none" /><path d={`M${x + 4} 10 h16 l5 7 h-26z`} fill={GD} /><path d={`M${x - 4} 17 h26 l14 50 h-54z`} fill="#FFE9A8" opacity=".12" /></g>)}
      <rect x="110" y="18" width="240" height="56" rx="12" fill={G} stroke={GD} strokeWidth="3" /><rect x="117" y="25" width="226" height="42" rx="8" fill="none" stroke="#ffffff55" />
      <text x="230" y="51" textAnchor="middle" fontSize="26" fill="#fff" style={bangla} fontWeight="600">রহিম স্টোর</text>
      <text x="230" y="63" textAnchor="middle" fontSize="9.5" fill="#F3C46B" style={bangla}>মুদি দোকান · Grocery</text>
      {/* interior */}
      <rect x="44" y="136" width="372" height={OPEN_H} fill="#EDE6D3" />
      {Array.from({ length: 12 }).map((_, k) => <line key={k} x1={44 + k * 34} x2={44 + k * 34} y1="146" y2="386" stroke="#D9D0B8" strokeWidth="1" />)}
      <rect x="44" y="136" width="372" height="10" fill="#CFC8B3" />
      <line x1="230" x2="230" y1="146" y2="158" stroke={INK} strokeWidth="1.5" /><circle cx="230" cy="162" r="26" fill="#FFE9A8" opacity=".25" /><circle cx="230" cy="162" r="6" fill="#FFF3C4" />
      <g transform="translate(250 150)"><rect width="22" height="28" rx="2" fill="#fff" stroke="#0002" /><rect width="22" height="8" fill={RED} /><text x="11" y="21" textAnchor="middle" fontSize="9" fontWeight="800" fill={INK}>৯</text></g>
      <circle cx="306" cy="170" r="13" fill="#fff" stroke={GD} strokeWidth="2" /><path d="M306 170 V162 M306 170 L312 173" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      {[210, 290].map((p) => <g key={p}><rect x="44" y={p} width="372" height="8" fill={GD} opacity=".85" /><rect x="44" y={p + 8} width="372" height="3" fill="#000" opacity=".12" /></g>)}
      {/* drinks cooler */}
      <rect x="334" y="166" width="80" height="112" rx="5" fill="#DDE7E4" stroke={GD} strokeWidth="2" /><rect x="334" y="166" width="80" height="12" rx="4" fill={G} />
      <rect x="341" y="184" width="66" height="88" rx="3" fill="#BFE0DA" opacity=".8" />
      {[0, 1, 2].map((r) => <g key={r}><rect x="341" y={212 + r * 28 - 2} width="66" height="2" fill={GD} opacity=".5" />{[SAF, RED, G, "#F3C46B"].map((c, k) => <rect key={k} x={346 + k * 16} y={194 + r * 28} width="8" height="16" rx="2" fill={c} />)}</g>)}
      {jars.map((j) => {
        const left = stock[j.i] - cart[j.i], out = left <= 0;
        const act = () => ring(j.i, j.x + 23, j.y);
        return (
          <g key={j.i} onPointerEnter={() => setTip(j.i)} onPointerLeave={() => setTip(null)} onFocus={() => setTip(j.i)} onBlur={() => setTip(null)} onClick={act} style={{ cursor: !ready ? "default" : out ? "not-allowed" : "pointer", outline: "none" }} tabIndex={0} role="button" aria-label={`Add ${ITEMS[j.i][1]} to the bill, ৳${ITEMS[j.i][2]}, ${left} left`} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } }}>
            <motion.g whileHover={out || !ready ? undefined : { y: -4 }} animate={{ opacity: out ? 0.4 : 1 }}>
              <Jar x={j.x} y={j.y} i={j.i} />
              <circle cx={j.x + 44} cy={j.y + 12} r="10" fill={left <= 5 ? RED : GD} stroke="#fff" strokeWidth="1.5" />
              <text x={j.x + 44} y={j.y + 16} textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">{left}</text>
            </motion.g>
          </g>);
      })}
      <g transform="translate(236 192) scale(.8)"><PersonArt who="staff" wave /></g>
      {/* counter */}
      <rect x="44" y="330" width="372" height="56" fill={G} />
      {[0, 1, 2, 3].map((k) => <rect key={k} x={56 + k * 90} y="340" width="78" height="36" rx="3" fill="none" stroke="#ffffff33" strokeWidth="1.5" />)}
      <rect x="44" y="322" width="372" height="9" fill="#8A6A45" /><rect x="44" y="322" width="372" height="2" fill="#A8855B" />
      <g>{/* balance scale */}
        <rect x="70" y="314" width="34" height="8" rx="2" fill={GD} /><rect x="85" y="296" width="4" height="18" fill={GD} /><rect x="64" y="294" width="46" height="3" rx="1.5" fill={INK} />
        {[66, 108].map((x) => <g key={x}><path d={`M${x} 297 L${x - 8} 308 M${x} 297 L${x + 8} 308`} stroke={INK} strokeWidth=".8" /><ellipse cx={x} cy="309" rx="11" ry="3" fill="#CFC8B3" /></g>)}</g>
      <rect x="128" y="303" width="22" height="19" rx="4" fill="#fff" opacity=".85" stroke={GD} /><rect x="131" y="299" width="16" height="5" rx="2" fill={GD} />{[SAF, RED, G].map((c, k) => <circle key={k} cx={134 + k * 6} cy="314" r="2.6" fill={c} />)}
      <rect x="168" y="298" width="18" height="24" rx="3" fill="#E2136E" /><text x="177" y="313" textAnchor="middle" fontSize="7" fontWeight="800" fill="#fff">bKash</text>
      <rect x="196" y="308" width="20" height="14" rx="2" fill="#C9A66B" stroke="#8A6A45" /><rect x="198" y="302" width="20" height="6" rx="1.5" fill="#D9BA85" stroke="#8A6A45" />
      <g transform="translate(318 280)"><rect width="84" height="46" rx="7" fill={GD} /><rect x="7" y="7" width="70" height="32" rx="4" fill={GT} /><text x="42" y="19" textAnchor="middle" fontSize="8" fontWeight="600" fill={GD}>Bill</text><text x="42" y="34" textAnchor="middle" fontSize="15" fontWeight="800" fill={sub ? G : "#7F9A95"}>৳{sub.toLocaleString("en-IN")}</text></g>
      <AnimatePresence>
        {tip !== null && (
          <g pointerEvents="none"><rect x={jars[tip].x - 52} y={jars[tip].y - 36} width="150" height="26" rx="8" fill={INK} /><text x={jars[tip].x + 23} y={jars[tip].y - 19} textAnchor="middle" fontSize="12" fill="#fff">{ITEMS[tip][1]} ৳{ITEMS[tip][2]}/{ITEMS[tip][3]}</text></g>
        )}
        {pops.map((p) => (
          <motion.text key={p.id} x={p.x} style={bangla} initial={{ y: p.y, opacity: 1 }} animate={{ y: p.y - 46, opacity: 0 }} transition={{ duration: 0.9 }} onAnimationComplete={() => setPops((a) => a.filter((q) => q.id !== p.id))} textAnchor="middle" fontSize="18" fontWeight="800" fill={p.bad ? RED : SAF} stroke={GD} strokeWidth=".6" pointerEvents="none">{p.t}</motion.text>
        ))}
      </AnimatePresence>
      {/* shutter */}
      <g clipPath="url(#hole)">
        <motion.g style={{ y }}>
          <rect x="44" y="136" width="372" height={OPEN_H} fill={G}
            onPointerDown={(e) => { (e.target as Element).setPointerCapture(e.pointerId); drag.current = { y: e.clientY, o: open.get() }; }}
            onPointerMove={(e) => { if (!drag.current) return; const h = svg.current!.getBoundingClientRect().height * (OPEN_H / 440); open.set(Math.min(1, Math.max(0, drag.current.o + (drag.current.y - e.clientY) / h))); }}
            onPointerUp={() => { drag.current = null; animate(open, open.get() > 0.5 ? 1 : 0, { duration: 0.5, ease: [0.6, 0, 0.2, 1] }); }} style={{ cursor: "grab" }} />
          {Array.from({ length: 13 }).map((_, k) => <line key={k} x1="44" x2="416" y1={136 + k * 20} y2={136 + k * 20} stroke={GD} strokeWidth="2" pointerEvents="none" />)}
          <rect x="210" y="364" width="44" height="12" rx="6" fill={SAF} pointerEvents="none" />
        </motion.g>
      </g>
      {/* awning + shadow */}
      {Array.from({ length: 10 }).map((_, k) => <g key={k}><rect x={20 + k * 42} y="76" width="42" height="40" fill={k % 2 ? BG : SAF} /><path d={`M${20 + k * 42} 116 a21 21 0 0 0 42 0Z`} fill={k % 2 ? BG : SAF} /></g>)}
      <rect x="16" y="70" width="428" height="8" rx="3" fill={GD} />
      <rect x="44" y="136" width="372" height="22" fill="url(#shade)" pointerEvents="none" />
      {/* serving ledge, so customers stand clear of the shelves */}
      <rect x="416" y="332" width="86" height="8" rx="2" fill="#8A6A45" /><rect x="492" y="340" width="6" height="70" fill="#6E5334" />
      {/* Rahima outside, watching her phone */}
      <g transform="translate(625 220)"><PersonArt who="owner" phone /></g>
      <g transform="translate(600 164)">
        <rect width="150" height="58" rx="12" fill="#fff" />
        <circle cx="16" cy="21" r="5" fill={G} /><text x="28" y="26" fontSize="13" fontWeight="600" fill={INK}>Live · ৳{total.toLocaleString("en-IN")}</text>
        <text x="14" y="46" fontSize="10.5" fill={INK} opacity=".65">{last ? `Just now: ৳${last.amt.toLocaleString("en-IN")} · ${last.n} ${last.n === 1 ? "item" : "items"}` : "Waiting for the first sale"}</text>
        <path d="M67 58 l8 12 l8 -12Z" fill="#fff" />
      </g>
      {/* customer: walks in, waits, takes the bag and leaves */}
      <motion.g key={cust} initial={{ x: 820 }} animate={{ x: phase === "out" ? 820 : 470 }} transition={{ duration: reduce ? 0.01 : phase === "out" ? 2.4 : 1.9, ease: "easeInOut" }} style={{ pointerEvents: "none" }}>
        <g transform="translate(0 248.5) scale(.85)"><CustomerArt k={cust} walking={phase !== "wait"} bag={phase === "out"} /></g>
        <AnimatePresence>
          {phase !== "in" && (
            <motion.g key={phase} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {phase === "wait" ? (
                <g transform="translate(-28 176)"><rect width="140" height="58" rx="12" fill="#fff" /><text x="12" y="18" fontSize="10" fill={INK} opacity=".6">I need</text>
                  <text x="12" y="34" fontSize="12" fontWeight="600" fill={INK} style={bangla}>{wants.slice(0, 2).join(" · ")}</text>
                  {wants[2] && <text x="12" y="49" fontSize="12" fontWeight="600" fill={INK} style={bangla}>{wants[2]}</text>}
                  <path d="M62 58 l8 12 l8 -12Z" fill="#fff" /></g>
              ) : (
                <g transform="translate(-8 190)"><rect width="100" height="32" rx="12" fill="#fff" /><text x="50" y="21" textAnchor="middle" fontSize="14" fontWeight="600" fill={G} style={bangla}>ধন্যবাদ!</text><path d="M42 32 l8 10 l8 -10Z" fill="#fff" /></g>
              )}
            </motion.g>)}
        </AnimatePresence>
      </motion.g>
    </svg>
  );
}
function Hero() {
  const reduce = useReducedMotion();
  const open = useMotionValue(0);
  const [isOpen, setIsOpen] = useState(false);
  const [stock, setStock] = useState<number[]>(START_STOCK);
  const [cart, setCart] = useState<number[]>(ITEMS.map(() => 0));
  const [total, setTotal] = useState(0);
  const [last, setLast] = useState<Bill | null>(null);
  const [cust, setCust] = useState(0);
  const [phase, setPhase] = useState<Phase>("in");
  useEffect(() => {
    if (phase === "wait") return undefined;
    const t = setTimeout(() => { if (phase === "in") setPhase("wait"); else { setCust((c) => c + 1); setPhase("in"); } }, reduce ? 300 : phase === "in" ? 2000 : 3200);
    return () => clearTimeout(t);
  }, [phase, reduce]);
  const n = cart.reduce((a, b) => a + b, 0);
  const sub = cart.reduce((s, q, i) => s + q * ITEMS[i][2], 0);
  useMotionValueEvent(open, "change", (v) => setIsOpen(v > 0.5));
  useEffect(() => {
    if (reduce) { open.set(1); return undefined; }
    const c = animate(open, 1, { delay: 0.9, duration: 1.6, ease: [0.6, 0, 0.2, 1] });
    return () => c.stop();
  }, [reduce, open]);
  const charge = () => { setStock((s) => s.map((v, i) => v - cart[i])); setTotal((t) => t + sub); setLast({ amt: sub, n }); setCart(ITEMS.map(() => 0)); setPhase("out"); };
  const reset = () => { setStock(START_STOCK); setCart(ITEMS.map(() => 0)); setTotal(0); setLast(null); };
  return (
    <section className="relative flex min-h-svh items-center overflow-hidden px-6 pb-16 pt-24 md:px-14 md:pb-20" style={{ background: `radial-gradient(120% 90% at 70% 60%, #0F6B61 0%, ${GD} 60%)`, color: "#fff", ...font }}>
      <div className="absolute left-6 top-6 right-6 flex justify-between text-sm opacity-75 md:left-14 md:right-14"><Link href="/">Back to portfolio</Link><span>Case study</span></div>
      <div className="mx-auto grid w-full max-w-6xl items-center gap-8 md:grid-cols-[0.9fr_1.3fr]">
        <div>
          <h1 style={{ ...H, fontSize: "clamp(4rem, 11vw, 8rem)", lineHeight: 0.9 }}>Dokan</h1>
          <p className="mt-3 text-2xl" style={bangla}>দোকান</p>
          <p className="mt-6 max-w-md text-xl leading-relaxed">A shop manager for stock, sales, staff and the credit book. Built for shops in Bangladesh.</p>
          <div className="mt-6 flex flex-wrap gap-2 text-sm">{["Works offline", "No monthly cloud fee", "বাংলা & English"].map((t) => <span key={t} className="rounded-full border border-white/30 px-4 py-1.5" style={bangla}>{t}</span>)}</div>
          <button onClick={() => animate(open, open.get() > 0.5 ? 0 : 1, { duration: 0.9, ease: [0.6, 0, 0.2, 1] })} className="mt-8 rounded-lg px-6 py-3 font-semibold focus-visible:outline" style={{ background: SAF, color: GD }}>{isOpen ? "Close the shop" : "Open the shop"}</button>
          <p className="mt-4 max-w-xs text-sm opacity-70">A customer walks up and says what they need. Tap jars to build Karim’s bill, then charge it. The bag is handed over, the customer leaves, and the next one comes in.</p>
        </div>
        <div>
          <ShopScene open={open} stock={stock} cart={cart} total={total} last={last} cust={cust} phase={phase} onAdd={(i) => setCart((c) => c.map((v, j) => (j === i ? v + 1 : v)))} />
          <div className="mt-3 rounded-2xl p-4" style={{ background: "#ffffff14", border: "1px solid #ffffff24" }} aria-live="polite">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm opacity-70">{n ? `Karim’s bill · ${n} ${n === 1 ? "item" : "items"}` : "Karim’s bill is empty"}</p>
                <div className="mt-2 flex min-h-8 flex-wrap items-center gap-2">
                  {n === 0 ? <span className="text-sm opacity-60">{phase === "wait" ? "Tap a jar to add what the customer asked for." : phase === "in" ? "A customer is walking in…" : "Bag handed over. Next customer coming…"}</span> : cart.map((q, i) => q > 0 && (
                    <span key={i} className="inline-flex items-center gap-2 rounded-full bg-white/15 py-1 pl-3 pr-1 text-sm">
                      <span style={bangla}>{ITEMS[i][0]} ×{q}</span>
                      <button aria-label={`Remove one ${ITEMS[i][1]}`} onClick={() => setCart((c) => c.map((v, j) => (j === i ? v - 1 : v)))} className="grid h-6 w-6 place-items-center rounded-full bg-white/20 focus-visible:outline">−</button>
                    </span>))}
                </div>
              </div>
              <button onClick={charge} disabled={!n || phase !== "wait"} className="shrink-0 rounded-lg px-5 py-3 font-semibold focus-visible:outline disabled:opacity-40" style={{ background: SAF, color: GD }}>Charge ৳{sub.toLocaleString("en-IN")}</button>
            </div>
            {total > 0 && <button onClick={reset} className="mt-3 text-sm underline opacity-60">Restock the shelf and start again</button>}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Notebook vs Dokan (drag) ---------- */
function Notebook() {
  const line = "border-b border-[#3a56a8]/25";
  return (
    <div className="absolute inset-0 overflow-hidden p-8 md:p-12" style={{ background: "#FBF7EA", backgroundImage: "repeating-linear-gradient(transparent 0 35px, #3a56a840 35px 36px)", color: "#2c3f8f", ...bangla }}>
      <div className="absolute inset-y-0 left-10 w-px md:left-14" style={{ background: "#d9534f66" }} />
      <div className="ml-6 max-w-sm text-xl leading-9 md:text-2xl md:leading-9" style={{ transform: "rotate(-1.2deg)" }}>
        <p className="flex justify-between"><span>চাল ২ কেজি</span><span>১৬৮</span></p>
        <p className="flex justify-between"><span>সয়াবিন তেল ১ লি</span><span>১৭২</span></p>
        <p className="flex justify-between"><span>মসুর ডাল ৫০০ গ্রাম</span><span>৭৪</span></p>
        <p className={`flex justify-between ${line}`}><span>যোগ</span><span className="line-through decoration-2">৪১৩</span><span>৪১৪</span></p>
        <p className="mt-2 opacity-70">সয়াবিন তেল আছে কি? দেখতে হবে...</p>
        <p className="opacity-70">রুহুল ভাই বাকি — কত?</p>
      </div>
      <p className="absolute bottom-6 left-14 text-sm opacity-60" style={font}>The notebook</p>
    </div>
  );
}
function DokanCard() {
  return (
    <div className="absolute inset-0 grid place-items-center p-6" style={{ background: GD, ...font }}>
      <div className="w-full max-w-sm origin-center scale-[.8] overflow-hidden rounded-2xl text-[#26221E] sm:scale-90 md:scale-100" style={{ background: BG }}>
        <div className="flex items-center justify-between px-4 py-3 text-white" style={{ background: G }}>
          <div><p className="font-semibold">New sale</p><p className="text-xs opacity-75" style={bangla}>রহিম স্টোর · Rahim Store</p></div>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs">Karim · Staff</span>
        </div>
        <div className="space-y-2 p-3">
          {[["চাল (মিনিকেট)", "Miniket Rice · 2 kg", "৳168"], ["সয়াবিন তেল", "Soybean Oil · 1 L", "৳172"], ["মসুর ডাল", "Red Lentil · 500 g", "৳74"]].map(([a, b, c]) => (
            <div key={a} className="flex items-center justify-between rounded-lg bg-white px-3 py-2.5 shadow-sm"><div><p className="font-semibold" style={bangla}>{a}</p><p className="text-xs opacity-60">{b}</p></div><b>{c}</b></div>))}
          <p className="rounded-lg px-3 py-2 text-xs" style={{ background: "#F8EBCB", color: "#8a5a00" }}><span style={bangla}>সয়াবিন তেল</span> low · 4 left</p>
        </div>
        <div className="flex items-end justify-between border-t bg-white px-4 py-3" style={{ borderColor: "#0001" }}><span className="text-sm">Total</span><b className="text-3xl" style={{ color: G }}>৳414</b></div>
      </div>
      <p className="absolute bottom-6 right-6 text-sm text-white/70">Dokan</p>
    </div>
  );
}
function Compare() {
  const box = useRef<HTMLDivElement>(null);
  const raw = useMotionValue(100);
  const pos = useSpring(raw, { stiffness: 200, damping: 30 });
  const clip = useTransform(pos, (p) => `inset(0 0 0 ${p}%)`);
  const left = useTransform(pos, (p) => `${p}%`);
  const [val, setVal] = useState(50);
  const inView = useInView(box, { once: true, margin: "-25% 0px" });
  const drag = useRef(false);
  useEffect(() => { if (inView) animate(raw, 50, { duration: 1.4, ease: [0.6, 0, 0.2, 1] }); }, [inView, raw]);
  useMotionValueEvent(raw, "change", (v) => setVal(Math.round(v)));
  const move = (x: number) => { const r = box.current!.getBoundingClientRect(); raw.set(Math.min(96, Math.max(4, ((x - r.left) / r.width) * 100))); };
  return (
    <Section bg="#fff">
      <Kicker>The problem</Kicker>
      <h2 className="max-w-3xl" style={H2}>Stop tracking stock in a notebook.</h2>
      <p className="mt-6 max-w-xl text-lg leading-relaxed opacity-75">Dokan replaces the notebook, the memory and the closing-time drawer count. Drag to compare.</p>
      <div ref={box} className="relative mt-12 aspect-4/3 touch-pan-y select-none overflow-hidden rounded-2xl border md:aspect-video" style={{ borderColor: "#0002" }}
        onPointerDown={(e) => { drag.current = true; (e.target as Element).setPointerCapture?.(e.pointerId); move(e.clientX); }}
        onPointerMove={(e) => drag.current && move(e.clientX)} onPointerUp={() => (drag.current = false)}>
        <Notebook />
        <motion.div className="absolute inset-0" style={{ clipPath: clip }}><DokanCard /></motion.div>
        <motion.button role="slider" aria-label="Compare notebook and Dokan" aria-valuemin={0} aria-valuemax={100} aria-valuenow={val}
          onKeyDown={(e) => { if (e.key === "ArrowLeft") raw.set(Math.max(4, raw.get() - 5)); if (e.key === "ArrowRight") raw.set(Math.min(96, raw.get() + 5)); }}
          className="absolute inset-y-0 w-1 cursor-ew-resize focus-visible:outline-2" style={{ left, x: "-50%", background: SAF }}>
          <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white shadow-lg" style={{ background: SAF }}>⇆</span>
        </motion.button>
      </div>
    </Section>
  );
}

/* ---------- How it works: one shop, three moments ---------- */
type Sale = { id: number; amt: number; method: string; items: string; time: string; by: string; cust?: string; lines: [number, number][] };
const METHOD_C: Record<string, string> = { Cash: G, bKash: SAF, Due: RED };
const CUSTOMERS = ["Momtaz Begum", "Shefali Khatun", "Anwara Bibi"];
const taka = (n: number) => "৳" + n.toLocaleString("en-IN");
const STEPS = [
  ["Add your products and staff", "Put products on the shelf, then invite Karim. He gets his own login and never sees your cost price."],
  ["Staff sells from their phone", "Karim rings up what the customer asks for. Cash, bKash or due, it lands in the same book instantly."],
  ["You see stock and sales in real time", "Rahima watches the day add up, who owes what, and what is running low, from anywhere."],
];

function Till({ shelf, stock, invited, nextId, onSale }: { shelf: number[]; stock: number[]; invited: boolean; nextId: number; onSale: (s: Sale) => void }) {
  const [cart, setCart] = useState<Record<number, number>>({});
  const [pay, setPay] = useState("Cash");
  const [who, setWho] = useState<string | null>(null);
  const [done, setDone] = useState<number | null>(null);
  const lines = Object.entries(cart).filter(([, q]) => q > 0).map(([i, q]) => [+i, q] as [number, number]);
  const total = lines.reduce((s, [i, q]) => s + ITEMS[i][2] * q, 0);
  const count = lines.reduce((s, [, q]) => s + q, 0);
  const blocked = !count || (pay === "Due" && !who);
  const add = (i: number) => { if ((cart[i] || 0) >= stock[i]) return; setDone(null); setCart((c) => ({ ...c, [i]: (c[i] || 0) + 1 })); };
  const less = (i: number) => setCart((c) => ({ ...c, [i]: Math.max(0, (c[i] || 0) - 1) }));
  const finish = () => {
    onSale({ id: nextId, amt: total, method: pay, items: lines.map(([i, q]) => `${ITEMS[i][0]} ×${q}`).join(", "), time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }), by: invited ? "Karim" : "Owner", cust: pay === "Due" ? who! : undefined, lines });
    setCart({}); setDone(nextId); setWho(null); setPay("Cash");
  };
  if (!shelf.length) return <p className="rounded-2xl bg-white p-8 text-center opacity-80">Your shelf is empty. Go back to step 1 and add a few products.</p>;
  return (
    <div className="mx-auto w-full max-w-85 rounded-4xl p-2" style={{ background: INK }}>
      <div className="overflow-hidden rounded-3xl bg-white">
        <div className="flex items-center justify-between px-4 py-3 text-white" style={{ background: G }}>
          <div><p className="font-semibold leading-tight">New sale</p><p className="text-xs opacity-75" style={bangla}>রহিম স্টোর</p></div>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs">{invited ? "Karim · Staff" : "Owner"}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 p-3">
          {shelf.map((i) => { const [b, e, p, u] = ITEMS[i], left = stock[i] - (cart[i] || 0), out = left <= 0; return (
            <button key={e} disabled={out} onClick={() => add(i)} className="relative rounded-xl p-3 text-left transition-transform active:scale-95 disabled:opacity-40 focus-visible:outline" style={{ background: BG }}>
              <p className="font-semibold leading-tight" style={bangla}>{b}</p><p className="text-xs opacity-60">{e}</p>
              <p className="mt-1 text-sm font-semibold" style={{ color: G }}>৳{p}<span className="font-normal opacity-50">/{u}</span></p>
              <p className="text-xs" style={{ color: left <= 5 ? RED : INK, opacity: left <= 5 ? 1 : 0.5 }}>{out ? "Out of stock" : `${left} left`}</p>
              <AnimatePresence>{cart[i] > 0 && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute right-2 top-2 grid h-6 min-w-6 place-items-center rounded-full px-1 text-xs font-semibold text-white" style={{ background: SAF }}>{cart[i]}</motion.span>}</AnimatePresence>
            </button>); })}
        </div>
        <div className="border-t px-4 py-3" style={{ borderColor: "#0001" }}>
          {lines.map(([i, q]) => (
            <div key={i} className="flex items-center justify-between py-1 text-sm">
              <span style={bangla}>{ITEMS[i][0]} ×{q}</span>
              <span className="flex items-center gap-2"><b>{taka(ITEMS[i][2] * q)}</b><button aria-label={`Remove one ${ITEMS[i][1]}`} onClick={() => less(i)} className="grid h-6 w-6 place-items-center rounded-full" style={{ background: "#0001" }}>−</button></span>
            </div>))}
          <div className="mb-3 mt-1 flex items-end justify-between"><span className="text-sm">Total</span><b className="text-3xl" style={{ color: G }}><Num v={total} /></b></div>
          <div className="mb-3 flex gap-2">{["Cash", "bKash", "Due"].map((m) => <button key={m} onClick={() => setPay(m)} className="flex-1 rounded-lg border py-1.5 text-sm" style={{ borderColor: pay === m ? METHOD_C[m] : "#0002", background: pay === m ? BG : "transparent", color: pay === m ? METHOD_C[m] : INK, fontWeight: pay === m ? 600 : 400 }}>{m === "Due" ? "On due" : m}</button>)}</div>
          {pay === "Due" && (
            <div className="mb-3"><p className="mb-1.5 text-xs opacity-60">Whose বাকি is it?</p>
              <div className="flex flex-wrap gap-1.5">{CUSTOMERS.map((c) => <button key={c} onClick={() => setWho(c)} className="rounded-full border px-3 py-1 text-xs" style={{ borderColor: who === c ? RED : "#0002", color: who === c ? RED : INK, fontWeight: who === c ? 600 : 400 }}>{c}</button>)}</div></div>)}
          <button disabled={blocked} onClick={finish} className="w-full rounded-lg py-3 font-semibold text-white disabled:opacity-40" style={{ background: G }}>{pay === "Due" && count && !who ? "Choose a customer" : "Complete sale"}</button>
          <AnimatePresence>{done && <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 text-center text-xs" style={{ color: G }}>Bill #{done} generated. Ready for the next customer.</motion.p>}</AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function Stage({ a, shelf, invited, sold, total, low }: { a: number; shelf: number[]; invited: boolean; sold: number; total: number; low: boolean }) {
  return (
    <div className="relative h-75 w-full max-w-65 shrink-0 overflow-hidden rounded-3xl" style={{ background: a === 1 ? "#F8EBCB" : GT }}>
      <svg viewBox="0 0 260 300" className="absolute inset-0 h-full w-full">
        <rect y="262" width="260" height="38" fill="#0001" />
        {a === 0 && <>
          {[78, 140].map((p) => <rect key={p} x="18" y={p} width="224" height="7" rx="3" fill={GD} />)}
          {shelf.map((i, k) => <motion.g key={i} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 18 }} style={{ transformBox: "fill-box", transformOrigin: "center" }}><Jar x={28 + (k % 3) * 70} y={k < 3 ? 20 : 82} i={i} /></motion.g>)}
          <g transform="translate(34 138) scale(.8)"><PersonArt who="owner" wave /></g>
          <AnimatePresence>{invited && <motion.g key="k" initial={{ x: 90, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 120, damping: 16 }}><g transform="translate(148 138) scale(.8)"><PersonArt who="staff" wave /></g><g transform="translate(150 118)"><rect width="84" height="20" rx="10" fill="#fff" /><text x="42" y="14" textAnchor="middle" fontSize="10" fontWeight="600" fill={G}>Karim joined</text></g></motion.g>}</AnimatePresence>
        </>}
        {a === 1 && <>
          <rect y="236" width="260" height="64" fill={G} /><rect y="230" width="260" height="8" fill="#8A6A45" />
          <g transform="translate(132 96)"><PersonArt who={invited ? "staff" : "owner"} phone /></g>
          <motion.g key={sold} initial={{ x: 120, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.8, ease: "easeOut" }}><g transform="translate(14 150) scale(.8)"><CustomerArt k={sold} walking={false} bag={false} /></g></motion.g>
          <g transform="translate(18 20)">{["Cash", "bKash", "On due"].map((t, k) => <g key={t} transform={`translate(${k * 76} 0)`}><rect width="68" height="26" rx="13" fill="#fff" /><text x="34" y="18" textAnchor="middle" fontSize="12" fontWeight="600" fill={[G, SAF, RED][k]}>{t}</text></g>)}</g>
        </>}
        {a === 2 && <>
          <g transform="translate(80 100)"><PersonArt who="owner" phone /></g>
          <g transform="translate(40 26)"><rect width="180" height="44" rx="14" fill="#fff" /><circle cx="20" cy="22" r="5" fill={G} /><text x="34" y="28" fontSize="16" fontWeight="800" fill={INK}>Live · {taka(total)}</text></g>
          {low && <g transform="translate(60 78)"><rect width="140" height="22" rx="11" fill={RED} /><text x="70" y="15" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fff">Low stock alert</text></g>}
        </>}
      </svg>
      <p className="absolute bottom-3 left-4 text-xs font-semibold opacity-70">{a === 0 ? "Rahima sets up the shop" : a === 1 ? (invited ? "Karim, at the counter" : "Rahima, at the counter") : "Rahima, from home"}</p>
    </div>
  );
}

function How() {
  const [a, setA] = useState(0);
  const [shelf, setShelf] = useState<number[]>([0, 1, 2]);
  const [invited, setInvited] = useState(false);
  const [stock, setStock] = useState<number[]>(START_STOCK);
  const [sales, setSales] = useState<Sale[]>([]);
  const revenue = sales.reduce((s, x) => s + x.amt, 0);
  const by = (m: string) => sales.filter((s) => s.method === m).reduce((t, s) => t + s.amt, 0);
  const dues = CUSTOMERS.map((c) => [c, sales.filter((s) => s.cust === c).reduce((t, s) => t + s.amt, 0)] as [string, number]).filter((d) => d[1] > 0);
  const low = shelf.filter((i) => stock[i] <= 5);
  const sell = (s: Sale) => { setSales((x) => [s, ...x]); setStock((st) => st.map((v, i) => v - (s.lines.find((l) => l[0] === i)?.[1] || 0))); };
  return (
    <Section>
      <Kicker>How Dokan works</Kicker>
      <h2 className="max-w-3xl" style={H2}>Up and running in three steps.</h2>
      <div role="tablist" className="mt-10 grid gap-3 md:grid-cols-3">
        {STEPS.map(([t], i) => (
          <button key={t} role="tab" aria-selected={a === i} onClick={() => setA(i)} className="relative rounded-2xl p-4 text-left focus-visible:outline" style={{ background: a === i ? "transparent" : "#fff" }}>
            {a === i && <motion.span layoutId="hw" className="absolute inset-0 rounded-2xl" style={{ background: G }} transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
            <span className="relative flex items-center gap-3" style={{ color: a === i ? "#fff" : INK }}>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold" style={{ background: a === i ? SAF : GT, color: a === i ? GD : G }}>{i + 1}</span><span className="font-semibold">{t}</span>
            </span>
          </button>))}
      </div>
      <div className="mt-6 rounded-4xl p-5 md:p-8" style={{ background: GD, color: "#fff" }}>
        <div className="flex flex-col gap-8 md:flex-row">
          <Stage a={a} shelf={shelf} invited={invited} sold={sales.length} total={revenue} low={low.length > 0} />
          <div className="min-w-0 flex-1">
            <p className="mb-5 max-w-xl text-lg opacity-85">{STEPS[a][1]}</p>
            <AnimatePresence mode="wait">
              <motion.div key={a} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22 }} style={{ color: INK }}>
                {a === 0 && (
                  <div className="rounded-2xl p-5" style={{ background: BG }}>
                    <p className="mb-3 text-sm font-semibold opacity-70">Tap to put products on your shelf ({shelf.length} on the shelf)</p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {ITEMS.map(([b, e, p, u], i) => { const on = shelf.includes(i); return (
                        <button key={e} role="checkbox" aria-checked={on} onClick={() => setShelf((s) => (on ? s.filter((x) => x !== i) : [...s, i].sort((x, y) => x - y)))} className="relative rounded-xl border bg-white p-3 text-left transition-colors focus-visible:outline" style={{ borderColor: on ? G : "#0002", background: on ? GT : "#fff" }}>
                          <p className="font-semibold" style={bangla}>{b}</p><p className="text-xs opacity-60">{e}</p><p className="mt-1 text-sm font-semibold" style={{ color: G }}>৳{p}/{u}</p>
                          <AnimatePresence>{on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full text-xs text-white" style={{ background: G }}>✓</motion.span>}</AnimatePresence>
                        </button>); })}
                    </div>
                    <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-white p-4">
                      <div><p className="font-semibold">Invite your staff</p><p className="text-sm opacity-60">Karim sells from his own phone. Cost price stays hidden.</p></div>
                      <button onClick={() => setInvited(!invited)} className="shrink-0 rounded-lg px-4 py-2 font-semibold" style={{ background: invited ? GT : G, color: invited ? G : "#fff" }}>{invited ? "Karim invited ✓" : "Invite Karim"}</button>
                    </div>
                  </div>)}
                {a === 1 && (<>
                  {!invited && <p className="mb-3 rounded-xl bg-white/90 px-4 py-3 text-sm">You are selling as the owner. <button onClick={() => setA(0)} className="font-semibold underline" style={{ color: G }}>Invite Karim in step 1</button> to sell as staff.</p>}
                  <Till shelf={shelf} stock={stock} invited={invited} nextId={1001 + sales.length} onSale={sell} />
                </>)}
                {a === 2 && (
                  <div className="rounded-2xl p-5" style={{ background: BG }}>
                    <div className="flex items-center justify-between"><p className="font-semibold">Your sales today</p><span className="flex items-center gap-1.5 text-sm" style={{ color: G }}><motion.i className="h-2 w-2 rounded-full" style={{ background: G }} animate={{ opacity: [1, 0.2, 1] }} transition={{ repeat: Infinity, duration: 1.6 }} />Live</span></div>
                    <p className="mt-1 text-4xl font-extrabold" style={{ color: G }}><Num v={revenue} /></p>
                    <p className="text-sm opacity-60">{sales.length} {sales.length === 1 ? "sale" : "sales"}</p>
                    <div className="mt-4 flex h-3 overflow-hidden rounded-full" style={{ background: "#0001" }}>
                      {Object.keys(METHOD_C).map((m) => <motion.div key={m} style={{ background: METHOD_C[m] }} animate={{ width: revenue ? `${(by(m) / revenue) * 100}%` : 0 }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />)}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-5 text-sm opacity-75">{Object.keys(METHOD_C).map((m) => <span key={m}>{m === "Due" ? "On due" : m} {taka(by(m))}</span>)}</div>
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl bg-white p-3"><p className="mb-1 text-sm font-semibold">Running low</p>
                        {low.length === 0 ? <p className="text-sm opacity-60">Nothing is low right now.</p> : low.map((i) => <p key={i} className="flex justify-between text-sm"><span style={bangla}>{ITEMS[i][0]}</span><b style={{ color: stock[i] <= 0 ? RED : "#8a5a00" }}>{stock[i] <= 0 ? "Out" : `${stock[i]} left`}</b></p>)}</div>
                      <div className="rounded-xl bg-white p-3"><p className="mb-1 text-sm font-semibold">Due book</p>
                        {dues.length === 0 ? <p className="text-sm opacity-60">No one owes anything yet.</p> : dues.map(([c, v]) => <p key={c} className="flex justify-between text-sm"><span>{c}</span><b style={{ color: RED }}>{taka(v)}</b></p>)}</div>
                    </div>
                    <p className="mb-1 mt-5 text-sm font-semibold">Recent activity</p>
                    {sales.length === 0 ? (
                      <p className="rounded-xl bg-white p-4 text-sm opacity-80">No sales yet. <button onClick={() => setA(1)} className="font-semibold underline" style={{ color: G }}>Ring one up in step 2</button> and watch it land here.</p>
                    ) : (
                      <AnimatePresence initial={false}>{sales.slice(0, 4).map((s) => (
                        <motion.div key={s.id} layout initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} className="border-t py-2.5 text-sm" style={{ borderColor: "#0001" }}>
                          <span className="mr-2 text-xs opacity-50">{s.time}</span><span style={bangla}>{s.by} sold {s.items} — {taka(s.amt)} ({s.method === "Due" ? `on due, ${s.cust}` : s.method.toLowerCase()})</span>
                        </motion.div>))}</AnimatePresence>)}
                  </div>)}
              </motion.div>
            </AnimatePresence>
            <div className="mt-5 flex justify-between">
              <button disabled={a === 0} onClick={() => setA(a - 1)} className="rounded-lg border border-white/30 px-5 py-2 disabled:opacity-30">Back</button>
              <button disabled={a === 2} onClick={() => setA(a + 1)} className="rounded-lg px-5 py-2 font-semibold disabled:opacity-30" style={{ background: SAF, color: GD }}>Next</button>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ---------- Modules ---------- */
function Switch({ on, set }: { on: boolean; set: () => void }) {
  return <button role="switch" aria-checked={on} onClick={set} className="relative h-7 w-12 shrink-0 rounded-full transition-colors" style={{ background: on ? G : "#0003" }}><motion.span layout className="absolute top-1 h-5 w-5 rounded-full bg-white" style={{ left: on ? 24 : 4 }} transition={{ type: "spring", stiffness: 500, damping: 32 }} /></button>;
}
function Modules() {
  const keys = Object.keys(MODULES);
  const [k, setK] = useState("Inventory");
  const [tg, setTg] = useState<boolean[]>([true, true, true, true]);
  const m = MODULES[k];
  const tone = (v: string) => (v === "Out of stock" || v === "overdue" ? RED : v === "Low" ? "#8a5a00" : G);
  return (
    <Section bg="#fff">
      <Kicker>What is included</Kicker>
      <h2 className="max-w-3xl" style={H2}>Everything the shop actually runs on.</h2>
      <div role="tablist" className="mt-10 flex flex-wrap gap-2">
        {keys.map((x) => (
          <button key={x} role="tab" aria-selected={x === k} onClick={() => setK(x)} className="relative rounded-full px-5 py-2 focus-visible:outline">
            {x === k && <motion.span layoutId="mod" className="absolute inset-0 rounded-full" style={{ background: G }} transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="relative" style={{ color: x === k ? "#fff" : INK }}>{x}</span>
          </button>))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={k} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="mt-8 overflow-x-auto">
          <p className="mb-5 text-xl">{m.line}</p>
          {m.toggles ? m.toggles.map(([t, d], i) => (
            <div key={t} className="flex items-center justify-between gap-6 border-t py-4" style={{ borderColor: "#0001" }}>
              <div><p className="font-semibold">{t}</p><p className="text-sm opacity-60">{d}</p></div>
              <Switch on={tg[i]} set={() => setTg((s) => s.map((v, j) => (j === i ? !v : v)))} />
            </div>)) : (
            <table className="w-full min-w-130 text-left">
              <thead><tr className="border-b text-sm opacity-60" style={{ borderColor: "#0002" }}>{m.head!.map((h, hi) => <th key={hi} className="py-2 font-normal">{h}</th>)}</tr></thead>
              <tbody>{m.rows!.map((r, i) => <tr key={i} className="border-b" style={{ borderColor: "#0001" }}>{r.map((c, j) => <td key={j} className="py-3.5 pr-4" style={{ ...(j === 0 ? bangla : {}), color: j >= 2 ? tone(c) : INK, fontWeight: j === 0 ? 600 : 400 }}>{c}</td>)}</tr>)}</tbody>
            </table>)}
        </motion.div>
      </AnimatePresence>
      <div className="mt-16 grid gap-8 md:grid-cols-3">
        {[["Sell by weight or by piece", "Ring up 2 kg চাল or a single packet. The till handles both cleanly."], ["Purchase and restock logging", "Record what came in and at what cost, so profit is real, not a guess."], ["Works from a phone or a laptop", "Staff on the counter, you at home. The same shop, always in sync."]].map(([t, d]) => (
          <div key={t} className="border-t-4 pt-4" style={{ borderColor: G }}><h3 className="font-semibold">{t}</h3><p className="mt-2 opacity-70" style={bangla}>{d}</p></div>))}
      </div>
    </Section>
  );
}

/* =====================================================================================
   LOCAL, NOT CLOUD  (redesigned v2)
   One street at night, two shops, one outage. Cut the line, then serve a customer in each.
   No dashboard chrome: the story lives in the scene, in the same drawing language as the hero.
   ===================================================================================== */
type Mood = "wait" | "happy" | "angry";
type Shop = { k: number; mood: Mood; sales: number[]; lost: number; walked: number };
const FRESH: Shop = { k: 0, mood: "wait", sales: [], lost: 0, walked: 0 };
const orderOf = (k: number) => WANTS[k % WANTS.length];
const billOf = (k: number) => orderOf(k).reduce((s, [i, q]) => s + ITEMS[i][2] * q, 0);
const sumOf = (a: number[]) => a.reduce((s, x) => s + x, 0);

/* Wire geometry (scene units). a = start, c = control point, b = end */
const W_CLOUD = { a: [175, 70], c: [250, 92], b: [318, 66], mid: [248, 80] };
const W_DOKAN = { a: [515, 70], c: [440, 92], b: [392, 66], mid: [447, 80] };
const W_PHONE = { a: [398, 50], c: [650, 0], b: [864, 214], mid: [640, 66] };
const qpath = (w: { a: number[]; c: number[]; b: number[] }) => `M${w.a[0]} ${w.a[1]} Q${w.c[0]} ${w.c[1]} ${w.b[0]} ${w.b[1]}`;
const quad = (a: number[], c: number[], b: number[], t: number) => [
  (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
  (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
];

function Wire({ w, net }: { w: { a: number[]; c: number[]; b: number[]; mid: number[] }; net: boolean }) {
  return (
    <g>
      <path d={qpath(w)} fill="none" stroke={net ? SAF : "#ffffff55"} strokeWidth="2.5" strokeLinecap="round" strokeDasharray={net ? undefined : "5 9"} />
      {!net && (
        <g transform={`translate(${w.mid[0]} ${w.mid[1]})`}>
          <circle r="9" fill={RED} /><path d="M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}
/* Little coins of data travelling along a wire */
function Packets({ a, c, b, delay = 0 }: { a: number[]; c: number[]; b: number[]; delay?: number }) {
  const pts = [0, 0.25, 0.5, 0.75, 1].map((t) => quad(a, c, b, t));
  return (
    <>
      {[0, 1, 2].map((k) => (
        <motion.circle key={k} r="5" fill="#fff" stroke={SAF} strokeWidth="2" initial={{ cx: a[0], cy: a[1], opacity: 0 }}
          animate={{ cx: pts.map((p) => p[0]), cy: pts.map((p) => p[1]), opacity: [0, 1, 1, 1, 0] }}
          transition={{ duration: 1.1, delay: delay + k * 0.2, ease: "linear" }} />
      ))}
    </>
  );
}

/* A customer drawn straight into the scene, with a face that can turn */
function ShopperG({ k, mood }: { k: number; mood: Mood }) {
  const c = CUST[k % CUST.length];
  const reduce = useReducedMotion();
  const target =
    reduce ? { x: 0, opacity: 1 }
    : mood === "angry" ? { x: [0, 0, -90], opacity: [1, 1, 0] }
    : mood === "happy" ? { x: 0, opacity: 1, y: [0, -9, 0] }
    : { x: 0, opacity: 1, y: 0 };
  return (
    <motion.g initial={reduce ? false : { x: -50, opacity: 0 }} animate={target}
      transition={mood === "angry" ? { duration: 2, times: [0, 0.45, 1], ease: "easeIn" } : { duration: 0.55, ease: "easeOut" }}>
      <ellipse cx="50" cy="192" rx="42" ry="4" fill="#000" opacity=".22" />
      <CustomerArt k={k} walking={false} bag={mood === "happy"} />
      {mood === "angry" && (
        <g>
          <rect x="40" y="74.5" width="20" height="10" fill={c.skin} />
          <path d="M42 83 Q50 76 58 83" stroke="#2A1C16" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M35 57 L46 61.5 M65 57 L54 61.5" stroke="#2A1C16" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}
    </motion.g>
  );
}

/* One shopfront, drawn in local coordinates 0..310. Dokan is warm and lit; the other is a plain cloud-app shop. */
function ShopFront({ x, kind, net, shop, onSell, nudge }: { x: number; kind: "cloud" | "dokan"; net: boolean; shop: Shop; onSell: () => void; nudge: boolean }) {
  const dk = kind === "dokan";
  const reduce = useReducedMotion();
  const total = billOf(shop.k);
  const order = orderOf(shop.k);
  const sold = sumOf(shop.sales);
  const down = !dk && !net;
  const bad = shop.mood === "angry" || down;
  const ink = dk ? G : "#56636A";
  const stripe = dk ? [SAF, BG] : ["#8A9A98", "#DDE4E2"];
  const status = shop.mood === "happy" ? (dk && !net ? "Saved here ✓" : "Saved ✓") : shop.mood === "angry" ? "Failed" : down ? "No server" : "Tap to sell";
  const ready = shop.mood === "wait";
  const act = () => onSell();
  return (
    <g transform={`translate(${x} 0)`}>
      {/* building */}
      <rect y="130" width="310" height="340" rx="8" fill={dk ? BG : "#C5CFCD"} />
      <rect x="24" y="176" width="262" height="224" fill={dk ? "#EDE6D3" : "#CBD3D1"} />
      {dk && Array.from({ length: 8 }).map((_, k) => <line key={k} x1={24 + k * 34} x2={24 + k * 34} y1="186" y2="394" stroke="#D9D0B8" />)}
      <rect x="24" y="252" width="262" height="6" fill={dk ? GD : "#56636A"} />
      {[0, 1, 2, 3].map((k) => <g key={k} opacity={dk ? 1 : 0.65} transform={`translate(${40 + k * 34} 222) scale(.5)`}><Jar x={0} y={0} i={k} /></g>)}
      {/* awning */}
      {Array.from({ length: 10 }).map((_, k) => <g key={k}><rect x={k * 31} y="134" width="31" height="30" fill={stripe[k % 2]} /><path d={`M${k * 31} 164 a15.5 15.5 0 0 0 31 0Z`} fill={stripe[k % 2]} /></g>)}
      <rect x="-6" y="122" width="322" height="12" rx="4" fill={dk ? GD : "#3B4A4A"} />
      {/* sign */}
      <rect x="40" y="70" width="230" height="52" rx="12" fill={ink} stroke={dk ? GD : "#3B4A4A"} strokeWidth="3" />
      <text x="155" y="105" textAnchor="middle" fontSize="25" fontWeight="600" fill="#fff" style={bangla}>{dk ? "রহিম স্টোর" : "ক্লাউড স্টোর"}</text>
      {/* a paper sign taped to the glass once the line is cut */}
      <AnimatePresence>
        {!net && (
          <g transform={dk ? "translate(166 188) rotate(-3)" : "translate(180 188) rotate(4)"}>
            <motion.g initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.25 }} style={{ transformBox: "fill-box", transformOrigin: "top center" }}>
              <rect width={dk ? 118 : 100} height="52" rx="2" fill="#FFF3C4" stroke="#0002" />
              <rect x={dk ? 49 : 40} y="-4" width="20" height="9" fill="#ffffffaa" />
              {dk
                ? <><text x="59" y="22" textAnchor="middle" fontSize="12" fontWeight="600" fill="#6b4a00" style={bangla}>ইন্টারনেট নেই</text><text x="59" y="42" textAnchor="middle" fontSize="15" fontWeight="600" fill={G} style={bangla}>বিক্রি চলছে</text></>
                : <><text x="50" y="25" textAnchor="middle" fontSize="15" fontWeight="600" fill={RED} style={bangla}>সার্ভার নেই</text><text x="50" y="42" textAnchor="middle" fontSize="11" fill="#6b4a00">Sorry, no server</text></>}
            </motion.g>
          </g>
        )}
      </AnimatePresence>
      {/* shopkeeper behind the counter */}
      <g transform="translate(212 296) scale(.55)"><PersonArt who="staff" /></g>
      {/* counter */}
      <rect x="24" y="400" width="262" height="70" fill={ink} />
      {[0, 1, 2].map((k) => <rect key={k} x={32 + k * 86} y="446" width="78" height="18" rx="3" fill="none" stroke="#ffffff30" strokeWidth="1.5" />)}
      <rect x="20" y="392" width="270" height="9" rx="2" fill={dk ? "#8A6A45" : "#6F7777"} />
      {/* the till: tap to ring up the customer's order */}
      <g transform="translate(112 330)" role="button" tabIndex={0} aria-label={`Ring up ${taka(total)} at ${dk ? "Rahim Store" : "the cloud-only store"}`}
        onClick={act} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } }} style={{ cursor: ready ? "pointer" : "default", outline: "none" }}>
        {nudge && !reduce && <motion.rect x="-6" y="-6" width="104" height="82" rx="12" fill="none" stroke={SAF} strokeWidth="2.5" animate={{ opacity: [1, 0, 1], scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 1.6 }} style={{ transformBox: "fill-box", transformOrigin: "center" }} />}
        <rect x="38" y="60" width="16" height="6" fill={INK} />
        <rect width="92" height="62" rx="7" fill={INK} />
        <rect x="5" y="5" width="82" height="52" rx="4" fill={bad ? "#F6DCD7" : dk ? GT : "#E4E8EA"} />
        <rect x="5" y="5" width="82" height="14" rx="4" fill={bad ? RED : ink} />
        <text x="11" y="15.5" fontSize="8.5" fontWeight="600" fill="#fff">New sale</text>
        <text x="46" y="38" textAnchor="middle" fontSize="17" fontWeight="800" fill={bad ? RED : ink}>{taka(total)}</text>
        <text x="46" y="51" textAnchor="middle" fontSize="8" fontWeight="600" fill={bad ? RED : ink}>{status}</text>
      </g>
      {/* chalkboard on the counter front: the honest scoreboard */}
      <rect x="148" y="410" width="132" height="52" rx="4" fill="#1E2B29" stroke="#8A6A45" strokeWidth="3" />
      <text x="158" y="432" fontSize="13" fontWeight="600" fill="#ffffffdd">Sold {taka(sold)}</text>
      <text x="158" y="452" fontSize="13" fontWeight="600" fill={shop.lost ? "#FF9C8A" : "#ffffff80"}>Lost {taka(shop.lost)}</text>
      {/* the customer, and what they say */}
      <g transform="translate(30 334) scale(.82)"><ShopperG key={shop.k} k={shop.k} mood={shop.mood} /></g>
      <AnimatePresence mode="wait">
        <motion.g key={shop.k + shop.mood} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <g transform="translate(8 274)">
            <rect width="172" height="52" rx="12" fill="#fff" /><path d="M55 52 l8 12 l8 -12Z" fill="#fff" />
            {shop.mood === "wait" && <><text x="12" y="18" fontSize="10" fill={INK} opacity=".6">I need</text><text x="12" y="38" fontSize="12.5" fontWeight="600" fill={INK} style={bangla}>{order.map(([i, q]) => `${SHORT[i]} ×${q}`).join(" · ")}</text></>}
            {shop.mood === "happy" && <text x="86" y="34" textAnchor="middle" fontSize="19" fontWeight="600" fill={G} style={bangla}>ধন্যবাদ!</text>}
            {shop.mood === "angry" && <><text x="12" y="23" fontSize="13" fontWeight="600" fill={RED}>No connection?</text><text x="12" y="41" fontSize="12.5" fill={INK}>I’ll go next door.</text></>}
          </g>
        </motion.g>
      </AnimatePresence>
    </g>
  );
}

function Local() {
  const reduce = useReducedMotion();
  const [net, setNet] = useState(true);
  const [cloud, setCloud] = useState<Shop>(FRESH);
  const [dokan, setDokan] = useState<Shop>(FRESH);
  const [synced, setSynced] = useState(0);
  const [offTries, setOffTries] = useState(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const sell = (which: "cloud" | "dokan") => {
    const shop = which === "cloud" ? cloud : dokan;
    const set = which === "cloud" ? setCloud : setDokan;
    if (shop.mood !== "wait") return;
    const amt = billOf(shop.k);
    const ok = which === "dokan" || net;
    if (!net) setOffTries((n) => n + 1);
    set((p) => ok ? { ...p, mood: "happy", sales: [...p.sales, amt] } : { ...p, mood: "angry", lost: p.lost + amt, walked: p.walked + 1 });
    const wait = reduce ? 500 : ok ? 1800 : 2300;
    timers.current.push(window.setTimeout(() => set((p) => ({ ...p, k: p.k + 1, mood: "wait" })), wait));
  };

  /* Dokan quietly catches Rahima's phone up when the net returns */
  const pending = dokan.sales.length - synced;
  const flying = net && pending > 0;
  useEffect(() => {
    if (!flying) return undefined;
    const t = setTimeout(() => setSynced(dokan.sales.length), reduce ? 200 : 2200);
    return () => clearTimeout(t);
  }, [flying, dokan.sales.length, reduce]);

  const reset = () => {
    timers.current.forEach(clearTimeout); timers.current = [];
    setNet(true); setCloud(FRESH); setDokan(FRESH); setSynced(0); setOffTries(0);
  };

  /* 0 cut the line, 1 serve both, 2 bring it back, 3 done */
  const stage = !net ? (offTries > 0 ? 2 : 1) : offTries > 0 ? 3 : 0;
  const lines = [
    "A load-shedding evening. The line is about to drop. Cut the internet.",
    "Two customers, the same kind of order. Tap each till to serve them.",
    `Same outage. One shop lost ${taka(cloud.lost)}. Rahima’s kept ${taka(sumOf(dokan.sales))}. Now bring the internet back.`,
    `Back online. Rahima’s phone now knows about every sale. The other shop’s ${taka(cloud.lost)} walked out the door.`,
  ];

  const syncedSum = sumOf(dokan.sales.slice(0, synced));
  const s = (n: number) => `${n} ${n === 1 ? "sale" : "sales"}`;
  const r1 = !net ? "Waiting for the net" : pending > 0 ? "Catching up…" : `Live · ${taka(syncedSum)}`;
  const r2 = !net ? (pending > 0 ? `${s(pending)} safe at the shop` : "The shop is still selling") : pending > 0 ? "Sales are on the way" : synced ? `${s(synced)} today` : "Waiting for the first sale";

  return (
    <Section bg={GD} color="#fff">
      <Kicker color="#F3C46B">Local, not cloud</Kicker>
      <h2 className="max-w-3xl" style={H2}>The internet went out. The sale did not.</h2>
      <p className="mt-6 max-w-xl text-lg leading-relaxed opacity-80">
        Most shop apps keep your sales on a server far away, so no internet means no sale. Dokan keeps them on the computer at your counter, and tells your phone when the net is back.
      </p>

      <div className="-mx-6 mt-12 overflow-x-auto px-6 md:mx-0 md:px-0">
        <svg viewBox="0 0 1000 540" className="w-full min-w-205 select-none" role="group" aria-label="Two shops on one street. When the internet is cut, the cloud-only shop cannot sell and Rahima's shop keeps selling.">
          <defs><clipPath id="local-stage"><rect width="1000" height="540" rx="28" /></clipPath></defs>
          <g clipPath="url(#local-stage)">
            <rect width="1000" height="540" fill="#083A35" />
            <rect y="470" width="1000" height="70" fill="#062B27" />
            {Array.from({ length: 17 }).map((_, k) => <line key={k} x1={k * 64 + 32} x2={k * 64} y1="470" y2="540" stroke="#0C4F48" strokeWidth="2" />)}

            {/* wires first, so the shops hang from them */}
            <Wire w={W_CLOUD} net={net} /><Wire w={W_DOKAN} net={net} /><Wire w={W_PHONE} net={net} />
            {flying && !reduce && <g key={dokan.sales.length}><Packets a={W_DOKAN.a} c={W_DOKAN.c} b={W_DOKAN.b} /><Packets a={W_PHONE.a} c={W_PHONE.c} b={W_PHONE.b} delay={0.9} /></g>}

            <ShopFront x={20} kind="cloud" net={net} shop={cloud} onSell={() => sell("cloud")} nudge={stage === 1 && cloud.mood === "wait"} />
            <ShopFront x={360} kind="dokan" net={net} shop={dokan} onSell={() => sell("dokan")} nudge={stage === 1 && dokan.mood === "wait"} />

            {/* the internet: tap it to cut the line */}
            <g role="button" tabIndex={0} aria-label={net ? "Cut the internet" : "Bring the internet back"} onClick={() => setNet(!net)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setNet(!net); } }} style={{ cursor: "pointer", outline: "none" }}>
              {stage === 0 && !reduce && <motion.ellipse cx="353" cy="40" rx="68" ry="38" fill="none" stroke={SAF} strokeWidth="2.5" animate={{ opacity: [1, 0, 1], scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 1.8 }} style={{ transformBox: "fill-box", transformOrigin: "center" }} />}
              <g transform="translate(290 4) scale(1.2)">
                <motion.path d="M20 56 a20 20 0 0 1 4-38 a28 28 0 0 1 52-6 a22 22 0 0 1 12 44Z" animate={{ fill: net ? "#fff" : "#7F9A95" }} />
                <text x="54" y="44" textAnchor="middle" fontSize="12" fontWeight="600" fill={GD}>Internet</text>
                {!net && <path d="M10 62 L96 4" stroke={RED} strokeWidth="4" strokeLinecap="round" />}
              </g>
            </g>

            {/* Rahima outside, watching her phone */}
            <g transform="translate(800 290)"><PersonArt who="owner" phone /></g>
            <g transform="translate(776 214)">
              <rect width="176" height="58" rx="12" fill="#fff" /><path d="M80 58 l8 12 l8 -12Z" fill="#fff" />
              <circle cx="16" cy="21" r="5" fill={net && pending === 0 ? G : SAF} />
              <text x="28" y="26" fontSize="13" fontWeight="600" fill={INK}>{r1}</text>
              <text x="14" y="46" fontSize="10.5" fill={INK} opacity=".65">{r2}</text>
            </g>
          </g>
        </svg>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-4">
        <AnimatePresence mode="wait">
          <motion.p key={stage} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="max-w-2xl text-xl leading-snug" aria-live="polite">{lines[stage]}</motion.p>
        </AnimatePresence>
        <div className="flex items-center gap-6">
          {(offTries > 0 || cloud.sales.length + dokan.sales.length > 0) && <button onClick={reset} className="text-sm underline opacity-70 focus-visible:outline">Start again</button>}
          <button onClick={() => setNet(!net)} className="rounded-lg px-6 py-3 font-semibold focus-visible:outline-2" style={{ background: SAF, color: GD }}>{net ? "Cut the internet" : "Bring the internet back"}</button>
        </div>
      </div>

      <p className="mt-12 max-w-xl text-lg opacity-70">Your sales, costs and dues live on your own computer, not on someone else’s server.</p>
    </Section>
  );
}

/* ---------- Set up your shop: paint the sign, roll up the shutter ---------- */
const STAGE_W = 640, STAGE_H = 480;
const HOLE_H = [224, 224, 1, 146];
/* [x, y, scale] for the owner outside and the keeper inside, per shop type */
const POS = [
  { o: [548, 258, 0.78], k: [372, 176, 0.78] },
  { o: [578, 292, 0.6], k: [150, 176, 0.78] },
  { o: [540, 252, 0.8], k: [346, 182, 0.62] },
  { o: [552, 280, 0.66], k: [296, 254, 0.75] },
] as const;

type Grab = { down: (e: RPE<SVGRectElement>) => void; move: (e: RPE<SVGRectElement>) => void; up: () => void };
type SceneP = { p: MotionValue<number>; open: boolean; grab: Grab; hint: boolean; keeper: ReactNode };

/* Drag the shutter with a finger or mouse. A plain tap toggles it. */
function useGrab(open: MotionValue<number>, svg: RefObject<SVGSVGElement | null>, h: number, reduce: boolean): Grab {
  const st = useRef<{ y: number; o: number; moved: boolean } | null>(null);
  return {
    down: (e) => { e.currentTarget.setPointerCapture(e.pointerId); st.current = { y: e.clientY, o: open.get(), moved: false }; },
    move: (e) => {
      const s = st.current; if (!s || !svg.current) return;
      if (Math.abs(e.clientY - s.y) > 4) s.moved = true;
      const k = svg.current.getBoundingClientRect().height / STAGE_H;
      open.set(Math.min(1, Math.max(0, s.o + (s.y - e.clientY) / k / h)));
    },
    up: () => {
      const s = st.current; st.current = null; if (!s) return;
      const to = !s.moved ? (s.o > 0.5 ? 0 : 1) : open.get() > 0.5 ? 1 : 0;
      if (reduce) open.set(to); else animate(open, to, { duration: 0.5, ease: [0.6, 0, 0.2, 1] });
    },
  };
}

const Awning = ({ x, y, w, n }: { x: number; y: number; w: number; n: number }) => {
  const s = w / n;
  return (
    <g>{Array.from({ length: n }).map((_, k) => { const c = k % 2 ? BG : SAF; return <g key={k}><rect x={x + k * s} y={y} width={s + 0.5} height="34" fill={c} /><path d={`M${x + k * s} ${y + 34} a${s / 2} ${s / 2} 0 0 0 ${s} 0Z`} fill={c} /></g>; })}</g>
  );
};

/* The roll-up door. p is 0 (closed) to 1 (open). */
function RollDoor({ id, x, y, w, h, p, grab, hint }: { id: string; x: number; y: number; w: number; h: number; p: MotionValue<number>; grab: Grab; hint: boolean }) {
  const ty = useTransform(p, (v) => -v * h);
  return (
    <g>
      <clipPath id={id}><rect x={x} y={y} width={w} height={h} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <motion.g style={{ y: ty }}>
          <rect x={x} y={y} width={w} height={h} fill={G} onPointerDown={grab.down} onPointerMove={grab.move} onPointerUp={grab.up} onPointerCancel={grab.up} style={{ cursor: "grab", touchAction: "none" }} />
          {Array.from({ length: Math.ceil(h / 18) }).map((_, k) => <line key={k} x1={x} x2={x + w} y1={y + 18 + k * 18} y2={y + 18 + k * 18} stroke={GD} strokeWidth="2" pointerEvents="none" />)}
          <rect x={x} y={y + h - 6} width={w} height="6" fill={GD} pointerEvents="none" />
          <rect x={x + w / 2 - 22} y={y + h - 32} width="44" height="12" rx="6" fill={SAF} pointerEvents="none" />
        </motion.g>
      </g>
      {hint && <motion.path d={`M${x + w / 2 - 9} ${y + h - 46} l9 -10 l9 10`} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" animate={{ y: [0, -7, 0], opacity: [1, 0.25, 1] }} transition={{ repeat: Infinity, duration: 1.6 }} />}
    </g>
  );
}

/* A little hanging tag that flips between closed and open */
function OpenTag({ x, y, open }: { x: number; y: number; open: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M12 0 V10 M44 0 V10" stroke={GD} strokeWidth="1.5" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.g key={open ? "o" : "c"} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} exit={{ scaleY: 0 }} transition={{ duration: 0.16 }} style={{ transformBox: "fill-box", transformOrigin: "top center" }}>
          <rect y="10" width="56" height="26" rx="6" fill={open ? G : RED} stroke={GD} strokeWidth="1.5" />
          <text x="28" y="28" textAnchor="middle" fontSize="14" fontWeight="600" fill="#fff" style={bangla}>{open ? "খোলা" : "বন্ধ"}</text>
        </motion.g>
      </AnimatePresence>
    </g>
  );
}

const Counter = ({ x, w }: { x: number; w: number }) => (
  <g>
    <rect x={x} y="336" width={w} height="60" fill={G} />
    {Array.from({ length: Math.floor((w - 8) / 82) }).map((_, k) => <rect key={k} x={x + 8 + k * 82} y="348" width="72" height="38" rx="3" fill="none" stroke="#ffffff33" strokeWidth="1.5" />)}
    <rect x={x - 4} y="328" width={w + 8} height="9" rx="2" fill="#8A6A45" /><rect x={x - 4} y="328" width={w + 8} height="2" fill="#A8855B" />
  </g>
);

function SmallShop({ p, grab, hint, keeper, open }: SceneP) {
  return (
    <g>
      <rect x="120" y="100" width="400" height="296" rx="8" fill={BG} />
      <rect x="120" y="106" width="32" height="290" fill="#E8E2D4" /><rect x="488" y="106" width="32" height="290" fill="#E8E2D4" />
      <rect x="112" y="92" width="416" height="14" rx="4" fill={GD} />
      <Awning x={120} y={106} w={400} n={10} />
      <rect x="152" y="172" width="336" height="224" fill="#EDE6D3" />
      {Array.from({ length: 10 }).map((_, k) => <line key={k} x1={186 + k * 34} x2={186 + k * 34} y1="184" y2="328" stroke="#D9D0B8" />)}
      <line x1="320" x2="320" y1="172" y2="190" stroke={INK} strokeWidth="1.5" /><circle cx="320" cy="196" r="24" fill="#FFE9A8" opacity=".3" /><circle cx="320" cy="196" r="6" fill="#FFF3C4" />
      {[232, 292].map((y) => <g key={y}><rect x="152" y={y} width="336" height="7" fill={GD} opacity=".85" /><rect x="152" y={y + 7} width="336" height="3" fill="#000" opacity=".12" /></g>)}
      {[0, 1, 2, 3, 4].map((k) => <g key={k} transform={`translate(${170 + k * 62} 191) scale(.7)`}><Jar x={0} y={0} i={k} /></g>)}
      {[0, 1, 2, 3, 4].map((k) => <g key={k} transform={`translate(${170 + k * 62} 251) scale(.7)`}><Jar x={0} y={0} i={(k + 3) % 6} /></g>)}
      {keeper}
      <Counter x={152} w={336} />
      <rect x="196" y="304" width="22" height="24" rx="5" fill="#fff" opacity=".85" stroke={GD} /><rect x="199" y="300" width="16" height="5" rx="2" fill={GD} />
      <rect x="396" y="296" width="64" height="32" rx="5" fill={GD} /><rect x="402" y="301" width="52" height="20" rx="3" fill={GT} />
      <RollDoor id="door-s" x={152} y={172} w={336} h={224} p={p} grab={grab} hint={hint} />
      <OpenTag x={432} y={156} open={open} />
    </g>
  );
}

function BigShop({ p, grab, hint, keeper, open }: SceneP) {
  const pB = useTransform(p, [0.12, 1], [0, 1]);
  return (
    <g>
      <rect x="70" y="100" width="500" height="296" rx="8" fill={BG} />
      {[70, 306, 540].map((x, k) => <rect key={x} x={x} y="106" width={k === 1 ? 28 : 30} height="290" fill="#E8E2D4" />)}
      <rect x="62" y="92" width="516" height="14" rx="4" fill={GD} />
      <Awning x={70} y={106} w={500} n={12} />
      <rect x="100" y="172" width="206" height="224" fill="#EDE6D3" /><rect x="334" y="172" width="206" height="224" fill="#EDE6D3" />
      {[0, 1, 2].map((k) => <line key={k} x1={100 + (k + 1) * 51} x2={100 + (k + 1) * 51} y1="184" y2="328" stroke="#D9D0B8" />)}
      {/* bay A: shelves and crates */}
      {[240, 290].map((y) => <g key={y}><rect x="100" y={y} width="206" height="7" fill={GD} opacity=".85" /><rect x="100" y={y + 7} width="206" height="3" fill="#000" opacity=".12" /></g>)}
      {[0, 1, 2].map((k) => <g key={k} transform={`translate(${118 + k * 62} 199) scale(.7)`}><Jar x={0} y={0} i={k} /></g>)}
      {[0, 1, 2].map((k) => <rect key={k} x={114 + k * 62} y="254" width="50" height="36" rx="3" fill="#C9A66B" stroke="#8A6A45" strokeWidth="1.5" />)}
      {/* bay B: sacks */}
      {[[348, 284], [402, 284], [456, 284], [375, 240], [429, 240]].map(([x, y], k) => (
        <g key={k}><rect x={x} y={y} width="52" height="44" rx="12" fill="#E8D9B0" stroke="#8A6A45" strokeWidth="1.5" /><path d={`M${x + 16} ${y + 6} h20`} stroke="#8A6A45" strokeWidth="1.5" strokeLinecap="round" /><text x={x + 26} y={y + 30} textAnchor="middle" fontSize="11" fontWeight="600" fill={GD} style={bangla}>{["চাল", "ডাল", "চিনি", "আটা", "লবণ"][k]}</text></g>
      ))}
      {keeper}
      <Counter x={100} w={206} /><Counter x={334} w={206} />
      <RollDoor id="door-b1" x={100} y={172} w={206} h={224} p={p} grab={grab} hint={hint} />
      <RollDoor id="door-b2" x={334} y={172} w={206} h={224} p={pB} grab={grab} hint={false} />
      <OpenTag x={292} y={156} open={open} />
    </g>
  );
}

function Stall({ p, open, keeper }: SceneP) {
  const tarp = useTransform(p, [0, 1], [1, 0.05]);
  const roll = useTransform(p, [0.25, 1], [0, 1]);
  return (
    <g>
      <ellipse cx="320" cy="402" rx="210" ry="8" fill="#000" opacity=".1" />
      <rect x="148" y="176" width="6" height="220" fill={GD} /><rect x="486" y="176" width="6" height="220" fill={GD} />
      <rect x="318" y="96" width="4" height="14" fill={GD} />
      {Array.from({ length: 12 }).map((_, k) => {
        const s = 400 / 12, x0 = 120 + k * s, c = k % 2 ? BG : SAF;
        return <g key={k}><path d={`M320 108 L${x0} 176 L${x0 + s} 176Z`} fill={c} stroke={GD} strokeWidth="1.2" strokeLinejoin="round" /><path d={`M${x0} 176 a${s / 2} ${s / 2} 0 0 0 ${s} 0Z`} fill={c} stroke={GD} strokeWidth="1.2" /></g>;
      })}
      <circle cx="320" cy="106" r="6" fill={SAF} stroke={GD} strokeWidth="1.5" />
      {keeper}
      <rect x="136" y="314" width="368" height="82" fill={G} />
      {[0, 1, 2, 3, 4, 5].map((k) => <line key={k} x1={170 + k * 60} x2={170 + k * 60} y1="318" y2="396" stroke={GD} strokeWidth="2" opacity=".6" />)}
      <rect x="130" y="300" width="380" height="14" rx="3" fill="#8A6A45" /><rect x="130" y="300" width="380" height="3" fill="#A8855B" />
      {[0, 1, 2, 3, 4].map((k) => (
        <g key={k} transform={`translate(${178 + k * 70} 300)`}>
          <motion.g animate={{ scale: open ? 1 : 0.35, opacity: open ? 1 : 0.2 }} transition={{ delay: open ? 0.25 + k * 0.08 : 0, type: "spring", stiffness: 240, damping: 16 }} style={{ transformBox: "fill-box", transformOrigin: "bottom" }}>
            <ellipse cx="0" cy="-10" rx="30" ry="17" fill={JC[k]} stroke={GD} strokeWidth="1.5" />
            <rect x="-34" y="-8" width="68" height="14" rx="5" fill="#C9A66B" stroke="#8A6A45" strokeWidth="1.5" />
            <rect x="-11" y="-5" width="22" height="9" rx="2" fill="#fff" /><text x="0" y="2" textAnchor="middle" fontSize="8" fontWeight="800" fill={RED} style={bangla}>{["৮৪", "১৭২", "১৪৮", "৫৫", "১২২"][k]}</text>
          </motion.g>
        </g>
      ))}
      <motion.path d="M126 314 L514 314 L496 256 L144 256Z" fill={GD} stroke="#0C4F48" strokeWidth="2" style={{ scaleX: tarp, transformBox: "fill-box", transformOrigin: "left center" }} />
      <motion.g style={{ opacity: roll }}><rect x="112" y="252" width="22" height="64" rx="11" fill="#0C4F48" stroke={GD} strokeWidth="2" /><path d="M118 262 v44 M128 262 v44" stroke={GD} strokeWidth="1.5" /></motion.g>
      <OpenTag x={452} y={190} open={open} />
    </g>
  );
}

function Factory({ p, grab, hint, keeper, open }: SceneP) {
  const reduce = useReducedMotion();
  return (
    <g>
      {/* chimney sits behind the roof */}
      <rect x="486" y="64" width="30" height="110" fill={GD} /><rect x="482" y="60" width="38" height="8" rx="2" fill={G} /><rect x="486" y="96" width="30" height="8" fill={SAF} />
      {open && !reduce && [0, 1, 2].map((k) => <motion.circle key={k} cx="501" fill="#fff" initial={{ cy: 54, r: 8, opacity: 0.8, x: 0 }} animate={{ cy: -20, r: 20, opacity: 0, x: 22 }} transition={{ repeat: Infinity, duration: 2.8, delay: k * 0.9, ease: "easeOut" }} />)}
      <rect x="100" y="170" width="440" height="226" fill={BG} />
      {[0, 1, 2, 3].map((k) => <path key={k} d={`M${100 + k * 110} 170 V130 L${210 + k * 110} 170Z`} fill={G} stroke={GD} strokeWidth="1.5" strokeLinejoin="round" />)}
      <rect x="100" y="164" width="440" height="10" fill={GD} />
      {[0, 1, 2, 3, 4].map((k) => <motion.rect key={k} x={126 + k * 80} y="190" width="56" height="38" rx="3" stroke={GD} strokeWidth="2" animate={{ fill: open ? "#FFE9A8" : "#BFE0DA" }} transition={{ duration: 0.8, delay: k * 0.06 }} />)}
      {/* inside the door */}
      <clipPath id="fac-in"><rect x="230" y="250" width="180" height="146" /></clipPath>
      <rect x="230" y="250" width="180" height="146" fill="#EDE6D3" />
      <g clipPath="url(#fac-in)">
        <rect x="230" y="296" width="180" height="6" fill={GD} opacity=".85" />
        {[0, 1, 2, 3].map((k) => <rect key={k} x={242 + k * 40} y="268" width="30" height="28" rx="2" fill="#C9A66B" stroke="#8A6A45" strokeWidth="1.5" />)}
        <rect x="230" y="370" width="180" height="14" fill={GD} />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => <circle key={k} cx={240 + k * 20} cy="377" r="3" fill="#ffffff55" />)}
        {[0, 1, 2].map((k) => <motion.rect key={k} y="348" width="22" height="22" rx="2" fill={SAF} stroke={GD} strokeWidth="1.5" initial={{ x: 226 }} animate={open && !reduce ? { x: [226, 412] } : { x: 244 + k * 56 }} transition={open ? { repeat: Infinity, duration: 3.3, ease: "linear", delay: k * 1.1 } : { duration: 0.3 }} />)}
      </g>
      {keeper}
      <RollDoor id="door-f" x={230} y={250} w={180} h={146} p={p} grab={grab} hint={hint} />
      {/* crates outside */}
      {[[118, 360], [158, 360], [138, 324], [440, 360], [480, 360], [460, 324]].map(([x, y], k) => <g key={k}><rect x={x} y={y} width="36" height="36" rx="2" fill={SAF} stroke={GD} strokeWidth="2" /><path d={`M${x} ${y + 18} h36 M${x + 18} ${y} v36`} stroke={GD} strokeWidth="1.2" opacity=".6" /></g>)}
      <OpenTag x={424} y={262} open={open} />
    </g>
  );
}

const Keeper = ({ t, show }: { t: number; show: boolean }) => {
  const [x, y, s] = POS[t].k;
  return (
    <AnimatePresence>
      {show && (
        <motion.g key="keeper" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 14 }} transition={{ delay: 0.45, type: "spring", stiffness: 140, damping: 18 }}>
          <g transform={`translate(${x} ${y}) scale(${s})`}><PersonArt who="staff" /></g>
        </motion.g>
      )}
    </AnimatePresence>
  );
};

function ShopStage({ t, name, open, everOpen, who, openV, svgRef, grab }: { t: number; name: string; open: boolean; everOpen: boolean; who: "owner" | "staff"; openV: MotionValue<number>; svgRef: RefObject<SVGSVGElement | null>; grab: Grab }) {
  const reduce = useReducedMotion();
  const chars = Array.from(name).length;
  const fs = chars <= 10 ? 30 : chars <= 15 ? 26 : chars <= 20 ? 22 : 19;
  const fit = chars * fs * 0.58 > 262 ? { textLength: 262, lengthAdjust: "spacingAndGlyphs" as const } : {};
  const hint = !everOpen && !open;
  const keeper = <Keeper t={t} show={open && who === "staff"} />;
  const sc: SceneP = { p: openV, open, grab, hint, keeper };
  const [ox, oy, os] = POS[t].o;
  const hx = ox + 50 * os, bx = Math.min(640 - 100, hx - 48);
  return (
    <svg ref={svgRef} viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} className="block w-full select-none" role="img" aria-label={`${TYPES[t][0]} called ${name || "your shop"}, ${open ? "open" : "closed"}`}>
      <defs>
        <linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#EAF5F2" /><stop offset="1" stopColor="#D5E8E3" /></linearGradient>
        <radialGradient id="st-sun"><stop offset="0" stopColor="#FFE9A8" stopOpacity=".95" /><stop offset="1" stopColor="#FFE9A8" stopOpacity="0" /></radialGradient>
        <radialGradient id="st-glow"><stop offset="0" stopColor="#FFE9A8" stopOpacity=".85" /><stop offset="1" stopColor="#FFE9A8" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={STAGE_W} height={STAGE_H} fill="url(#st-sky)" />
      <motion.circle cx="560" cy="64" r="150" fill="url(#st-sun)" animate={{ opacity: open ? 1 : 0 }} transition={{ duration: 1.4 }} />
      <motion.g animate={reduce ? undefined : { x: [0, 28, 0] }} transition={{ repeat: Infinity, duration: 22, ease: "easeInOut" }} opacity=".9">
        <path d="M40 78 a14 14 0 0 1 2-27 a20 20 0 0 1 38-4 a16 16 0 0 1 8 31Z" fill="#fff" /><path d="M520 150 a12 12 0 0 1 2-22 a16 16 0 0 1 30-3 a13 13 0 0 1 6 25Z" fill="#fff" />
      </motion.g>
      {/* street */}
      <rect y="396" width="640" height="28" fill="#CFC8B3" /><rect y="396" width="640" height="3" fill="#B9B198" />
      <rect y="424" width="640" height="56" fill="#B7CEC9" />
      {Array.from({ length: 9 }).map((_, k) => <rect key={k} x={k * 80 + 16} y="452" width="40" height="4" rx="2" fill="#fff" opacity=".7" />)}

      <AnimatePresence mode="wait" initial={false}>
        <motion.g key={t} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.28, ease: "easeOut" }}>
          {t === 0 && <SmallShop {...sc} />}{t === 1 && <BigShop {...sc} />}{t === 2 && <Stall {...sc} />}{t === 3 && <Factory {...sc} />}
        </motion.g>
      </AnimatePresence>

      {/* the sign stays put while the building changes behind it */}
      <motion.ellipse cx="320" cy="66" rx="230" ry="62" fill="url(#st-glow)" animate={{ opacity: open ? 1 : 0 }} transition={{ duration: 1 }} />
      {[214, 396].map((x) => <g key={x}><path d={`M${x} 34 v-8 h12`} stroke={GD} strokeWidth="3" fill="none" /><path d={`M${x + 4} 26 h16 l5 7 h-26z`} fill={GD} /><motion.path d={`M${x - 4} 33 h26 l14 50 h-54z`} fill="#FFE9A8" animate={{ opacity: open ? 0.28 : 0.08 }} transition={{ duration: 0.8 }} /></g>)}
      <rect x="170" y="34" width="300" height="62" rx="14" fill={G} stroke={GD} strokeWidth="4" />
      <rect x="177" y="41" width="286" height="48" rx="9" fill="none" stroke="#ffffff55" strokeDasharray={chars ? undefined : "5 5"} />
      <motion.g key={chars} initial={{ scale: 0.97 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 520, damping: 18 }} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
        <text x="320" y={65 + fs * 0.35} textAnchor="middle" fontSize={chars ? fs : 26} fontWeight="600" fill="#fff" opacity={chars ? 1 : 0.5} style={bangla} {...fit}>{chars ? name : "Your shop"}</text>
      </motion.g>

      {/* Rahima steps out to greet people */}
      <AnimatePresence>
        {open && who === "owner" && (
          <motion.g key={`owner-${t}`} initial={{ opacity: 0, x: 34 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ delay: 0.7, type: "spring", stiffness: 140, damping: 16 }}>
            <g transform={`translate(${ox} ${oy}) scale(${os})`}><PersonArt who="owner" wave /></g>
            <motion.g initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.3, type: "spring", stiffness: 300, damping: 18 }} style={{ transformBox: "fill-box", transformOrigin: "bottom center" }}>
              <g transform={`translate(${bx} ${oy + 30 * os - 46})`}>
                <rect width="96" height="30" rx="12" fill="#fff" /><path d={`M${hx - bx - 8} 30 l8 10 l8 -10Z`} fill="#fff" />
                <text x="48" y="20" textAnchor="middle" fontSize="14" fontWeight="600" fill={G} style={bangla}>স্বাগতম!</text>
              </g>
            </motion.g>
          </motion.g>
        )}
      </AnimatePresence>
    </svg>
  );
}

/* small icons for the picker rows */
function KindGlyph({ i }: { i: number }) {
  const p = { fill: "none", stroke: GD, strokeWidth: 1.6, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
      {i === 0 && <g><rect x="5" y="7" width="22" height="6" fill={SAF} stroke={GD} strokeWidth="1.6" /><rect x="7" y="13" width="18" height="14" {...p} /><rect x="13" y="18" width="6" height="9" fill={G} /></g>}
      {i === 1 && <g><rect x="2" y="7" width="28" height="6" fill={SAF} stroke={GD} strokeWidth="1.6" /><rect x="3" y="13" width="26" height="14" {...p} /><rect x="7" y="18" width="7" height="9" fill={G} /><rect x="18" y="18" width="7" height="9" fill={G} /></g>}
      {i === 2 && <g><path d="M16 4 L3 14 H29Z" fill={SAF} stroke={GD} strokeWidth="1.6" strokeLinejoin="round" /><path d="M6 21 H26 M8 21 V28 M24 21 V28" {...p} /><circle cx="12" cy="18.5" r="2.5" fill={RED} /><circle cx="18" cy="18.5" r="2.5" fill={G} /></g>}
      {i === 3 && <g><path d="M3 27 V14 L10 19 V14 L17 19 V14 L24 19 V27Z" {...p} fill={GT} /><rect x="23" y="5" width="4" height="14" fill={GD} /><rect x="11" y="21" width="8" height="6" fill={G} /></g>}
    </svg>
  );
}
function ShutterIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden>
      <rect x="2" y="2" width="16" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <motion.rect x="3" y="3" width="14" rx="1" fill="currentColor" initial={false} animate={{ height: open ? 2 : 14 }} transition={{ duration: 0.6, ease: [0.6, 0, 0.2, 1] }} />
    </svg>
  );
}

/* A single compact row of the setup card */
function SetupRow({ n, title, hint, done, children }: { n: number; title: string; hint?: string; done: boolean; children: ReactNode }) {
  return (
    <li className="flex gap-3 border-t py-4 first:border-t-0 first:pt-1 last:pb-1" style={{ borderColor: "#0001" }}>
      <motion.span aria-hidden className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-semibold" initial={false}
        animate={{ backgroundColor: done ? G : "#00000014", color: done ? "#fff" : INK }} transition={{ duration: 0.25 }}>
        {done ? "✓" : n}
      </motion.span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <h3 className="font-semibold">{title}</h3>
          {hint && <span className="text-xs opacity-55">{hint}</span>}
        </div>
        <div className="mt-2">{children}</div>
      </div>
    </li>
  );
}

function Setup() {
  const reduce = !!useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const openV = useMotionValue(0);
  const [t, setT] = useState(0);
  const [name, setName] = useState("");
  const [focus, setFocus] = useState(false);
  const [open, setOpen] = useState(false);
  const [everOpen, setEver] = useState(false);
  const [who, setWho] = useState<"owner" | "staff">("owner");
  const [pickedType, setPickedType] = useState(false);
  const [pickedWho, setPickedWho] = useState(false);
  useMotionValueEvent(openV, "change", (v) => { const o = v > 0.5; setOpen(o); if (o) setEver(true); });
  const grab = useGrab(openV, svgRef, HOLE_H[t], reduce);

  const run = (to: number, duration: number) => { if (reduce) openV.set(to); else animate(openV, to, { duration, ease: [0.6, 0, 0.2, 1] }); };
  const toggle = () => run(openV.get() > 0.5 ? 0 : 1, 1.1);
  const pick = (i: number) => { setPickedType(true); if (i === t) return; setT(i); if (openV.get() > 0) run(0, 0.45); };
  const done = [pickedType, name.trim().length > 0, everOpen, pickedWho];
  const left = done.filter((d) => !d).length;

  return (
    <Section>
        <Kicker>Set up your shop</Kicker>
        <h2 className="max-w-3xl" style={H2}>Tell Dokan what kind of shop you run.</h2>

        <div className="mt-10 grid items-center gap-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-12">
          {/* the stage (unchanged illustration), sized so everything fits on one screen */}
          <div className="lg:order-2">
            <div className="relative mx-auto overflow-hidden rounded-4xl" style={{ background: GT, width: "min(100%, max(360px, calc((100svh - 14rem) * 1.333)))" }}>
              <ShopStage t={t} name={name} open={open} everOpen={everOpen} who={who} openV={openV} svgRef={svgRef} grab={grab} />
              <div className="pointer-events-none absolute left-5 top-5">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={open ? "open" : TYPES[t][0]} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.18 }} className="inline-flex items-center gap-2 rounded-full bg-white/85 px-3.5 py-1.5 text-sm font-semibold" style={{ color: G }}>
                    <i className="h-2 w-2 rounded-full" style={{ background: open ? G : SAF }} />{open ? "Your shop is open" : TYPES[t][0]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* the choices: one compact card, all four answers visible at once */}
          <div className="rounded-3xl bg-white p-5 shadow-sm lg:order-1">
            <ol>
              <SetupRow n={1} title="Kind of shop" done={done[0]}>
                <div role="radiogroup" aria-label="Business type" className="grid grid-cols-2 gap-2">
                  {TYPES.map(([nm, d], i) => (
                    <button key={nm} id={`kind-${i}`} role="radio" aria-checked={t === i} tabIndex={t === i ? 0 : -1} onClick={() => pick(i)}
                      onKeyDown={(e) => { const k = e.key; if (["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(k)) { e.preventDefault(); const j = (i + (k === "ArrowDown" || k === "ArrowRight" ? 1 : 3)) % 4; pick(j); document.getElementById(`kind-${j}`)?.focus(); } }}
                      className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors focus-visible:outline-2"
                      style={{ background: t === i ? GT : BG, boxShadow: t === i ? `inset 0 0 0 2px ${G}` : "none" }}>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white"><KindGlyph i={i} /></span>
                      <span className="min-w-0"><span className="block text-sm font-semibold leading-tight">{nm}</span><span className="block truncate text-[11px] leading-tight opacity-60">{d}</span></span>
                    </button>
                  ))}
                </div>
              </SetupRow>

              <SetupRow n={2} title="Shop name" hint="Painted on your sign" done={done[1]}>
                <div className="relative">
                  <input value={name} onChange={(e) => setName(e.target.value.slice(0, 24))} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} placeholder="Rahim Store" aria-label="Business name" autoComplete="off" spellCheck={false} className="w-full bg-transparent pb-2 pr-24 text-2xl outline-none placeholder:opacity-30" style={bangla} />
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5" style={{ background: "#0003" }} />
                  <motion.span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 origin-left" style={{ background: G }} initial={false} animate={{ scaleX: focus || name ? 1 : 0 }} transition={{ duration: 0.35, ease: [0.6, 0, 0.2, 1] }} />
                  <button onClick={() => setName("রহিম স্টোর")} className="absolute right-0 top-1.5 rounded-full px-3 py-1 text-xs font-semibold focus-visible:outline" style={{ background: GT, color: G, ...bangla }}>Try রহিম স্টোর</button>
                </div>
              </SetupRow>

              <SetupRow n={3} title="Open for the day" hint={t === 2 ? "The tarp slides back" : "Or drag the shutter up"} done={done[2]}>
                <button onClick={toggle} className="inline-flex items-center gap-3 rounded-lg px-5 py-2.5 font-semibold text-white transition-transform active:scale-[0.98] focus-visible:outline" style={{ background: G }}>
                  <ShutterIcon open={open} />{open ? "Close the shutter" : "Roll up the shutter"}
                </button>
              </SetupRow>

              <SetupRow n={4} title="Who is walking in?" hint="Owners and staff get their own door" done={done[3]}>
                <div role="tablist" aria-label="Who is logging in" className="inline-flex rounded-full p-1" style={{ background: "#0001" }}>
                  {(["owner", "staff"] as const).map((w) => (
                    <button key={w} role="tab" aria-selected={who === w} onClick={() => { setWho(w); setPickedWho(true); }} className="relative flex items-center gap-2 rounded-full py-1 pl-1 pr-4 text-sm font-semibold focus-visible:outline">
                      {who === w && <motion.span layoutId="who-pill" className="absolute inset-0 rounded-full bg-white shadow-sm" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                      <span className="relative h-7 w-7 overflow-hidden rounded-full" style={{ background: w === "owner" ? GT : "#F8EBCB" }}><Person who={w} avatar /></span>
                      <span className="relative">{w === "owner" ? "Owner" : "Staff"}</span>
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-sm opacity-70" aria-live="polite">{who === "owner" ? "Welcome back. Log in to your shop." : "Log in to sell. Ask your owner for your details."}</p>
              </SetupRow>
            </ol>
            <p className="mt-3 border-t pt-3 text-xs opacity-60" style={{ borderColor: "#0001" }}>
              {left === 0 ? "All set. Your shop is ready." : `${left} ${left === 1 ? "step" : "steps"} left. The shop on the right changes as you go.`}
            </p>
          </div>
        </div>
    </Section>
  );
}

/* =====================================================================================
   THE SCREENS  (pinned, scroll-driven VERTICAL track)
   The section is tall. Its stage is pinned to the viewport while you scroll through it, and
   page scroll is turned into up/down travel of the card column by a smoothed requestAnimationFrame
   loop. Pinning is done here in JS (position: fixed while in range, then parked at the bottom),
   so it does not depend on `position: sticky` and cannot be broken by an overflow rule on a parent.
   The section height is measured from the track, so the scroll length always matches the content.
   Each frame writes two CSS variables on every card:
     (the card column is a stack: placed cards stay, the next one slides up over them)
     --o  signed distance from the centre    -> the screenshot slides up/down inside its frame (parallax)
   ===================================================================================== */
const LAST = SHOTS.length - 1;
const SETTLE = 0.07;   // seconds; lower = snappier scroll follow
const RATIO = 0.7;     // px of page scroll per px of vertical travel; higher = slower
const GROUPS = Array.from(new Set(SHOTS.map((s) => s.group)));
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const num = (i: number) => String(i + 1).padStart(2, "0");

/* The screenshot sits in an oversized layer that slides up/down as the card travels across the screen */
function ShotImg({ shot }: { shot: Shot }) {
  const [bad, setBad] = useState(false);
  const phone = shot.device === "phone";
  const m = phone ? 5 : 8;           // extra height kept above and below, in % of the frame
  const lim = phone ? 4.2 : 6;       // max slide, in % of the layer's own height
  return (
    <div className="absolute inset-x-0" style={{ top: `-${m}%`, height: `${100 + 2 * m}%`, transform: `translateY(clamp(-${lim}%, calc(var(--o, 0) * -${lim * 2}%), ${lim}%))`, willChange: "transform" }}>
      {bad ? (
        <div className="grid h-full w-full place-items-center px-4 text-center text-xs" style={{ background: GT, color: GD }}>
          <span>Export “{shot.title}” to<br /><b>/images/dukan/{shot.slug}.png</b></span>
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/images/dukan/${shot.slug}.png`} alt={shot.title} onError={() => setBad(true)} draggable={false} className="h-full w-full object-cover object-top" />
      )}
    </div>
  );
}

function ShotCard({ shot, index, onSelect }: { shot: Shot; index: number; onSelect: (i: number) => void }) {
  const phone = shot.device === "phone";
  return (
    <article
      tabIndex={0} aria-label={`${num(index)}. ${shot.title}`} onClick={() => onSelect(index)}
      onKeyDown={(e: RKE<HTMLElement>) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(index); } }}
      className="pointer-events-auto flex shrink-0 cursor-pointer flex-col overflow-hidden rounded-4xl shadow-[0_30px_80px_-30px_rgba(0,0,0,.65)] outline-none focus-visible:outline focus-visible:outline-offset-4"
      style={{
        width: phone ? "var(--cwp)" : "var(--cw)",
        height: phone ? "var(--ch)" : "var(--chw)",
        background: phone ? GT : "#fff",
        outlineColor: SAF,
      } as CSSProperties}
    >
      {phone ? (
        <div className="grid min-h-0 flex-1 place-items-center py-4">
          <div className="relative h-full overflow-hidden" style={{ aspectRatio: "9 / 19", borderRadius: 28, border: `6px solid ${INK}`, background: "#fff" }}>
            <ShotImg shot={shot} />
            <span aria-hidden className="absolute left-1/2 top-1 z-10 h-3 w-12 -translate-x-1/2 rounded-full" style={{ background: INK }} />
          </div>
        </div>
      ) : (
        <>
          <div className="flex shrink-0 items-center gap-2 px-5 py-2.5" style={{ background: "#EDE6D3", borderBottom: "1px solid #0002", color: INK }}>
            {["#BF3B2B", "#C9881A", "#0E5A52"].map((c) => <i key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />)}
            <span className="ml-3 flex-1 truncate rounded-md bg-white/70 px-3 py-1 text-xs">dokan.app / {shot.slug}</span>
          </div>
          <div className="relative min-h-0 flex-1 overflow-hidden"><ShotImg shot={shot} /></div>
        </>
      )}
    </article>
  );
}

/* =====================================================================================
   SCREEN COMPANIONS: one little scene per screenshot, with its own mood
   ===================================================================================== */
const BOX = { transformBox: "fill-box", transformOrigin: "center" } as CSSProperties;
const BOT = { transformBox: "fill-box", transformOrigin: "bottom center" } as CSSProperties;
const TOP = { transformBox: "fill-box", transformOrigin: "top center" } as CSSProperties;
const LEFTO = { transformBox: "fill-box", transformOrigin: "left center" } as CSSProperties;
const rep = (d: number, delay = 0) => ({ repeat: Infinity, duration: d, delay, ease: "easeInOut" as const });

const Who = ({ who, x = 70, mood = "happy", phone, wave }: { who: "owner" | "staff"; x?: number; mood?: Feel; phone?: boolean; wave?: boolean }) => (
  <g transform={`translate(${x} 62)`}><PersonArt who={who} mood={mood} phone={phone} wave={wave} /></g>
);
const Say = ({ x, y, w, text, color = GD }: { x: number; y: number; w: number; text: string; color?: string }) => (
  <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.45, type: "spring", stiffness: 300, damping: 16 }} style={BOT}>
    <rect x={x} y={y} width={w} height="30" rx="12" fill="#fff" />
    <path d={`M${x + w / 2 - 7} ${y + 30} l7 10 l7 -10Z`} fill="#fff" />
    <text x={x + w / 2} y={y + 20} textAnchor="middle" fontSize="13" fontWeight="600" fill={color} style={bangla}>{text}</text>
  </motion.g>
);
const Spark = ({ x, y, d = 0, c = GOLD }: { x: number; y: number; d?: number; c?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <motion.path d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2Z" fill={c} animate={{ scale: [0, 1, 0], rotate: [0, 90, 180] }} transition={rep(1.8, d)} style={BOX} />
  </g>
);
const Chip = ({ x, y, label, value, c, d = 0 }: { x: number; y: number; label: string; value: string; c: string; d?: number }) => (
  <motion.g animate={{ y: [0, -6, 0] }} transition={rep(2.4, d)}>
    <g transform={`translate(${x} ${y})`}>
      <rect width="68" height="38" rx="10" fill="#fff" /><circle cx="11" cy="12" r="4" fill={c} />
      <text x="20" y="15.5" fontSize="9" fill={INK} opacity=".65">{label}</text>
      <text x="9" y="31" fontSize="13" fontWeight="800" fill={c === SAF ? "#8a5a00" : c}>{value}</text>
    </g>
  </motion.g>
);
const Shelf = () => <g><rect x="156" y="176" width="84" height="7" fill="#8A6A45" /><rect x="156" y="183" width="84" height="3" fill="#000" opacity=".2" /></g>;
const signT = { repeat: Infinity, duration: 4.6, times: [0, 0.45, 0.85, 1], ease: "easeInOut" as const };

const SCENES: Record<string, () => ReactNode> = {
  /* Start */
  landing: () => (<>
    <motion.g animate={{ y: [0, -9, 0] }} transition={rep(2.2)}>
      <g transform="translate(180 112)"><rect y="14" width="48" height="36" rx="3" fill={BG} stroke={GD} strokeWidth="2" /><path d="M-3 16 H51 L46 2 H2Z" fill={SAF} stroke={GD} strokeWidth="2" strokeLinejoin="round" /><rect x="18" y="28" width="12" height="22" fill={G} /></g>
    </motion.g>
    <motion.g animate={{ y: [0, -6, 0], rotate: [-4, 4, -4] }} transition={rep(2.6, 0.4)} style={BOX}><g transform="translate(10 150)"><Jar x={0} y={0} i={3} /></g></motion.g>
    <Who who="owner" mood="cheer" wave />
    <Say x={50} y={14} w={140} text="আপনার দোকান, পকেটে" />
    <Spark x={172} y={96} /><Spark x={36} y={120} d={0.8} />
  </>),
  desktop: () => (<>
    <Who who="staff" x={56} mood="happy" />
    <g transform="translate(160 118)">
      <rect width="74" height="52" rx="5" fill={INK} /><rect x="5" y="5" width="64" height="38" rx="3" fill={GT} />
      <motion.path d="M37 11 v14 m-6 -6 l6 6 l6 -6" stroke={G} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" animate={{ y: [0, 4, 0] }} transition={rep(1.2)} />
      <rect x="12" y="32" width="50" height="5" rx="2.5" fill="#0002" />
      <motion.rect x="12" y="32" width="50" height="5" rx="2.5" fill={SAF} initial={{ scaleX: 0 }} animate={{ scaleX: [0, 1, 1, 0] }} transition={{ repeat: Infinity, duration: 3.4, times: [0, 0.6, 0.85, 1] }} style={LEFTO} />
      <rect x="31" y="52" width="12" height="12" fill={INK} /><rect x="20" y="63" width="34" height="5" rx="2.5" fill={INK} />
    </g>
    <Say x={14} y={16} w={130} text="কাউন্টারেই চলে" />
    <Spark x={30} y={130} d={0.5} /><Spark x={226} y={104} />
  </>),
  signup: () => (<>
    <Who who="owner" mood="happy" />
    <rect x="104" y="6" width="128" height="44" rx="12" fill={G} stroke={GD} strokeWidth="3" />
    <clipPath id="sc-sign"><motion.rect x="108" y="8" height="40" initial={{ width: 0 }} animate={{ width: [0, 120, 120, 0] }} transition={signT} /></clipPath>
    <text clipPath="url(#sc-sign)" x="168" y="36" textAnchor="middle" fontSize="20" fontWeight="600" fill="#fff" style={bangla}>রহিম স্টোর</text>
    <motion.g animate={{ x: [0, 120, 120, 0] }} transition={signT}>
      <g transform="translate(108 44)"><path d="M0 0 l10 -16" stroke="#8A6A45" strokeWidth="4" strokeLinecap="round" /><circle r="4.5" fill={SAF} /></g>
    </motion.g>
    <Spark x={40} y={110} /><Spark x={206} y={84} d={1} />
  </>),
  login: () => (<>
    <Who who="owner" mood="happy" />
    <g transform="translate(6 160)">
      <motion.path d="M10 0 v-16 a12 12 0 0 1 24 0 v16" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" animate={{ y: [0, -10, -10, 0] }} transition={{ repeat: Infinity, duration: 3.2, times: [0, 0.3, 0.8, 1] }} />
      <rect width="44" height="34" rx="6" fill={SAF} stroke={GD} strokeWidth="2.5" /><circle cx="22" cy="14" r="4" fill={GD} /><rect x="20" y="16" width="4" height="9" rx="2" fill={GD} />
    </g>
    <motion.g animate={{ rotate: [-12, 12, -12], y: [0, -5, 0] }} transition={rep(2)} style={BOX}>
      <g transform="translate(186 130)"><circle cx="8" cy="8" r="8" fill="none" stroke={SAF} strokeWidth="4" /><path d="M16 8 H46 M38 8 v8 M45 8 v6" stroke={SAF} strokeWidth="4" strokeLinecap="round" /></g>
    </motion.g>
    <Say x={50} y={14} w={140} text="Welcome back!" />
  </>),
  "staff-login": () => (<>
    <Who who="staff" mood="happy" />
    <motion.g animate={{ rotate: [-6, 6, -6] }} transition={rep(2.6)} style={TOP}>
      <g transform="translate(6 104)">
        <rect x="18" y="-8" width="18" height="10" rx="3" fill={GD} /><rect width="54" height="72" rx="8" fill="#fff" stroke={GD} strokeWidth="2.5" />
        <circle cx="27" cy="28" r="11" fill="#F8EBCB" /><rect x="8" y="46" width="38" height="5" rx="2.5" fill="#0002" /><rect x="12" y="58" width="30" height="7" rx="3.5" fill={SAF} />
      </g>
    </motion.g>
    <motion.g animate={{ rotate: [-3, 3, -3] }} transition={rep(1.4)} style={BOX}>
      <g transform="translate(172 150)">
        <rect width="62" height="40" rx="8" fill="#fff" stroke={GD} strokeWidth="2" />
        <text x="31" y="17" textAnchor="middle" fontSize="10" fill={INK} opacity=".6">Cost</text><text x="31" y="32" textAnchor="middle" fontSize="13" fontWeight="800" fill={RED}>৳ •••</text>
        <circle cx="62" cy="0" r="11" fill={RED} /><rect x="56" y="-2" width="12" height="9" rx="2" fill="#fff" /><path d="M58.5 -2 v-3 a3.5 3.5 0 0 1 7 0 v3" stroke="#fff" strokeWidth="2" fill="none" />
      </g>
    </motion.g>
    <Say x={36} y={14} w={160} text="Cost stays hidden" />
  </>),
  /* Owner */
  dashboard: () => (<>
    <Who who="owner" mood="cheer" />
    <Chip x={2} y={100} label="Sold" value="৳12,480" c={G} />
    <Chip x={168} y={92} label="Low" value="3 items" c={SAF} d={0.5} />
    <Chip x={168} y={142} label="Owed" value="৳4,640" c={RED} d={1} />
    <Spark x={120} y={70} /><Spark x={30} y={170} d={0.9} /><Spark x={226} y={200} d={0.4} />
  </>),
  inventory: () => (<>
    <Who who="staff" mood="worried" />
    <Shelf />
    <g transform="translate(160 136) scale(.7)"><Jar x={0} y={0} i={0} /></g>
    <motion.g animate={{ rotate: [-5, 5, -5] }} transition={rep(0.7)} style={BOT}><g transform="translate(200 136) scale(.7)"><Jar x={0} y={0} i={1} /></g></motion.g>
    <motion.g animate={{ scale: [1, 1.25, 1] }} transition={rep(0.9)} style={BOX}><circle cx="234" cy="140" r="9" fill={RED} stroke="#fff" strokeWidth="1.5" /><text x="234" y="144" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">4</text></motion.g>
    <motion.g animate={{ scale: [1, 1.14, 1] }} transition={rep(1)} style={BOT}>
      <g transform="translate(12 178)"><path d="M24 0 L48 42 H0Z" fill={SAF} stroke={GD} strokeWidth="2.5" strokeLinejoin="round" /><text x="24" y="36" textAnchor="middle" fontSize="22" fontWeight="800" fill={GD}>!</text></g>
    </motion.g>
    <Say x={30} y={14} w={150} text="তেল শেষ হচ্ছে!" color={RED} />
  </>),
  "add-product": () => (<>
    <Who who="staff" mood="cheer" />
    <Shelf />
    <g transform="translate(160 136) scale(.7)"><Jar x={0} y={0} i={0} /></g>
    <motion.g animate={{ y: [-80, 0, 0, -80], opacity: [0, 1, 1, 0] }} transition={{ repeat: Infinity, duration: 3, times: [0, 0.3, 0.85, 1], ease: "easeIn" }}>
      <g transform="translate(200 136) scale(.7)"><Jar x={0} y={0} i={4} /></g>
    </motion.g>
    <Spark x={216} y={126} d={0.4} />
    <motion.g animate={{ scale: [1, 1.12, 1] }} transition={rep(1.6)} style={BOX}>
      <g transform="translate(10 160)"><rect width="52" height="52" rx="12" fill="#fff" /><circle cx="26" cy="26" r="15" fill={SAF} /><path d="M26 18 v16 M18 26 h16" stroke={GD} strokeWidth="4" strokeLinecap="round" /></g>
    </motion.g>
    <Say x={40} y={14} w={120} text="নতুন পণ্য!" />
  </>),
  suppliers: () => (<>
    <Who who="owner" x={10} mood="cheer" wave />
    <Say x={0} y={20} w={120} text="মাল এসেছে!" />
    <motion.g initial={{ x: 80, opacity: 0 }} animate={{ x: [80, 0, 0, 80], opacity: [0, 1, 1, 0] }} transition={{ repeat: Infinity, duration: 4.4, times: [0, 0.3, 0.8, 1], ease: "easeOut" }}>
      <motion.g animate={{ y: [0, -1.5, 0] }} transition={{ repeat: Infinity, duration: 0.35 }}>
        <g transform="translate(128 194)">
          <rect width="60" height="38" rx="4" fill="#fff" stroke={GD} strokeWidth="2.5" />
          {[0, 1, 2].map((k) => <rect key={k} x={6 + k * 17} y="8" width="14" height="14" rx="2" fill={[SAF, G, RED][k]} />)}
          <path d="M60 10 h18 l12 14 v14 h-30Z" fill={SAF} stroke={GD} strokeWidth="2.5" strokeLinejoin="round" /><path d="M70 15 h6 l7 9 h-13Z" fill={GT} />
          {[14, 74].map((x) => <g key={x}><circle cx={x} cy="40" r="8" fill={INK} /><circle cx={x} cy="40" r="3" fill="#fff" /></g>)}
        </g>
      </motion.g>
    </motion.g>
    <Spark x={110} y={150} d={1.2} />
  </>),
  staff: () => (<>
    <Who who="staff" mood="happy" />
    <g transform="translate(34 150)">
      <circle r="26" fill="#fff" stroke={GD} strokeWidth="3" />
      {[0, 90, 180, 270].map((a) => <rect key={a} x="-1.5" y="-23" width="3" height="5" fill={GD} transform={`rotate(${a})`} />)}
      <motion.g animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 6, ease: "linear" }} style={BOX}><path d="M0 0 V-17" stroke={INK} strokeWidth="3" strokeLinecap="round" /><circle r="20" fill="none" /></motion.g>
      <circle r="3" fill={SAF} />
    </g>
    <motion.g animate={{ y: [0, -5, 0] }} transition={rep(2.4)}>
      <g transform="translate(174 104)"><rect width="52" height="60" rx="6" fill="#fff" />{[10, 22, 34].map((y, k) => <rect key={y} x="8" y={y} width={[36, 28, 32][k]} height="5" rx="2.5" fill="#0002" />)}<text x="26" y="54" textAnchor="middle" fontSize="12" fontWeight="800" fill={G}>৳14,000</text></g>
    </motion.g>
    {[0, 1, 2].map((k) => (
      <motion.g key={k} initial={{ opacity: 0 }} animate={{ y: [-60, 0], opacity: [0, 1, 1] }} transition={{ repeat: Infinity, duration: 1.2, delay: k * 0.45, repeatDelay: 0.6, ease: "easeIn" }}>
        <ellipse cx={192 + k * 16} cy="232" rx="10" ry="4" fill={GOLD} stroke={SAF} strokeWidth="1.5" />
      </motion.g>
    ))}
    <Say x={50} y={14} w={130} text="বেতন তৈরি" />
  </>),
  "due-book": () => (<>
    <Who who="owner" mood="worried" phone />
    <g transform="translate(6 150)"><rect width="56" height="72" rx="5" fill="#FBF7EA" stroke="#3a56a8" strokeWidth="2" />{[16, 28, 40].map((y) => <path key={y} d={`M6 ${y} H50`} stroke="#3a56a855" />)}<text x="28" y="14" textAnchor="middle" fontSize="11" fontWeight="600" fill="#2c3f8f" style={bangla}>বাকি</text><text x="28" y="62" textAnchor="middle" fontSize="13" fontWeight="800" fill={RED}>৳1,240</text></g>
    <motion.g animate={{ rotate: [-22, 22, -22] }} transition={rep(0.8)} style={TOP}>
      <g transform="translate(182 100)"><path d="M0 28 Q0 6 14 6 Q28 6 28 28 L32 34 H-4Z" fill={SAF} stroke={GD} strokeWidth="2.5" strokeLinejoin="round" /><circle cx="14" cy="40" r="4" fill={GD} /><circle cx="14" cy="3" r="3" fill={GD} /></g>
    </motion.g>
    {[0, 1].map((k) => <motion.path key={k} d={`M${222 + k * 8} 110 q8 10 0 22`} stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" animate={{ opacity: [0, 1, 0] }} transition={rep(1.2, k * 0.3)} />)}
    <Say x={40} y={14} w={130} text="বাকি ৳1,240" color={RED} />
  </>),
  reports: () => (<>
    <Who who="owner" mood="cheer" />
    <g transform="translate(172 150)">
      {[30, 50, 38, 70].map((h, k) => <motion.rect key={k} x={k * 16} y={80 - h} width="12" height={h} rx="3" fill={[G, SAF, G, SAF][k]} initial={{ scaleY: 0.2 }} animate={{ scaleY: [0.2, 1, 1, 0.2] }} transition={{ repeat: Infinity, duration: 3.6, delay: k * 0.18, times: [0, 0.35, 0.85, 1], ease: "easeOut" }} style={BOT} />)}
      <rect x="-4" y="80" width="70" height="4" rx="2" fill="#fff" opacity=".6" />
    </g>
    <motion.path d="M8 214 L28 196 L44 204 L66 164" stroke={SAF} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }} transition={{ repeat: Infinity, duration: 3.6, times: [0, 0.4, 0.85, 1] }} />
    <Say x={40} y={14} w={150} text="Top seller: চাল" />
    <Spark x={190} y={130} /><Spark x={20} y={150} d={1} />
  </>),
  settings: () => (<>
    <Who who="staff" mood="happy" />
    <motion.g animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 9, ease: "linear" }} style={BOX}>
      {Array.from({ length: 8 }).map((_, k) => <rect key={k} x="-4" y="-27" width="8" height="10" rx="2" fill="#fff" transform={`translate(34 170) rotate(${k * 45})`} />)}
      <circle cx="34" cy="170" r="20" fill="#fff" /><circle cx="34" cy="170" r="8" fill={GD} />
    </motion.g>
    {[0, 1, 2].map((k) => (
      <g key={k} transform={`translate(176 ${112 + k * 38})`}>
        <rect width="40" height="5" rx="2.5" fill="#fff" opacity=".6" />
        <motion.rect y="10" width="46" height="22" rx="11" initial={{ fill: "rgba(255,255,255,.3)" }} animate={{ fill: ["rgba(255,255,255,.3)", G, G, "rgba(255,255,255,.3)"] }} transition={{ repeat: Infinity, duration: 3, delay: k * 0.5, times: [0, 0.3, 0.8, 1] }} />
        <motion.circle cy="21" r="8" fill="#fff" initial={{ cx: 12 }} animate={{ cx: [12, 34, 34, 12] }} transition={{ repeat: Infinity, duration: 3, delay: k * 0.5, times: [0, 0.3, 0.8, 1] }} />
      </g>
    ))}
    <Say x={40} y={14} w={110} text="আপনার নিয়ম" />
  </>),
  /* Counter + mobile */
  sell: () => (<>
    <Who who="staff" mood="cheer" />
    <g transform="translate(166 176)"><rect width="64" height="44" rx="6" fill={INK} /><rect x="5" y="5" width="54" height="20" rx="3" fill={GT} /><text x="32" y="20" textAnchor="middle" fontSize="13" fontWeight="800" fill={G}>৳414</text>{[0, 1, 2, 3].map((k) => <rect key={k} x={7 + k * 14} y="30" width="10" height="8" rx="2" fill="#fff" opacity=".5" />)}</g>
    <motion.g animate={{ x: [0, 22], y: [0, 52], scale: [1, 0.6], opacity: [1, 1, 0] }} transition={{ repeat: Infinity, duration: 1.6, ease: "easeIn" }}>
      <g transform="translate(150 112)"><rect width="24" height="13" rx="2" fill={G} /><text x="12" y="10" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff">৳</text></g>
    </motion.g>
    <motion.g animate={{ y: [0, -7, 0] }} transition={rep(2)}><g transform="translate(6 150)"><rect width="52" height="28" rx="8" fill="#E2136E" /><text x="26" y="19" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">bKash</text></g></motion.g>
    <Say x={40} y={14} w={130} text="বিল হয়ে গেল!" />
    <Spark x={230} y={160} d={0.7} />
  </>),
  "mobile-sell": () => (<>
    <Who who="staff" mood="happy" phone />
    {[0, 1].map((k) => <motion.circle key={k} cx="142" cy="188" r="6" fill="none" stroke={SAF} strokeWidth="2.5" animate={{ scale: [0.5, 2.6], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 1.4, delay: k * 0.7 }} style={BOX} />)}
    {["+ চাল", "+ তেল", "+ ডাল"].map((t, k) => (
      <motion.g key={t} initial={{ opacity: 0 }} animate={{ y: [30, -50], opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 2.7, delay: k * 0.9, ease: "easeOut" }}>
        <g transform="translate(174 170)"><rect width="56" height="22" rx="11" fill="#fff" /><text x="28" y="15" textAnchor="middle" fontSize="12" fontWeight="600" fill={G} style={bangla}>{t}</text></g>
      </motion.g>
    ))}
    <Say x={14} y={16} w={130} text="Tap, tap, sold!" />
  </>),
  "mobile-bill": () => (<>
    <motion.g animate={{ y: [0, -6, 0] }} transition={rep(1.2)}><g transform="translate(70 62)"><CustomerArt k={2} walking={false} bag /></g></motion.g>
    <g transform="translate(8 118)">
      <path d="M0 0 H54 V72 L48 66 L42 72 L36 66 L30 72 L24 66 L18 72 L12 66 L6 72 L0 66Z" fill="#fff" />
      {[10, 20].map((y, k) => <rect key={y} x="8" y={y} width={[38, 28][k]} height="5" rx="2.5" fill="#0002" />)}
      <text x="27" y="46" textAnchor="middle" fontSize="14" fontWeight="800" fill={G}>৳414</text>
      <motion.g animate={{ scale: [0, 1.25, 1, 1, 0] }} transition={{ repeat: Infinity, duration: 3, times: [0, 0.2, 0.3, 0.85, 1] }} style={BOX}><circle cx="46" cy="6" r="11" fill={G} stroke="#fff" strokeWidth="2" /><path d="M40 6 l4 4 l8 -8" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></motion.g>
    </g>
    <Say x={60} y={14} w={120} text="ধন্যবাদ!" />
    <Spark x={200} y={120} /><Spark x={30} y={100} d={0.9} />
  </>),
};

/* The companion walks out from behind the card, stays while its screen is on top, then leaves */
function Companion({ shot, index }: { shot: Shot; index: number }) {
  const right = index % 2 === 0;
  const dx = right ? -70 : 70;
  return (
    <motion.div
      initial={{ opacity: 0, x: dx, scale: 0.8 }}
      animate={{ opacity: 1, x: 0, scale: 1, transition: { type: "spring", stiffness: 170, damping: 17 } }}
      exit={{ opacity: 0, x: dx, scale: 0.8, transition: { duration: 0.22, ease: "easeIn" } }}
      className={`absolute bottom-0 ${right ? "left-full ml-2 max-md:left-auto max-md:right-1 max-md:ml-0" : "right-full mr-2 max-md:right-auto max-md:left-1 max-md:mr-0"}`}
      style={{ width: "clamp(110px, min(15vw, 30svh), 240px)" }}
    >
      <MotionConfig reducedMotion="user">
        <svg viewBox="0 0 240 260" className="block w-full overflow-visible">
          <ellipse cx="120" cy="252" rx="96" ry="8" fill="#000" opacity=".22" />
          {SCENES[shot.slug]?.()}
        </svg>
      </MotionConfig>
    </motion.div>
  );
}

function Screens() {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const activeRef = useRef(0);
  const mv = useRef({ current: 0, max: 1 });
  const [active, setActive] = useState(0);

  /* Jump to a screen (card click, group pills, Back / Next, arrow keys) */
  const goTo = useCallback((i: number) => {
    const root = rootRef.current, stage = stageRef.current, view = viewRef.current, el = itemRefs.current[i];
    if (!root || !stage || !view || !el) return;
    const cp = i / LAST;                                        // progress at which card i is fully on top
    const top = window.scrollY + root.getBoundingClientRect().top;
    window.scrollTo({ top: top + cp * (root.offsetHeight - stage.offsetHeight), behavior: "smooth" });
  }, []);

  useEffect(() => {
    const rootN = rootRef.current, stageN = stageRef.current, viewN = viewRef.current;
    if (!rootN || !stageN || !viewN) return undefined;
    /* explicit non-null types, so they stay non-null inside the hoisted frame() function too */
    const root: HTMLElement = rootN, stage: HTMLDivElement = stageN, view: HTMLDivElement = viewN;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const m = mv.current;
    let raf = 0, lastTime = 0, ready = false, pin = "";

    /* section height = one screen + the vertical distance the track has to travel */
    const measure = () => {
      m.max = LAST * view.clientHeight;   // one viewport of travel per card
      root.style.height = `${Math.round(stage.offsetHeight + m.max * RATIO)}px`;
    };
    /* pin the stage: fixed while the section is on screen, parked at its top before and its bottom after */
    const place = (where: "before" | "fixed" | "after") => {
      if (where === pin) return;
      pin = where;
      const s = stage.style;
      if (where === "fixed") { s.position = "fixed"; s.top = "0px"; s.bottom = "auto"; }
      else if (where === "after") { s.position = "absolute"; s.top = "auto"; s.bottom = "0px"; }
      else { s.position = "absolute"; s.top = "0px"; s.bottom = "auto"; }
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };

    function frame(now: number = performance.now()) {
      raf = 0;
      /* frame-rate independent easing: same feel at 60, 120 or 144 Hz */
      const dt = lastTime ? Math.min(now - lastTime, 34) / 1000 : 1 / 60;
      lastTime = now;

      const stageH = stage.offsetHeight, vh = view.clientHeight;
      const rect = root.getBoundingClientRect();
      place(rect.top > 0 ? "before" : rect.bottom < stageH ? "after" : "fixed");

      const dist = root.offsetHeight - stageH;
      if (dist <= 0 || vh <= 0) { lastTime = 0; return; }

      const target = clamp(-rect.top / dist);
      const max = m.max;
      if (!ready) { m.current = target; ready = true; }   // no tween on first paint / reload

      /* quick, soft settle (time constant ~70ms) */
      const k = 1 - Math.exp(-dt / SETTLE);
      let next = reduce ? target : m.current + (target - m.current) * k;
      if (Math.abs(target - next) * max < 0.2) next = target;   // sub-pixel: stop
      m.current = next;

      root.style.setProperty("--cp", next.toFixed(4));
      /* p = which card is on top (0 to LAST). Cards above p sit stacked and stay; the next one slides up over them */
      const p = next * LAST;
      const peek = Math.max(16, vh * 0.05);   // how much of each older card stays visible behind the top one (about 5%)
      itemRefs.current.forEach((el, i) => {
        if (!el) return;
        const d = i - p;
        let y = 0, sc = 1, br = 1, vis = true;
        if (d > 0) { y = Math.min(d, 1.2) * vh; vis = d < 1.2; }                       // still waiting below
        else {                                                                          // already placed: stays, sinks a little
          const dep = Math.min(-d, 3);
          y = -dep * peek; sc = 1 - dep * 0.03; br = Math.max(0.6, 1 - -d * 0.12); vis = -d < 3.5;
        }
        el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${sc.toFixed(3)})`;
        el.style.zIndex = String(i);
        el.style.filter = br < 1 ? `brightness(${br.toFixed(3)})` : "none";
        el.style.visibility = vis ? "visible" : "hidden";
        el.style.setProperty("--o", reduce ? "0" : clamp(d, -1, 1).toFixed(3));
      });

      const best = clamp(Math.round(p), 0, LAST);
      if (best !== activeRef.current) { activeRef.current = best; setActive(best); }

      if (next !== target) schedule(); else lastTime = 0;
    }

    const onResize = () => { measure(); schedule(); };
    measure();
    frame();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    ro?.observe(view);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* up / down arrow keys while the section is pinned */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.getAttribute("role") === "slider")) return;
      const root = rootRef.current, stage = stageRef.current;
      if (!root || !stage) return;
      const r = root.getBoundingClientRect();
      if (r.top > 1 || r.bottom < stage.offsetHeight - 1) return;
      const next = clamp(activeRef.current + (e.key === "ArrowDown" ? 1 : -1), 0, LAST);
      if (next === activeRef.current) return;   // at either end: let the page scroll on normally
      e.preventDefault();
      goTo(next);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo]);

  const shot = SHOTS[active];

  return (
    <section
      ref={rootRef} id="screens" aria-label="The screens" className="relative w-full"
      style={{
        height: `${SHOTS.length * 55}svh`,   /* placeholder; replaced by the measured height on mount */
        background: GD, color: "#fff", ...font,
        "--ch": "min(50svh, 500px)",                         /* phone card height, and the cap for the rest */
        "--cw": "min(90vw, calc(var(--ch) * 1.8))",          /* browser card width */
        "--chw": "min(var(--ch), calc(var(--cw) * 0.62))",   /* browser card height */
        "--cwp": "calc(var(--ch) * 0.6)",                    /* phone card width */
      } as CSSProperties}
    >
      <div ref={stageRef} className="absolute inset-x-0 top-0 flex flex-col overflow-hidden py-6" style={{ height: "100svh" }}>
        {/* heading + group tabs */}
        <div className="shrink-0 px-6 md:px-14">
          <div className={`${WRAP} flex flex-wrap items-end justify-between gap-x-8 gap-y-4`}>
            <div className="min-w-0">
              <Kicker color={GOLD}>The screens</Kicker>
              <h2 className="max-w-2xl" style={{ ...H2, fontSize: "clamp(1.7rem, 3.4vw, 2.75rem)" }}>Sixteen screens, one shop.</h2>
            </div>
            <div role="tablist" aria-label="Screen groups" className="flex flex-wrap gap-2">
              {GROUPS.map((g) => {
                const on = shot.group === g;
                return (
                  <button key={g} role="tab" aria-selected={on} onClick={() => goTo(SHOTS.findIndex((s) => s.group === g))}
                    className="relative rounded-full border border-white/25 px-4 py-1.5 text-sm focus-visible:outline-2">
                    {on && <motion.span layoutId="scr-group" className="absolute -inset-px rounded-full" style={{ background: SAF }} transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                    <span className="relative font-semibold" style={{ color: on ? GD : "#fff" }}>{g}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* the vertical track: cards stack top to bottom and glide up as you scroll */}
        <div ref={viewRef} className="relative my-4 min-h-0 w-full flex-1 overflow-hidden">
          <ol className="absolute inset-0">
            {SHOTS.map((s, index) => (
              <li key={s.slug} ref={(el) => { itemRefs.current[index] = el; }} className="pointer-events-none absolute inset-0 flex items-center justify-center pt-[4svh] will-change-transform">
                <ShotCard shot={s} index={index} onSelect={goTo} />
              </li>
            ))}
          </ol>
          {/* the companion: a different little scene for each screen, coming and going with it */}
          <div aria-hidden className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center pt-[4svh]">
            <div className="relative" style={{ width: shot.device === "phone" ? "var(--cwp)" : "var(--cw)", height: shot.device === "phone" ? "var(--ch)" : "var(--chw)" }}>
              <AnimatePresence mode="wait">
                <Companion key={active} shot={shot} index={active} />
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* progress, caption and controls */}
        <div className="shrink-0 px-6 md:px-14">
          <div className={WRAP}>
            <div className="h-1 overflow-hidden rounded-full" style={{ background: "#ffffff26" }}>
              <div className="h-full origin-left rounded-full" style={{ background: SAF, transform: "scaleX(var(--cp, 0))" }} />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
              <div className="min-h-22 min-w-0 max-w-xl flex-1" aria-live="polite">
                <AnimatePresence mode="wait">
                  <motion.div key={active} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
                    <p className="text-sm opacity-60">{num(active)} / {num(LAST)} · {shot.group}</p>
                    <p className="mt-1 text-xl font-semibold">{shot.title}</p>
                    <p className="mt-1 opacity-75" style={bangla}>{shot.note}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="flex items-center gap-4">
                <span className="hidden text-xs opacity-60 md:inline">Scroll, or use ↑ ↓</span>
                <button disabled={active === 0} onClick={() => goTo(active - 1)} className="rounded-lg border border-white/30 px-5 py-2 disabled:opacity-30 focus-visible:outline">Back</button>
                <button disabled={active === LAST} onClick={() => goTo(active + 1)} className="rounded-lg px-5 py-2 font-semibold disabled:opacity-30 focus-visible:outline" style={{ background: SAF, color: GD }}>Next</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =====================================================================================
   THE PALETTE  (a shelf of paint tins + a live sale card that shows where each colour lives)
   Tap a tin: copies the hex and greys out everything on the card that does not use it.
   ===================================================================================== */
const PKEYS = ["green", "deep", "mint", "saffron", "red", "paper"] as const;
type PKey = (typeof PKEYS)[number];

function Tin({ i, on, onPick }: { i: number; on: boolean; onPick: () => void }) {
  const [name, c, role] = SWATCHES[i];
  const lid = c === GD ? INK : GD;
  return (
    <motion.button onClick={onPick} whileHover={{ y: -8 }} whileTap={{ scale: 0.96 }} transition={{ type: "spring", stiffness: 300, damping: 16 }}
      aria-pressed={on} aria-label={`${name}, ${c}, ${role}. Tap to copy`} className="relative mx-auto block w-full max-w-37.5 focus-visible:outline">
      <svg viewBox="0 0 140 150" className="block w-full" aria-hidden>
        <ellipse cx="70" cy="142" rx="52" ry="5" fill="#000" opacity=".14" />
        <rect x="16" y="28" width="108" height="112" rx="14" fill={c} stroke={GD} strokeWidth="3" />
        <rect x="16" y="28" width="108" height="14" rx="7" fill="#000" opacity=".1" />
        <rect x="24" y="8" width="92" height="24" rx="9" fill={lid} stroke={GD} strokeWidth="3" />
        <rect x="52" y="14" width="36" height="6" rx="3" fill="#fff" opacity=".35" />
        <rect x="24" y="58" width="92" height="56" rx="8" fill="#fff" opacity=".93" />
        <text x="70" y="80" textAnchor="middle" fontSize="12" fontWeight="800" fill={GD}>{name}</text>
        <text x="70" y="99" textAnchor="middle" fontSize="10" fontWeight="600" fill={INK} opacity=".6">{role}</text>
      </svg>
      <AnimatePresence>
        {on && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute right-3 top-0 grid h-7 w-7 place-items-center rounded-full text-sm font-semibold text-white" style={{ background: SAF, border: `2px solid ${GD}` }}>✓</motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

function Palette() {
  const [sel, setSel] = useState<PKey | null>(null);
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const pick = (i: number) => {
    const k = PKEYS[i], c = SWATCHES[i][1];
    navigator.clipboard?.writeText(c)?.catch(() => {});
    setSel((cur) => (cur === k ? null : k));
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1400);
  };

  /* every part of the card says which colour it uses; parts that do not belong to the chosen tin go grey */
  const live = (k: PKey) => sel === null || sel === k;
  const col = (k: PKey, c: string, grey = "#DAD7D0") => (live(k) ? c : grey);
  const ink = (k: PKey, c: string) => (live(k) ? c : "#9A968E");
  const tr = { duration: 0.3 };
  const si = sel ? PKEYS.indexOf(sel) : -1;

  return (
    <Section bg="#fff">
      <Kicker>The palette</Kicker>
      <h2 className="max-w-3xl" style={H2}>Three colours, three jobs.</h2>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed opacity-75">Green for money in, saffron for attention, red for money owed. Tap a tin to copy its colour and see where it lives on the sale card.</p>

      <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        {/* the shelf */}
        <div className="rounded-3xl p-6 md:p-8" style={{ background: BG }}>
          {[0, 3].map((r) => (
            <div key={r} className={r ? "mt-8" : ""}>
              <div className="grid grid-cols-3 gap-3 px-1 md:gap-5">
                {[0, 1, 2].map((k) => <Tin key={r + k} i={r + k} on={sel === PKEYS[r + k]} onPick={() => pick(r + k)} />)}
              </div>
              <div className="-mt-1.5 h-3.5 rounded-sm" style={{ background: "#8A6A45", boxShadow: "inset 0 3px 0 #A8855B, 0 6px 0 #00000014" }} />
            </div>
          ))}
          <div className="mt-8 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2" aria-live="polite">
            {si >= 0 ? (
              <>
                <span className="h-7 w-7 shrink-0 rounded-full border" style={{ background: SWATCHES[si][1], borderColor: "#0003" }} />
                <span className="font-semibold">{SWATCHES[si][0]}</span>
                <code className="rounded-md px-2 py-0.5 text-sm" style={{ background: GT, color: GD }}>{SWATCHES[si][1]}</code>
                <span className="text-sm opacity-60">{SWATCHES[si][2]}</span>
                {copied && <span className="text-sm font-semibold" style={{ color: G }}>Copied ✓</span>}
              </>
            ) : (
              <span className="text-sm opacity-60">Nothing picked yet. Tap any tin.</span>
            )}
          </div>
        </div>

        {/* the same colours at work */}
        <div className="mx-auto w-full max-w-90">
          <motion.div className="rounded-4xl p-2.5" animate={{ backgroundColor: col("deep", GD, "#C9C6BE") }} transition={tr}>
            <motion.div className="overflow-hidden rounded-3xl" animate={{ backgroundColor: col("paper", BG, "#ECEAE4") }} transition={tr}>
              <motion.div className="flex items-center justify-between px-4 py-3" animate={{ backgroundColor: col("green", G), color: ink("green", "#fff") }} transition={tr}>
                <div><p className="font-semibold leading-tight">Today’s sales</p><p className="text-xs opacity-75" style={bangla}>রহিম স্টোর</p></div>
                <p className="text-2xl font-extrabold">৳12,480</p>
              </motion.div>
              <div className="space-y-2.5 p-3.5">
                <div className="grid grid-cols-2 gap-2">
                  {[["Cash", "৳8,200"], ["bKash", "৳4,280"]].map(([t, v]) => (
                    <motion.div key={t} className="rounded-xl px-3 py-2.5" animate={{ backgroundColor: col("mint", GT), color: ink("mint", INK) }} transition={tr}>
                      <p className="text-xs opacity-65">{t}</p><p className="font-semibold">{v}</p>
                    </motion.div>
                  ))}
                </div>
                <motion.div className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm" animate={{ backgroundColor: col("mint", GT), color: ink("mint", INK) }} transition={tr}>
                  <span style={bangla}>চাল (মিনিকেট) ×2</span><b style={{ color: ink("green", G) }}>৳168</b>
                </motion.div>
                <div className="flex items-center gap-2.5 py-0.5">
                  <motion.span className="rounded-full px-3 py-1 text-xs font-semibold" animate={{ backgroundColor: col("saffron", SAF), color: ink("saffron", GD) }} transition={tr}>Low stock</motion.span>
                  <span className="text-sm" style={bangla}>সয়াবিন তেল · 4 left</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border px-3 py-2.5 text-sm" style={{ borderColor: "#0001", background: "#fff" }}>
                  <span>Momtaz Begum</span>
                  <motion.span className="rounded-full px-3 py-1 text-xs font-semibold" animate={{ backgroundColor: col("red", RED), color: ink("red", "#fff") }} transition={tr}>Due ৳1,240</motion.span>
                </div>
                <motion.div className="rounded-lg py-3 text-center font-semibold" animate={{ backgroundColor: col("green", G), color: ink("green", "#fff") }} transition={tr}>Complete sale</motion.div>
              </div>
            </motion.div>
          </motion.div>
          <p className="mt-4 text-center text-sm opacity-60">{sel ? "Everything in this colour stays lit." : "One shop, six colours. Pick a tin to light up its job."}</p>
        </div>
      </div>
    </Section>
  );
}

type RoadPhase = "Next" | "Planned" | "Exploring";
const ROAD: { t: string; d: string; p: RoadPhase }[] = [
  { t: "Online orders and catalog", d: "A shareable shop link. Customers browse your stock and order, no app to install.", p: "Next" },
  { t: "Delivery and riders", d: "Hand an order to a rider, follow it, and see the cash they bring back.", p: "Next" },
  { t: "bKash and Nagad links", d: "Send a payment link with the bill. Paid orders mark themselves.", p: "Next" },
  { t: "বাকি reminders by SMS", d: "A polite reminder goes out for you, in Bangla, when a due is late.", p: "Next" },
  { t: "Barcode scanning", d: "Point the phone camera at a packet. It lands on the bill or in stock.", p: "Planned" },
  { t: "Supplier reorder lists", d: "When oil runs low, Dokan drafts the order for the right supplier.", p: "Planned" },
  { t: "Receipt printing", d: "Thermal printer support, so the bill leaves with the customer.", p: "Planned" },
  { t: "Many shops, one owner", d: "A second counter or a new branch, all under one login.", p: "Planned" },
  { t: "Profit and demand insights", d: "Which items earn, which sit, and what to stock before Eid.", p: "Exploring" },
  { t: "Safe backup", d: "Optional encrypted backup, so a broken computer is never a lost shop.", p: "Exploring" },
];
const PHASE_C: Record<RoadPhase, string> = { Next: G, Planned: SAF, Exploring: "#56636A" };
const PHASE_INK: Record<RoadPhase, string> = { Next: G, Planned: "#8a5a00", Exploring: "#56636A" };
const PHASE_NOTE: Record<RoadPhase, string> = { Next: "Building now", Planned: "Designed, waiting its turn", Exploring: "Still being tested with owners" };

const GAP = 78;
const SX = (i: number) => 232 + i * GAP;
const STOP0 = SX(0);
const STOPN = SX(ROAD.length - 1);
const START_X = 96;                                   // the rider starts in front of the shop
const WHEEL_R = 14;
const ROLL = 180 / (Math.PI * WHEEL_R);               // degrees of wheel turn per px of travel
const ZONES: { k: RoadPhase; label: string; from: number; to: number }[] = [
  { k: "Next", label: "Building next", from: 190, to: 505 },
  { k: "Planned", label: "Planned", from: 505, to: 817 },
  { k: "Exploring", label: "Exploring", from: 817, to: 1000 },
];
const nearestStop = (x: number) => clamp(Math.round((x - STOP0) / GAP), 0, ROAD.length - 1);
const pillW = (s: string, size: number, max: number) => Math.min(max, Array.from(s).length * size * 0.58 + 28);

const SIGN_SPRING = { type: "spring", stiffness: 320, damping: 22 } as const;
const SIGN_V: Variants = {
  rest: { scale: 1, y: 0, transition: SIGN_SPRING },
  hover: { scale: 1.06, y: -3, transition: SIGN_SPRING },
  on: { scale: 1.12, y: -5, transition: SIGN_SPRING },
};

function GlyphPaths({ i }: { i: number }) {
  const p = { fill: "none", stroke: GD, strokeWidth: 1.8, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  return (
    <>
      {i === 0 && <g><path d="M6 11 H26 L24 27 H8Z" {...p} fill={GT} /><path d="M12 11 V9 a4 4 0 0 1 8 0 V11" {...p} /></g>}
      {i === 1 && <g><circle cx="9" cy="23" r="4" {...p} /><circle cx="23" cy="23" r="4" {...p} /><path d="M9 23 L14 14 H20 L23 23 M14 14 L12 10 H9" {...p} /></g>}
      {i === 2 && <g><rect x="9" y="4" width="14" height="24" rx="3" {...p} fill={GT} /><circle cx="16" cy="17" r="4" fill={SAF} stroke={GD} strokeWidth="1.5" /></g>}
      {i === 3 && <g><path d="M5 8 H27 V21 H15 L9 27 V21 H5Z" {...p} fill={GT} /><path d="M10 13 H22 M10 17 H18" {...p} /></g>}
      {i === 4 && <g><rect x="3" y="6" width="26" height="20" rx="2" {...p} />{[7, 10, 14, 17, 21, 24].map((x, k) => <path key={x} d={`M${x} 10 V22`} stroke={GD} strokeWidth={k % 2 ? 1 : 2} />)}<path d="M2 16 H30" stroke={RED} strokeWidth="1.6" /></g>}
      {i === 5 && <g><path d="M8 16 a8 8 0 0 1 14 -5 M24 16 a8 8 0 0 1 -14 5" {...p} /><path d="M22 6 v5 h-5 M10 26 v-5 h5" {...p} /></g>}
      {i === 6 && <g><rect x="8" y="4" width="16" height="8" {...p} /><rect x="5" y="12" width="22" height="10" rx="2" {...p} fill={GT} /><rect x="9" y="19" width="14" height="9" {...p} fill="#fff" /></g>}
      {i === 7 && <g><circle cx="16" cy="8" r="3" {...p} fill={SAF} /><circle cx="8" cy="24" r="3" {...p} fill={GT} /><circle cx="24" cy="24" r="3" {...p} fill={GT} /><path d="M16 11 V16 M16 16 H8 V21 M16 16 H24 V21" {...p} /></g>}
      {i === 8 && <g><path d="M4 24 L12 16 L18 20 L28 8" {...p} /><circle cx="28" cy="8" r="2.5" fill={SAF} stroke={GD} strokeWidth="1.4" /><path d="M4 28 H28" {...p} /></g>}
      {i === 9 && <g><path d="M9 22 a5 5 0 0 1 0 -10 a7 7 0 0 1 13 -2 a6 6 0 0 1 1 12Z" {...p} fill={GT} /><path d="M16 26 V16 M12 20 l4 -4 l4 4" {...p} /></g>}
    </>
  );
}

/* A wheel that rolls exactly as far as the rider travels (rot is derived from the rider's x). */
function Wheel({ cx, rot }: { cx: number; rot: MotionValue<number> }) {
  return (
    <g transform={`translate(${cx} -14)`}>
      <motion.g style={{ rotate: rot, ...BOX }}>
        <circle r={WHEEL_R} fill="#fff" fillOpacity=".5" stroke={INK} strokeWidth="3" />
        <path d="M-14 0 H14 M0 -14 V14 M-10 -10 L10 10 M10 -10 L-10 10" stroke={INK} strokeWidth="1" opacity=".55" />
        <circle r="3" fill={SAF} />
      </motion.g>
    </g>
  );
}

/* The delivery rider. Origin is the ground under the bike.
   Every moving part is derived from rx (position) and vel (velocity), nothing runs on its own clock. */
function Rider({ rx, vel, face, moving, still }: { rx: MotionValue<number>; vel: MotionValue<number>; face: MotionValue<number>; moving: boolean; still: boolean }) {
  const roll = useTransform(rx, (x) => x * ROLL);
  const bob = useTransform([rx, vel], ([x, v]: number[]) => -Math.abs(Math.sin(x / 11)) * 2.4 * Math.min(1, Math.abs(v) / 220));
  const leanTarget = useTransform(vel, [-800, 0, 800], [-5, 0, 5], { clamp: true });
  const lean = useSpring(leanTarget, { stiffness: 240, damping: 24 });
  const streak = useTransform(vel, (v) => clamp((Math.abs(v) - 140) / 360) * 0.85);
  return (
    <g>
      <ellipse cy="0" rx="46" ry="4" fill="#000" opacity=".25" />
      <motion.g style={still ? BOT : { y: bob, rotate: lean, ...BOT }}>
        {/* invisible, symmetric box: keeps the pivot (bottom centre) fixed whatever is drawn inside */}
        <rect x="-90" y="-120" width="180" height="120" fill="none" />
        <Wheel cx={-22} rot={roll} />
        <motion.g style={{ scaleX: face, ...BOX }}>
          <rect x="-90" y="-120" width="180" height="120" fill="none" />
          {!still && [0, 1, 2].map((k) => (
            <motion.path key={k} d={`M-54 ${-18 - k * 12} h-24`} stroke="#fff" strokeWidth="3" strokeLinecap="round" style={{ opacity: streak }} />
          ))}
          <rect x="-46" y="-72" width="26" height="24" rx="3" fill={SAF} stroke={GD} strokeWidth="2" /><rect x="-46" y="-62" width="26" height="4" fill={GD} opacity=".35" /><path d="M-33 -72 V-48" stroke={GD} strokeWidth="2" opacity=".5" />
          <path d="M-22 -14 L-6 -34 H10 L22 -14 M-6 -34 L2 -14 H-22 M10 -34 L13 -46 M6 -46 H19" stroke={G} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <g transform="translate(-23 -113) scale(.42)"><PersonArt who="staff" phone={false} mood={moving ? "cheer" : "happy"} /></g>
        </motion.g>
        <Wheel cx={22} rot={roll} />
      </motion.g>
    </g>
  );
}

type RoadSceneProps = {
  sel: number; picked: number[]; rx: MotionValue<number>; vel: MotionValue<number>; face: MotionValue<number>;
  moving: boolean; svgRef: RefObject<SVGSVGElement | null>;
  onSel: (i: number) => void;
  onGrab: (e: RPE<SVGRectElement>) => void; onDrag: (e: RPE<SVGRectElement>) => void; onDrop: () => void;
};

function RoadScene({ sel, picked, rx, vel, face, moving, svgRef, onSel, onGrab, onDrag, onDrop }: RoadSceneProps) {
  const still = !!useReducedMotion();
  const cur = ROAD[sel];
  const [hover, setHover] = useState<number | null>(null);
  const [kbd, setKbd] = useState<number | null>(null);
  const refs = useRef<(SVGGElement | null)[]>([]);

  /* speech bubble: follows the rider but is clamped inside the scene; the tail keeps pointing at the rider */
  const bw = pillW(cur.t, 13, 270);
  const bwRef = useRef(bw);
  bwRef.current = bw;
  const bx = useTransform(rx, (v) => clamp(v, bwRef.current / 2 + 10, 990 - bwRef.current / 2));
  const trail = useTransform(rx, (v) => Math.max(v, 176));

  const tw = hover === null ? 0 : pillW(ROAD[hover].t, 12, 250);
  const tx = hover === null ? 0 : clamp(SX(hover), tw / 2 + 8, 992 - tw / 2);

  const onKey = (e: RKE<SVGGElement>, i: number) => {
    const k = e.key;
    let n = i;
    if (k === "ArrowRight" || k === "ArrowDown") n = i + 1;
    else if (k === "ArrowLeft" || k === "ArrowUp") n = i - 1;
    else if (k === "Home") n = 0;
    else if (k === "End") n = ROAD.length - 1;
    else if (k === "Enter" || k === " ") { e.preventDefault(); onSel(i); return; }
    else return;
    e.preventDefault();
    n = clamp(n, 0, ROAD.length - 1);
    onSel(n);
    refs.current[n]?.focus({ preventScroll: true });
  };

  return (
    <svg ref={svgRef} viewBox="0 0 1000 440" className="block w-full select-none" role="group" aria-label="A road leading away from Rahima's shop. Each signpost is a planned feature. Drag the rider or use the arrow keys to travel along it.">
      <defs>
        <linearGradient id="nx-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#EAF5F2" /><stop offset="1" stopColor="#D5E8E3" /></linearGradient>
        <radialGradient id="nx-sun"><stop offset="0" stopColor="#FFE9A8" stopOpacity=".95" /><stop offset="1" stopColor="#FFE9A8" stopOpacity="0" /></radialGradient>
        <linearGradient id="nx-fog" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#E1EFEB" stopOpacity="0" /><stop offset="1" stopColor="#E1EFEB" stopOpacity=".8" /></linearGradient>
      </defs>
      <rect width="1000" height="440" fill="url(#nx-sky)" />
      <circle cx="900" cy="84" r="130" fill="url(#nx-sun)" />
      <motion.g animate={still ? undefined : { x: [0, 36, 0] }} transition={{ repeat: Infinity, duration: 26, ease: "easeInOut" }} opacity=".9">
        <path d="M300 96 a14 14 0 0 1 2-27 a20 20 0 0 1 38-4 a16 16 0 0 1 8 31Z" fill="#fff" /><path d="M640 128 a12 12 0 0 1 2-22 a16 16 0 0 1 30-3 a13 13 0 0 1 6 25Z" fill="#fff" />
      </motion.g>
      <motion.g animate={still ? undefined : { x: [0, -28, 0] }} transition={{ repeat: Infinity, duration: 32, ease: "easeInOut" }} opacity=".8">
        <path d="M760 70 a10 10 0 0 1 2-19 a14 14 0 0 1 26-3 a11 11 0 0 1 5 22Z" fill="#fff" />
      </motion.g>

      {/* zone banners and gates */}
      {ZONES.map((z) => {
        const cx = (z.from + z.to) / 2 + (z.k === "Next" ? 10 : 0);
        return <g key={z.k} transform={`translate(${cx - 62} 34)`}><rect width="124" height="28" rx="14" fill={PHASE_C[z.k]} /><text x="62" y="19" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#fff">{z.label}</text></g>;
      })}
      {[505, 817].map((x) => <path key={x} d={`M${x} 74 V346`} stroke={GD} strokeWidth="1.5" strokeDasharray="3 7" opacity=".35" />)}

      {/* ground, pavement, road: solid, then paving, then unbuilt */}
      <rect y="346" width="1000" height="94" fill="#B7CEC9" />
      <rect y="346" width="1000" height="10" fill="#CFC8B3" /><rect y="346" width="1000" height="2" fill="#B9B198" />
      <rect x="0" y="356" width="505" height="76" fill={GD} />
      <rect x="505" y="356" width="312" height="76" fill="#2F6A63" />
      <rect x="817" y="356" width="183" height="76" fill="#C5DAD5" stroke={GD} strokeWidth="2" strokeDasharray="6 8" />
      <line x1="0" x2="505" y1="394" y2="394" stroke="#fff" strokeWidth="3" strokeDasharray="22 18" opacity=".7" />
      <line x1="505" x2="817" y1="394" y2="394" stroke={SAF} strokeWidth="3" strokeDasharray="10 14" opacity=".85" />
      {/* the stretch already travelled: a gold line that grows exactly with the rider */}
      <motion.line x1="176" y1="394" x2={trail} y2="394" stroke={GOLD} strokeWidth="4" strokeLinecap="round" />
      {/* roadworks where the road is still being laid */}
      {[512, 528].map((x) => <g key={x}><path d={`M${x} 356 l8 -22 l8 22Z`} fill={SAF} stroke={GD} strokeWidth="1.5" strokeLinejoin="round" /><rect x={x + 3} y="344" width="10" height="3.5" fill="#fff" /></g>)}
      <g transform="translate(796 330)"><rect width="42" height="9" rx="2" fill="#fff" stroke={GD} strokeWidth="1.5" />{[0, 1, 2, 3].map((k) => <path key={k} d={`M${k * 11 + 2} 9 l6 -9 h5 l-6 9Z`} fill={SAF} />)}<rect x="4" y="9" width="3" height="17" fill={GD} /><rect x="35" y="9" width="3" height="17" fill={GD} /></g>
      <rect x="800" y="0" width="200" height="440" fill="url(#nx-fog)" pointerEvents="none" opacity=".7" />

      {/* Rahima's shop at the start of the road */}
      <g>
        <rect x="14" y="200" width="160" height="146" rx="6" fill={BG} />
        <rect x="14" y="192" width="160" height="10" rx="3" fill={GD} />
        {Array.from({ length: 8 }).map((_, k) => <g key={k}><rect x={14 + k * 20} y="202" width="20.5" height="22" fill={k % 2 ? BG : SAF} /><path d={`M${14 + k * 20} 224 a10 10 0 0 0 20 0Z`} fill={k % 2 ? BG : SAF} /></g>)}
        <rect x="32" y="244" width="124" height="102" fill="#EDE6D3" />
        <rect x="32" y="244" width="124" height="6" fill={G} />
        {[282, 318].map((y) => <rect key={y} x="32" y={y} width="124" height="5" fill={GD} opacity=".85" />)}
        {[0, 1, 2].map((k) => <g key={k} transform={`translate(${40 + k * 38} 255) scale(.5)`}><Jar x={0} y={0} i={k} /></g>)}
        {[3, 4, 5].map((k, j) => <g key={k} transform={`translate(${40 + j * 38} 291) scale(.5)`}><Jar x={0} y={0} i={k} /></g>)}
        <rect x="32" y="326" width="124" height="20" fill={G} />
        <rect x="30" y="156" width="128" height="36" rx="10" fill={G} stroke={GD} strokeWidth="3" />
        <text x="94" y="181" textAnchor="middle" fontSize="18" fontWeight="600" fill="#fff" style={bangla}>রহিম স্টোর</text>
        <g transform="translate(150 252) scale(.5)"><PersonArt who="owner" wave /></g>
      </g>

      {/* signposts: a tablist with a roving tabindex */}
      <g role="tablist" aria-label="Planned features" aria-orientation="horizontal">
        {ROAD.map((r, i) => {
          const on = sel === i, got = picked.includes(i);
          return (
            <g key={r.t} transform={`translate(${SX(i)} 0)`}>
              <motion.g
                ref={(el) => { refs.current[i] = el; }}
                role="tab" tabIndex={on ? 0 : -1} aria-selected={on} aria-controls="road-detail"
                aria-label={`${r.t}, ${r.p}${got ? ", on your list" : ""}`}
                initial="rest" animate={on ? "on" : "rest"} whileHover={on ? "on" : "hover"}
                onClick={() => onSel(i)}
                onKeyDown={(e: RKE<SVGGElement>) => onKey(e, i)}
                onFocus={(e: React.FocusEvent<SVGGElement>) => setKbd(e.currentTarget.matches(":focus-visible") ? i : null)}
                onBlur={() => setKbd((k) => (k === i ? null : k))}
                onPointerEnter={(e: RPE<SVGGElement>) => { if (e.pointerType === "mouse") setHover(i); }}
                onPointerLeave={() => setHover((h) => (h === i ? null : h))}
                style={{ cursor: "pointer", outline: "none" }}
              >
                {/* generous hit area: sign and pole */}
                <rect x="-38" y="140" width="76" height="206" fill="transparent" />
                <rect x="-3" y="200" width="6" height="146" fill="#8A6A45" /><rect x="-3" y="200" width="2" height="146" fill="#A8855B" />
                <ellipse cy="346" rx="12" ry="3" fill="#000" opacity=".15" />

                {kbd === i && (
                  <g pointerEvents="none">
                    <rect x="-47" y="134" width="94" height="94" rx="23" fill="none" stroke="#fff" strokeWidth="6" />
                    <rect x="-47" y="134" width="94" height="94" rx="23" fill="none" stroke={INK} strokeWidth="3" />
                  </g>
                )}

                <motion.g variants={SIGN_V} style={BOT}>
                  {/* fixed pivot: symmetric box, bottom centre at the foot of the sign */}
                  <rect x="-42" y="140" width="84" height="80" fill="none" />
                  {on && (
                    <motion.rect x="-38" y="144" width="76" height="76" rx="18" fill="none" stroke={SAF} strokeWidth="3"
                      initial={{ opacity: 1 }} animate={still ? { opacity: 1 } : { opacity: [1, 0.3, 1] }} transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }} />
                  )}
                  <g transform="translate(-32 150)" opacity={r.p === "Exploring" && !on ? 0.85 : 1}>
                    <rect width="64" height="64" rx="12" fill="#fff" stroke={GD} strokeWidth="3" strokeDasharray={r.p === "Exploring" ? "6 4" : undefined} />
                    <rect x="3" y="3" width="58" height="9" rx="4.5" fill={PHASE_C[r.p]} opacity=".9" />
                    <g transform="translate(8 10) scale(1.5)"><GlyphPaths i={i} /></g>
                  </g>
                  <AnimatePresence>
                    {got && (
                      <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: "spring", stiffness: 420, damping: 16 }} style={BOX}>
                        <circle cx="30" cy="152" r="11" fill={SAF} stroke={GD} strokeWidth="2" /><text x="30" y="157" textAnchor="middle" fontSize="13" fontWeight="800" fill={GD}>★</text>
                      </motion.g>
                    )}
                  </AnimatePresence>
                </motion.g>
              </motion.g>
            </g>
          );
        })}
      </g>

      {/* hover label for the sign under the mouse */}
      <AnimatePresence>
        {hover !== null && hover !== sel && (
          <motion.g key={hover} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.14 }} pointerEvents="none">
            <g transform={`translate(${tx} 108)`}>
              <rect x={-tw / 2} width={tw} height="26" rx="10" fill={INK} />
              <text y="17.5" textAnchor="middle" fontSize="12" fontWeight="600" fill="#fff" style={bangla}>{ROAD[hover].t}</text>
            </g>
            <path d={`M${SX(hover) - 6} 134 l6 8 l6 -8Z`} fill={INK} />
          </motion.g>
        )}
      </AnimatePresence>

      {/* speech bubble: new text pops in at once, so it never lags behind the rider */}
      <motion.g style={{ x: bx, y: 248 }} pointerEvents="none">
        <motion.g key={sel} initial={{ opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 26 }} style={BOT}>
          <rect x={-bw / 2} width={bw} height="30" rx="12" fill="#fff" />
          <text y="20" textAnchor="middle" fontSize="13" fontWeight="600" fill={PHASE_INK[cur.p]} style={bangla}>{cur.t}</text>
        </motion.g>
      </motion.g>
      <motion.g style={{ x: rx, y: 278 }} pointerEvents="none"><path d="M-7 0 l7 10 l7 -10Z" fill="#fff" /></motion.g>

      {/* the rider, and a grab handle on top of it */}
      <motion.g style={{ x: rx, y: 400 }}>
        <g pointerEvents="none"><Rider rx={rx} vel={vel} face={face} moving={moving} still={still} /></g>
        <rect x="-52" y="-130" width="104" height="138" fill="transparent" className="cursor-grab touch-none active:cursor-grabbing"
          onPointerDown={onGrab} onPointerMove={onDrag} onPointerUp={onDrop} onPointerCancel={onDrop} />
      </motion.g>
    </svg>
  );
}

function NextUp() {
  const reduce = !!useReducedMotion();
  const [sel, setSel] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [moving, setMoving] = useState(false);
  const [picked, setPicked] = useState<number[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const ctl = useRef<{ stop: () => void } | null>(null);
  const drag = useRef<{ off: number } | null>(null);
  const started = useRef(false);
  const selRef = useRef(0);
  selRef.current = sel;

  /* rx is the rider's x in scene units. Everything that moves is derived from it. */
  const rx = useMotionValue(START_X);
  const vel = useVelocity(rx);
  const face = useMotionValue(1);   // +1 faces right, -1 faces left

  /* critically damped: no overshoot, and a re-target mid-ride keeps its velocity */
  const glide = useCallback((to: number) => {
    ctl.current?.stop();
    if (reduce) { rx.set(to); return; }
    ctl.current = animate(rx, to, { type: "spring", stiffness: 85, damping: 19, restDelta: 0.25, restSpeed: 3 });
  }, [rx, reduce]);

  useEffect(() => () => ctl.current?.stop(), []);

  /* turn around smoothly */
  useEffect(() => {
    const c = animate(face, dir, { duration: reduce ? 0 : 0.28, ease: [0.4, 0, 0.2, 1] });
    return () => c.stop();
  }, [dir, reduce, face]);

  /* "moving" with a little hysteresis so the face does not flicker */
  useMotionValueEvent(vel, "change", (v) => { const a = Math.abs(v); setMoving((m) => (m ? a > 8 : a > 30)); });

  /* the first time the scene is on screen, the rider drives out of the shop to the first sign */
  const inView = useInView(box, { once: true, margin: "0px 0px -15% 0px" });
  useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;
    glide(SX(selRef.current));
  }, [inView, glide]);

  const go = (i: number) => {
    const n = clamp(i, 0, ROAD.length - 1);
    if (n !== sel) { setDir(SX(n) < rx.get() ? -1 : 1); setSel(n); }
    glide(SX(n));
  };

  /* on narrow screens the strip scrolls; keep the chosen sign centred */
  useEffect(() => {
    const sc = scroller.current, b = box.current;
    if (!sc || !b || drag.current) return;
    const max = sc.scrollWidth - sc.clientWidth;
    if (max <= 0) return;
    const left = clamp(b.offsetLeft + (SX(sel) / 1000) * b.offsetWidth - sc.clientWidth / 2, 0, max);
    sc.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
  }, [sel, reduce]);

  /* drag the rider; the nearest sign is selected live and the rider snaps to it on release */
  const toX = (clientX: number) => { const r = svgRef.current!.getBoundingClientRect(); return ((clientX - r.left) / r.width) * 1000; };
  const onGrab = (e: RPE<SVGRectElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    ctl.current?.stop();
    drag.current = { off: rx.get() - toX(e.clientX) };
  };
  const onDrag = (e: RPE<SVGRectElement>) => {
    const d = drag.current; if (!d) return;
    const x = clamp(toX(e.clientX) + d.off, STOP0 - 24, STOPN + 24);
    const dx = x - rx.get();
    if (Math.abs(dx) > 0.5) setDir(dx < 0 ? -1 : 1);
    rx.set(x);
    setSel(nearestStop(x));
  };
  const onDrop = () => {
    if (!drag.current) return;
    drag.current = null;
    glide(SX(nearestStop(rx.get())));
  };

  const cur = ROAD[sel], on = picked.includes(sel);
  const toggle = () => setPicked((s) => (s.includes(sel) ? s.filter((x) => x !== sel) : [...s, sel]));
  const list = [...picked].sort((a, b) => a - b);

  return (
    <Section>
      <Kicker>What comes next</Kicker>
      <h2 className="max-w-3xl" style={H2}>Today Dokan runs the counter. Next it reaches past it.</h2>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed opacity-75">Orders from home, riders, payments and a clearer picture of your money. Here is the road we plan to build, in order. Tap a sign, or drag the rider along the road.</p>

      <div ref={scroller} className="relative -mx-6 mt-12 overflow-x-auto overscroll-x-contain px-6 scrollbar-none md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
        <div ref={box} className="relative min-w-205 overflow-hidden rounded-4xl" style={{ background: GT }}>
          <RoadScene sel={sel} picked={picked} rx={rx} vel={vel} face={face} moving={moving} svgRef={svgRef} onSel={go} onGrab={onGrab} onDrag={onDrag} onDrop={onDrop} />
        </div>
      </div>

      {/* one tick per stop: where you are on the road, and a bigger target to tap on a phone */}
      <div className="mt-3 flex gap-1.5" aria-hidden>
        {ROAD.map((r, i) => (
          <button key={r.t} tabIndex={-1} onClick={() => go(i)} className="flex h-6 flex-1 items-center">
            <span className="block w-full rounded-full transition-all duration-300" style={{ height: i === sel ? 8 : 5, background: PHASE_C[r.p], opacity: i <= sel ? 1 : 0.28 }} />
          </button>
        ))}
      </div>

      <div id="road-detail" role="tabpanel" className="mt-3 grid items-center gap-6 rounded-2xl bg-white p-5 md:grid-cols-[1fr_auto] md:p-6" style={{ boxShadow: "inset 0 0 0 1px #0002" }}>
        <div className="min-h-30" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={sel} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.14 }}>
              <p className="flex flex-wrap items-center gap-x-3 text-sm opacity-70"><span className="rounded-full px-3 py-1 text-xs font-semibold text-white" style={{ background: PHASE_C[cur.p] }}>{cur.p}</span>{PHASE_NOTE[cur.p]} · {sel + 1} of {ROAD.length}</p>
              <p className="mt-2 text-xl font-semibold" style={bangla}>{cur.t}</p>
              <p className="mt-1 max-w-xl opacity-70" style={bangla}>{cur.d}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={toggle} aria-pressed={on} className="rounded-lg border px-5 py-2.5 font-semibold transition-colors focus-visible:outline-2" style={{ borderColor: on ? SAF : "#0002", background: on ? "#F8EBCB" : "#fff", color: on ? "#8a5a00" : INK }}>{on ? "★ On my list" : "☆ I would use this"}</button>
          <button disabled={sel === 0} onClick={() => go(sel - 1)} className="rounded-lg border px-5 py-2.5 transition-opacity focus-visible:outline-2 disabled:opacity-30" style={{ borderColor: "#0003" }}>Back</button>
          <button disabled={sel === ROAD.length - 1} onClick={() => go(sel + 1)} className="rounded-lg px-5 py-2.5 font-semibold text-white transition-opacity focus-visible:outline-2 disabled:opacity-30" style={{ background: G }}>Next stop</button>
        </div>
      </div>

      <div className="mt-4 min-h-8" aria-live="polite">
        <p className="text-sm opacity-60">{list.length ? `On your list: ${list.length} of ${ROAD.length}. Those would move up the road.` : "Star the stops you would use first. On a keyboard, use ← → to travel."}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <AnimatePresence initial={false}>
            {list.map((i) => (
              <motion.button key={i} layout initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }} transition={{ type: "spring", stiffness: 420, damping: 30 }}
                onClick={() => go(i)} className="rounded-full px-3 py-1 text-xs font-semibold focus-visible:outline-2" style={{ background: "#F8EBCB", color: "#8a5a00", ...bangla }}>★ {ROAD[i].t}</motion.button>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-16 grid gap-8 md:grid-cols-3">
        {[["No forced upgrade", "Everything here arrives as an update to the app you already run."], ["Counter stays offline", "New online features sync when the net is back. Selling never waits."], ["Built from shop talk", "The order follows what owners ask for, not what is easiest to ship."]].map(([t, d]) => (
          <div key={t} className="border-t-4 pt-4" style={{ borderColor: G }}><h3 className="font-semibold">{t}</h3><p className="mt-2 opacity-70" style={bangla}>{d}</p></div>
        ))}
      </div>
    </Section>
  );
}


/* ---------- About me: the maker's desk ---------- */
function About() {
  const reduce = useReducedMotion();
  const svg = useRef<SVGSVGElement>(null);
  const rx = useMotionValue(0), ry = useMotionValue(0);
  const lx = useSpring(rx, { stiffness: 120, damping: 18 }), ly = useSpring(ry, { stiffness: 120, damping: 18 });
  const [on, setOn] = useState(true);
  const [hi, setHi] = useState(false);
  const [tip, setTip] = useState<number | null>(null);
  useEffect(() => {
    const f = (e: PointerEvent) => {
      const r = svg.current?.getBoundingClientRect(); if (!r) return;
      rx.set(Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width * 0.5)) / (window.innerWidth / 2))) * 2.4);
      ry.set(Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.45)) / (window.innerHeight / 2))) * 1.8);
    };
    window.addEventListener("pointermove", f); return () => window.removeEventListener("pointermove", f);
  }, [rx, ry]);
  return (
    <section style={{ background: INK, color: "#fff", ...font }} className={PAD}>
      <div className={`${WRAP} grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]`}>
        <div className="overflow-hidden rounded-3xl p-3" style={{ background: GD }}>
          <svg ref={svg} viewBox="0 0 520 380" className="w-full">
            <rect width="520" height="380" fill="#0C4F48" />
            <g transform="translate(346 44)"><rect width="124" height="88" rx="8" fill={BG} stroke="#8A6A45" strokeWidth="5" /><rect x="10" y="10" width="104" height="68" rx="4" fill={G} /><text x="62" y="52" textAnchor="middle" fontSize="26" fill="#fff" style={bangla} fontWeight="600">খালেদ</text></g>
            <rect x="24" y="150" width="230" height="8" rx="3" fill="#8A6A45" />
            {ABOUT.skills.slice(0, 4).map((s, k) => (
              <g key={s + k} onPointerEnter={() => setTip(k)} onPointerLeave={() => setTip(null)} tabIndex={0} onFocus={() => setTip(k)} onBlur={() => setTip(null)} style={{ cursor: "default" }}>
                <motion.g whileHover={{ y: -5 }}><Jar x={34 + k * 54} y={92} i={k} label={s.slice(0, 2).toUpperCase()} /></motion.g>
              </g>))}
            <AnimatePresence>{tip !== null && ABOUT.skills[tip] && <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} pointerEvents="none"><rect x={24 + tip * 54} y="56" width={ABOUT.skills[tip].length * 8 + 22} height="26" rx="8" fill={INK} /><text x={35 + tip * 54} y="73" fontSize="12" fill="#fff">{ABOUT.skills[tip]}</text></motion.g>}</AnimatePresence>
            {/* character */}
            <g role="button" tabIndex={0} aria-label="Say hi" onClick={() => setHi(!hi)} onKeyDown={(e) => { if (e.key === "Enter") setHi(!hi); }} style={{ cursor: "pointer" }} transform="translate(196 124) scale(.95)"><PersonArt who="me" lookX={lx} lookY={ly} /></g>
            <AnimatePresence>{hi && <motion.g initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={{ transformBox: "fill-box", transformOrigin: "bottom left" }}><rect x="262" y="96" width="190" height="34" rx="14" fill="#fff" /><path d="M276 130 l-8 14 l20 -14Z" fill="#fff" /><text x="357" y="118" textAnchor="middle" fontSize="14" fontWeight="600" fill={INK}>Hi, I’m {ABOUT.name}</text></motion.g>}</AnimatePresence>
            {/* desk */}
            <rect x="30" y="292" width="460" height="16" rx="4" fill="#8A6A45" /><rect x="64" y="308" width="12" height="62" fill="#6E5334" /><rect x="444" y="308" width="12" height="62" fill="#6E5334" />
            <rect x="302" y="222" width="104" height="68" rx="5" fill={INK} /><rect x="307" y="227" width="94" height="58" rx="3" fill={BG} /><rect x="307" y="227" width="94" height="14" rx="3" fill={G} />
            {[0, 1, 2].map((k) => <rect key={k} x="314" y={250 + k * 10} width={[60, 46, 54][k]} height="5" rx="2.5" fill={k === 1 ? SAF : "#0002"} />)}
            <rect x="294" y="288" width="120" height="6" rx="3" fill="#CFC8B3" />
            <g transform="translate(130 262)"><rect width="26" height="28" rx="5" fill="#fff" /><path d="M26 8 q12 0 12 10 q0 8 -12 8" stroke="#fff" strokeWidth="4" fill="none" />
              {!reduce && [8, 16].map((x, k) => <motion.path key={x} d={`M${x} -4 q-5 -8 0 -14`} stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" animate={{ y: [0, -8], opacity: [0, 0.7, 0] }} transition={{ repeat: Infinity, duration: 2.2, delay: k * 0.7 }} />)}</g>
            {/* lamp + night */}
            <motion.rect width="520" height="380" fill="#041B18" pointerEvents="none" animate={{ opacity: on ? 0 : 0.6 }} />
            <motion.path d="M416 216 L330 292 L492 292Z" fill="#FFE9A8" pointerEvents="none" animate={{ opacity: on ? 0.22 : 0 }} />
            <g role="switch" aria-checked={on} aria-label="Desk lamp" tabIndex={0} onClick={() => setOn(!on)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setOn(!on); }} style={{ cursor: "pointer" }}>
              <rect x="444" y="284" width="40" height="8" rx="4" fill={GD} /><path d="M464 284 L464 240 L430 206" stroke={GD} strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M408 196 L446 210 L436 232 L398 218Z" fill={SAF} /><motion.circle cx="418" cy="222" r="7" animate={{ fill: on ? "#FFF3C4" : "#6b5a2a" }} />
            </g>
            <rect y="368" width="520" height="12" fill="#07332F" />
          </svg>
          <p className="px-3 pb-2 pt-3 text-sm opacity-60">Click the character to say hi, the lamp to switch it off, or hover the jars.</p>
        </div>
        <div>
          <Kicker>About me</Kicker>
          <h2 style={{ ...H, fontSize: "clamp(2.4rem, 6vw, 5rem)" }}>{ABOUT.name}</h2>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xl opacity-70"><span>{ABOUT.role}</span><span className="text-sm opacity-70">· {ABOUT.place}</span></p>
          <p className="mt-8 max-w-xl text-lg leading-relaxed opacity-85">{ABOUT.bio}</p>
          <p className="mt-6 text-sm opacity-60">{ABOUT.langs}</p>
          <div className="relative mt-10">
            <div className="absolute inset-x-0 top-0 h-0.75 rounded-full bg-white/25" />
            <div className="flex flex-wrap gap-x-5 gap-y-6">
              {ABOUT.links.map(([l, h], i) => (
                <motion.div key={l} className="relative pt-9" style={{ originX: 0.5, originY: 0 }} whileHover={{ rotate: i % 2 ? -8 : 8 }} transition={{ type: "spring", stiffness: 170, damping: 6 }}>
                  <span className="absolute left-1/2 top-0 h-9 w-px bg-white/50" />
                  <Link href={h} className="relative block rounded-xl px-6 py-3 pt-5 font-semibold focus-visible:outline" style={{ background: BG, color: INK }}>
                    <span className="absolute left-1/2 top-1.5 h-2 w-2 -translate-x-1/2 rounded-full" style={{ background: INK }} />{l}
                  </Link>
                </motion.div>))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function DukanPage() {
  return (
    <main className={`${sans.variable} ${bn.variable} overflow-x-clip`} style={{ background: BG }}>
      <Hero />
      <Roll bg="#fff" /><Compare />
      <Roll bg={BG} /><How />
      <Roll bg="#fff" /><Modules />
      <Roll bg={GD} /><Local />
      <Roll bg={BG} /><Setup />
      <Roll bg={GD} /><Screens />
      <Roll bg="#fff" /><Palette />
      <Roll bg={BG} /><NextUp />
      <Roll bg={INK} /><About />
    </main>
  );
}