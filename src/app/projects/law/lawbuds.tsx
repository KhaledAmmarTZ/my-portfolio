"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Newsreader, Instrument_Sans, Inter, Fraunces } from "next/font/google";

/* ------------------------------------------------------------------ */
/* Fonts                                                               */
/* ------------------------------------------------------------------ */
const serif = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-lb-serif" });
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-lb-sans" });
const inter = Inter({ subsets: ["latin"], variable: "--font-lb-inter" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-lb-fraunces" });
const S = "font-(family-name:--font-lb-serif)";

/* ------------------------------------------------------------------ */
/* EDIT THESE                                                          */
/* ------------------------------------------------------------------ */
// Export real frames from Figma into /public/images/lawbuds and set the path. No path = coded screen.
const SHOTS: Record<string, string | null> = {
  home: null, cases: null, caseDetail: null, addCase: null, tasks: null,
  expenses: null, team: null, deadlines: null, client: null, documents: null,
};
const FIGMA_URL = "https://www.figma.com/design/I6T788RuPz2TJwFc3EHFrE/Lawbuds";
const VIDEO_URL: string | null = null; // walkthrough of the Flutter app
const REPO_URL = "https://github.com/Abdullah7211/lawccheck";

const ME = {
  name: "Khaled Ammar",
  role: "UI/UX designer · Flutter frontend developer",
  bio: "I designed Lawbuds in Figma and then built the whole frontend myself, so every decision here was tested against real code, not only a prototype.",
  skills: ["User research", "Interaction design", "Design systems", "Usability review", "Flutter", "Dart"],
};

/* ------------------------------------------------------------------ */
/* Palette                                                             */
/* ------------------------------------------------------------------ */
const C = { ink: "#10244A", brass: "#B8862B", ok: "#1F7A55", warn: "#C77A1A", hold: "#6B7280", red: "#C8372D" };

/* ------------------------------------------------------------------ */
/* The lawyer's Wednesday (sample data from the High-Fid Home screen)  */
/* ------------------------------------------------------------------ */
type Ev = { t: number; name: string; meta: string; kind: "hearing" | "task" };
const DAY: Ev[] = [
  { t: 630, name: "Rahman vs Karim", meta: "CS-2024/118 · Rafiq Rahman · Court 4", kind: "hearing" },
  { t: 720, name: "Property Ownership Dispute", meta: "CS-2023/402 · Nusrat Traders Ltd", kind: "hearing" },
  { t: 870, name: "Commercial Contract Matter", meta: "CS-2024/077 · Nusrat Traders Ltd · Room 11", kind: "hearing" },
  { t: 960, name: "Draft written statement", meta: "Task · High priority", kind: "task" },
];
const START = 480; // 08:00
const END = 1080; // 18:00
const hm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const away = (d: number) => (d >= 60 ? `${Math.floor(d / 60)}h ${d % 60}m` : `${d}m`);

/* ------------------------------------------------------------------ */
/* Pain points: the heart of the case                                  */
/* ------------------------------------------------------------------ */
const pains = [
  { k: "dates", t: "“What is next?” takes three places to answer", before: "Paper diary, phone calendar and chat reminders, checked one after another.", cost: "A missed hearing is the one mistake that cannot be undone.", fix: "Home opens on the next hearing with a live countdown, then today’s agenda.", screen: "home" },
  { k: "case", t: "Case facts are scattered", before: "Court, judge and opposing counsel in a notebook. Files in folders. Dates in a diary.", cost: "Preparing for a hearing starts with gathering, not thinking.", fix: "A case is one spine with five tabs: Overview, Hearings, Documents, Expenses, Notes.", screen: "caseDetail" },
  { k: "delegate", t: "Delegation happens in chat", before: "“Please prepare the statement” sent in a message. No owner, no due date, no priority.", cost: "Work is asked for twice, or not done at all.", fix: "A task has an owner, a due date, a priority and a linked case.", screen: "tasks" },
  { k: "deadline", t: "Deadlines that are not hearings get forgotten", before: "Filing dates and licence renewals on sticky notes.", cost: "Quiet deadlines have loud consequences.", fix: "Deadlines & Reminders sorts everything into Upcoming, Overdue and Completed.", screen: "deadlines" },
  { k: "cost", t: "Costs are remembered at month end", before: "Receipts in a pocket, amounts in memory.", cost: "Court fees and travel are under-recorded, so the true cost of a case is unknown.", fix: "An expense is saved on the case, tagged Personal or Case-related, and totalled monthly.", screen: "expenses" },
  { k: "client", t: "Client conversations leave no trace", before: "Calls remembered, not recorded.", cost: "“What did we agree?” becomes a guess.", fix: "Each client has a communication log: pick the channel, write what was discussed, log it.", screen: "client" },
  { k: "docs", t: "The right document is never where you looked", before: "Files across phone, email and chat.", cost: "Minutes lost before a hearing, in the worst minutes.", fix: "One Pdf tab lists every document with the cases it belongs to, plus open and download.", screen: "documents" },
  { k: "team", t: "Paying juniors and clerks is tracked loosely", before: "Amounts and dates in a notebook.", cost: "Disputes over what was paid and when.", fix: "Each member has an amount, a frequency, a status and a payment history.", screen: "team" },
];

/* ------------------------------------------------------------------ */
/* Research                                                            */
/* ------------------------------------------------------------------ */
const matrix: [string, string, string, string, string][] = [
  ["Next hearing with countdown", "No", "No", "No", "Yes"],
  ["Case number, court, judge, opposing party", "No", "Partly", "No", "Yes"],
  ["Task with owner, due date, priority", "No", "Partly", "Yes", "Yes"],
  ["Task linked to a case", "No", "Partly", "No", "Yes"],
  ["Expenses tied to a case", "No", "No", "No", "Yes"],
  ["Client communication log", "No", "Yes", "No", "Yes"],
  ["Team payments", "No", "No", "No", "Yes"],
  ["BDT, +880 and DD/MM/YYYY by default", "Yes", "No", "No", "Yes"],
];

/* ------------------------------------------------------------------ */
/* Usability                                                           */
/* ------------------------------------------------------------------ */
const taps = [
  { t: "See the next hearing", n: 0, p: "Open the app. It is the Home card." },
  { t: "Find a case’s next hearing", n: 1, p: "Cases tab, read the row." },
  { t: "Start a new case", n: 1, p: "Home, New case." },
  { t: "Add a task", n: 2, p: "Tasks, Add Task." },
  { t: "Add a personal expense", n: 2, p: "Home, Expenses, Add." },
  { t: "Create a reminder", n: 2, p: "Home, Deadlines, Add." },
  { t: "Open a case’s hearing list", n: 3, p: "Cases, the case, Hearings." },
  { t: "Record a payment to staff", n: 3, p: "Home, Team, the member, Record payment." },
  { t: "Add an expense to a case", n: 4, p: "Cases, the case, Expenses, Add Expenses." },
];

type Status = "Met" | "Partly" | "Gap";
const heuristics: [string, Status, string][] = [
  ["Visibility of system status", "Met", "Status shows as a dot and a word (Active, Pending, On Hold). The hearing countdown and workload strip show what is coming."],
  ["Match with the real world", "Met", "Court, hearing, case number, ৳ amounts, +880 numbers and DD/MM/YYYY dates. No CRM vocabulary."],
  ["Consistency and standards", "Met", "Add and Edit forms share one layout. The primary button sits in the same place on every form."],
  ["Recognition over recall", "Met", "Labelled bottom tabs, a search field on every list, and filter pills instead of hidden menus."],
  ["Aesthetic and minimal design", "Met", "One filled button per screen. Secondary data is smaller and lighter."],
  ["User control and freedom", "Partly", "Edit screens exist for every record. Discard and delete confirmations are not shown in the frames."],
  ["Error prevention", "Partly", "Required fields carry an asterisk. Inline validation states are not designed yet."],
  ["Flexibility and efficiency", "Partly", "Quick actions on Home speed up frequent jobs. There are no bulk actions."],
  ["Help and documentation", "Partly", "A Help & support screen exists in the app. There are no in-context hints."],
  ["Recover from errors", "Gap", "Error messages and empty states are not in the High-Fid frames. This is the main gap to close."],
];

const testPlan = [
  ["Find out which hearing is next and where it is.", "Under 10 seconds, no wrong taps"],
  ["Add a new case with a client and a hearing date.", "Completed unaided"],
  ["Assign a task to the junior lawyer, due Friday.", "Completed unaided"],
  ["Record a court fee against a case.", "Completed in 4 taps or fewer"],
  ["Find the plaint for a given case.", "Under 20 seconds"],
];

/* ------------------------------------------------------------------ */
/* Decisions                                                           */
/* ------------------------------------------------------------------ */
const decisions = [
  { t: "Make the next hearing the biggest thing on Home", why: "It is the first question every lawyer carries into the day, so the answer gets the largest type and the strongest colour on the screen. The month calendar is still there, but it comes second.", cost: "Less room for secondary widgets above the fold. Weekly workload and the calendar sit lower and need a scroll." },
  { t: "Make the case the container for everything", why: "Hearings, documents, expenses and notes are tabs inside one case instead of separate top-level lists, so nothing is ever filed in the wrong place.", cost: "Deeper navigation. Adding a case expense takes four taps, which is the longest common path. The Expenses quick action on Home is the shortcut." },
  { t: "Mark only three fields as required on a case", why: "Case name, reference number and client are the minimum to track a matter. Judge, opposing counsel and filing date matter, but a lawyer in a corridor should be able to save now and finish later.", cost: "Optional fields can stay empty, so some records will be thin. The edit screen makes completing them easy." },
  { t: "Never rely on colour alone for status", why: "Every status pairs a dot with a word. This keeps the list readable in bright sun, on a dim screen and for colour-blind users.", cost: "Slightly wider rows. We accepted it." },
];

/* ------------------------------------------------------------------ */
/* Build                                                               */
/* ------------------------------------------------------------------ */
const widgets = ["Bottom nav", "Drawer", "Calendar", "Buttons", "Text fields", "Snackbars", "Quick actions", "Sub-page header", "Profile avatar", "PDF actions"];
const extraScreens = ["Forgot password", "Two-step verification", "Change password", "Edit profile", "Language", "Privacy policy", "Help & support"];

/* ------------------------------------------------------------------ */
/* Helpers: type, icons                                                */
/* ------------------------------------------------------------------ */
const dot = (c: string) => <i className="inline-block size-1.5 rounded-full align-middle" style={{ background: c }} />;

const FI = "var(--font-lb-inter), Inter, sans-serif";
const FS = '"SF Pro", -apple-system, BlinkMacSystemFont, var(--font-lb-inter), sans-serif';
const FF = "var(--font-lb-fraunces), Fraunces, serif";
const T = (fs: number, fw: number, lh: number, ff = FI, ls?: number): CSSProperties => ({
  fontSize: fs, fontWeight: fw, lineHeight: lh, fontFamily: ff, ...(ls !== undefined && { letterSpacing: ls }),
});

const ICONS: Record<string, ReactNode> = {
  search: <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></>,
  bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></>,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  left: <path d="m15 18-6-6 6-6" />,
  right: <path d="m9 18 6-6-6-6" />,
  down: <path d="m6 9 6 6 6-6" />,
  check: <path d="M20 6 9 17l-5-5" />,
  arrow: <><path d="M7 7h10v10" /><path d="M7 17 17 7" /></>,
  pin: <><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>,
  plus: <path d="M5 12h14M12 5v14" />,
  user: <><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>,
  briefcase: <><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></>,
  tasks: <><path d="m9 11 3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></>,
  clock: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
  wallet: <><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" /></>,
  download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" /></>,
  home: <><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" /></>,
  file: <><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8M16 13H8M16 17H8" /></>,
  edit: <><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /><path d="m15 5 4 4" /></>,
};
function Ico({ n, s = 20 }: { n: string; s?: number }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[n]}</svg>;
}

const FIG_NAV: [string, string][] = [["Home", "home"], ["Cases", "briefcase"], ["Clients", "user"], ["Tasks", "tasks"], ["PDF", "file"]];

/* ------------------------------------------------------------------ */
/* Home: exact Figma frame (393 x 852) scaled into the phone           */
/* ------------------------------------------------------------------ */
const Z = 276 / 393; // phone inner width / Figma frame width
const EVENT_DAYS = [3, 4, 7, 9, 12, 13, 17, 19, 21, 24, 27, 30]; // green dots, Oct 2026
type Cell = { d: number; shift: number };
const QUICK: [string, string][] = [["New case", "plus"], ["Clients", "user"], ["Cases", "briefcase"], ["Tasks", "tasks"], ["Team", "users"], ["Deadlines", "clock"], ["Expenses", "wallet"], ["Export", "download"]];
const ACTIVITY = [
  ["Nadia", "uploaded Witness_Statement.pdf", "CS-2024/077 · 12m ago"],
  ["Imran", "completed “Collect exhibits”", "CS-2023/310 · 1h ago"],
  ["Nusrat Traders", "paid invoice #1042", "Billing · 3h ago"],
];

/* Week view: exact Figma columns (122 x 230 each, scrolls sideways) */
type WeekItem = { t: string; title: string; sub: string; kind: "task" | "hearing"; high?: boolean; a: number };
const WEEK_ITEMS: Record<string, WeekItem[]> = {
  "2026-10-25": [{ t: "14:00", title: "Collect client documents", sub: "Nusrat Traders Ltd", kind: "task", a: 0.1 }],
  "2026-10-27": [{ t: "10:00", title: "Review motion", sub: "CS-2024/077", kind: "task", high: true, a: 0.2 }],
  "2026-10-28": [
    { t: "10:00", title: "Draft written statement", sub: "CS-2024/077", kind: "task", high: true, a: 0.2 },
    { t: "14:30", title: "Commercial Contract Matter", sub: "CS-2024/077 · Nusrat Traders Ltd · Room 11", kind: "hearing", a: 0 },
  ],
  "2026-10-29": [
    { t: "11:00", title: "Review settlement terms", sub: "Nusrat Traders Ltd", kind: "task", a: 0.2 },
    { t: "15:00", title: "Pre-trial conference", sub: "CS-2024/102 · Room 6", kind: "hearing", a: 0 },
  ],
  "2026-10-30": [{ t: "09:30", title: "Submit compliance report", sub: "Delta Co.", kind: "task", high: true, a: 0.1 }],
};
const DOW = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

function WeekView({ cells, year, month, sel, onPick }: { cells: Cell[]; year: number; month: number; sel: number; onPick: (c: Cell) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const idx = cells.findIndex((c) => c.shift === 0 && c.d === sel);
  useEffect(() => {
    ref.current?.scrollTo({ left: Math.max(0, idx) * 122 - 119, behavior: "smooth" });
  }, [idx, year, month, sel]);

  return (
    <div ref={ref} className="mt-3 flex overflow-x-auto rounded-b-lg scrollbar-none [&::-webkit-scrollbar]:hidden">
      {cells.map((c, i) => {
        const dt = new Date(year, month + c.shift, c.d);
        const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
        const on = i === idx;
        const items = WEEK_ITEMS[key] ?? [];
        return (
          <div key={key} role="button" tabIndex={0} aria-pressed={on} onClick={() => onPick(c)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onPick(c)}
            className="flex h-57.5 w-30.5 shrink-0 cursor-pointer flex-col gap-1 border-[0.5px] border-[#E2E1DC] px-0.5 py-1">
            <div className={`flex h-14 w-full flex-col items-center justify-center ${on ? "rounded-lg bg-[#172B4D]" : "rounded-xl"}`}>
              <span style={{ ...T(10, 600, 1.5, FI, 0.5), color: on ? "rgba(255,254,254,0.7)" : "#5E6C84" }}>{DOW[dt.getDay()]}</span>
              <span style={{ ...T(20, 600, 1.25, FF), color: on ? "#F5F4F0" : "#172B4D" }}>{dt.getDate()}</span>
              {on && <i className="mt-0.5 size-1 rounded-full bg-[#F5F4F0]" />}
            </div>
            {items.map((it) => {
              const hearing = it.kind === "hearing";
              return (
                <div key={it.title} className="rounded-lg p-1.5"
                  style={hearing ? { background: "#172B4D" } : { background: `rgba(47,157,90,${it.a})`, border: "1px solid rgba(47,157,90,0.3)" }}>
                  <div className="flex items-center gap-1" style={{ color: hearing ? "rgba(255,254,254,0.7)" : "#2F9E5B" }}>
                    <Ico n="clock" s={10} /><span style={T(11, 600, 1.25)}>{it.t}</span>
                  </div>
                  <p className="pt-1" style={{ ...T(11, 600, 1.25), color: hearing ? "#F5F4F0" : "#172B4D" }}>{it.title}</p>
                  <p className="pt-1" style={{ ...T(10, 400, 1.25), color: hearing ? "rgba(255,254,254,0.6)" : "#5E6C84" }}>{it.sub}</p>
                  {it.high && <span className="mt-1.5 inline-block rounded bg-[#E5484D] px-1 text-[#F5F4F0]" style={T(9, 700, 1.25)}>HIGH</span>}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function HomeScreen({ now = 770 }: { now?: number }) {
  const next = DAY.find((e) => e.kind === "hearing" && e.t > now);
  const bars = [33, 22, 44, 11, 55, 4.39, 22];
  const [mode, setMode] = useState<"Month" | "Week">("Month");
  const [selectedDay, setSelectedDay] = useState(28);
  const [monthOffset, setMonthOffset] = useState(0);

  const monthDate = new Date(2026, 9 + monthOffset, 1);
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const monthName = monthDate.toLocaleString("en-US", { month: "long" });
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const sel = Math.min(selectedDay, daysInMonth);
  const demoDay = monthOffset === 0 && sel === 28;
  const weekday = new Date(year, month, sel).toLocaleString("en-US", { weekday: "long" });

  const cells: Cell[] = [];
  if (mode === "Month") {
    const first = new Date(year, month, 1).getDay();
    const prevDays = new Date(year, month, 0).getDate();
    for (let i = 0; i < first; i++) cells.push({ d: prevDays - first + 1 + i, shift: -1 });
    for (let d = 1; d <= daysInMonth; d++) cells.push({ d, shift: 0 });
    for (let d = 1; cells.length % 7; d++) cells.push({ d, shift: 1 });
  } else {
    const start = sel - new Date(year, month, sel).getDay();
    for (let i = 0; i < 7; i++) {
      const dt = new Date(year, month, start + i);
      cells.push({ d: dt.getDate(), shift: (dt.getFullYear() - year) * 12 + dt.getMonth() - month });
    }
  }
  const pick = (c: Cell) => { if (c.shift) setMonthOffset((v) => v + c.shift); setSelectedDay(c.d); };

  const agenda = demoDay ? DAY.filter((e) => e.t > now) : [];
  const parts = next ? next.meta.split(" · ") : [];
  const room = parts.length > 2 ? parts[parts.length - 1] : null;
  const caseLine = parts.slice(0, room ? -1 : undefined).join(" · ");
  const greeting = now < 720 ? "Good morning" : now < 1020 ? "Good afternoon" : "Good evening";

  return (
    <div className="bg-[#F5F4F0] pb-27.5 pt-7.75" style={{ width: 393, fontFamily: FI }}>
      {/* Header */}
      <div className="px-4">
        <div className="flex h-16 items-center gap-2 py-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#0D294E] text-[#F5F4F0]" style={T(14, 600, 1.43, FS, -0.15)}>S</span>
          <div className="min-w-0 flex-1">
            <p className="text-[#727B86]" style={T(12, 400, 1.33, FS)}>{greeting}</p>
            <p className="text-[#0D294E]" style={T(19, 600, 1.2)}>Sakib</p>
          </div>
          <div className="flex items-center gap-1 text-[#0D294E]">
            {["search", "bell", "more"].map((i) => <span key={i} className="grid size-11 place-items-center"><Ico n={i} s={22} /></span>)}
          </div>
        </div>

        {/* Next hearing card */}
        <section className="relative mt-2.5 h-51.5 overflow-hidden rounded-3xl bg-[#0D294E] p-3 text-[#F5F4F0]">
          <div className="pointer-events-none absolute -right-8 -top-5 size-36 rounded-full border-22 border-white/6" />
          <div className="relative flex items-center gap-2.25">
            <p style={T(12, 600, 1.33, FI, 1.2)}>NEXT HEARING</p>
            {next && <span className="rounded-full bg-[#F5F4F0] px-3 py-1 text-[#202B38]" style={T(12, 600, 1.33)}>in {away(next.t - now)}</span>}
          </div>
          <span className="absolute right-3 top-6 grid size-11 place-items-center rounded-full bg-[#F5F4F0] text-[#0D294E]"><Ico n="arrow" s={18} /></span>
          {next ? (
            <div className="relative">
              <p className="pt-3" style={T(72, 600, 0.85, FF)}>{hm(next.t)}</p>
              <p style={T(14, 400, 1.43)}>Wednesday, 28 October</p>
              <p className="pt-3" style={T(20, 600, 1.4)}>{next.name}</p>
              <div className="flex h-6 items-center gap-3 pt-1" style={T(14, 400, 1.43)}>
                <span>{caseLine}</span>
                {room && <span className="flex items-center gap-1"><Ico n="pin" s={13} />{room}</span>}
              </div>
            </div>
          ) : (
            <div className="relative">
              <p className="pt-5" style={T(36, 600, 1, FF)}>No more hearings today</p>
              <p className="pt-3" style={T(14, 400, 1.43)}>Next: 4 Nov, 10:00</p>
              <p className="pt-3" style={T(20, 600, 1.4)}>Akter Family Settlement</p>
              <p style={T(14, 400, 1.43)}>FC-2024/031 · Sabina Akter</p>
            </div>
          )}
        </section>

        {/* Workload */}
        <section className="mt-2.5 py-3">
          <div className="flex items-center justify-between text-[#0D294E]" style={T(12, 400, 1.33)}>
            <span>Workload this week</span><span>20 items</span>
          </div>
          <div className="mt-4 flex h-20 items-end gap-2">
            {bars.map((b, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="w-full rounded-md" style={{ height: b, background: i === 3 ? "#0D294E" : "#C8C8C8" }} />
                <span className="text-[#0D294E]" style={T(10, 400, 1.5)}>{"SMTWTFS"[i]}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Calendar */}
      <section className="px-4 pb-4 pt-3">
        <div className="flex items-end gap-3">
          <div>
            <div className="flex items-center">
              <button type="button" aria-label="Previous month" onClick={() => setMonthOffset((v) => v - 1)} className="grid size-10 place-items-center text-[#0D294E]"><Ico n="left" s={18} /></button>
              <p className="w-32 text-center" style={T(16, 600, 1.5, FF)}><span className="text-[#0D294E]">{monthName} </span><span className="text-[#5E6C84]">{year}</span></p>
              <button type="button" aria-label="Next month" onClick={() => setMonthOffset((v) => v + 1)} className="grid size-10 place-items-center text-[#0D294E]"><Ico n="right" s={18} /></button>
            </div>
            <p className={mode === "Week" ? "text-[#5E6C84]" : "text-[#0D294E]"} style={T(11, 400, 1.2)}>{monthOffset === 0 ? "8 hearings · 12 tasks this month" : "0 hearings · 0 tasks this month"}</p>
          </div>
          <div className="flex flex-1 rounded-lg bg-[#E2E1DC] p-0.5">
            {(["Month", "Week"] as const).map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={`h-8 flex-1 rounded-md ${mode === m ? "bg-[#FCFBF8] text-[#172B4D] shadow-[0_1px_2px_-1px_rgba(0,0,0,0.1)]" : "text-[#727B86]"}`} style={T(12, 500, 1.33, FS)}>{m}</button>
            ))}
          </div>
        </div>
        {mode === "Week" ? (
          <WeekView cells={cells} year={year} month={month} sel={sel} onPick={pick} />
        ) : (
        <div className="mt-3 grid grid-cols-7">
          {DOW.map((d) => <div key={d} className="grid h-12.5 place-items-center text-[#202B38]" style={T(16, 400, 1.2)}>{d}</div>)}
          {cells.map((c, i) => {
            const on = c.shift === 0 && c.d === sel;
            const dotOn = c.shift === 0 && monthOffset === 0 && EVENT_DAYS.includes(c.d);
            return (
              <button key={`${monthOffset}-${mode}-${i}`} type="button" aria-pressed={on} onClick={() => pick(c)}
                className={`flex h-16.75 flex-col items-center gap-2.5 rounded-4xl p-2.5 text-[#202B38] ${on ? "bg-[#C8C8C8]" : c.shift ? "border-[1.5px] border-[#E2E1DC] bg-[#F5F4F0]" : "bg-white"}`} style={T(16, 400, 1.2)}>
                {c.d}{dotOn && <i className="size-4 shrink-0 rounded-full bg-[#08B000]" />}
              </button>
            );
          })}
        </div>
        )}
      </section>

      {/* Selected day */}
      <section className="px-4 pt-3">
        <h3 className="text-[#202B38]" style={T(19, 600, 1.2)}>{weekday} {sel} {monthName}</h3>
        <p className="text-[#727B86]" style={T(12, 400, 1.33, FS)}>{agenda.length ? `${agenda.length} Case` : "No scheduled items"}</p>
        <div className="mt-5 space-y-2">
          {agenda.length ? agenda.map((e) => (
            <div key={e.name} className="flex gap-3 rounded-lg bg-[#0D294E] p-3">
              <span className="h-[38.5px] w-0.5 shrink-0 rounded bg-[#F5F4F0]" />
              <div className="min-w-0 flex-1">
                <p className="text-[#F5F4F0]" style={T(15, 600, 1.5, FS, -0.23)}>{e.name}</p>
                <p className="text-[#727B86]" style={T(12, 400, 1.33, FS)}>{e.meta.replace("Task · ", "")}</p>
              </div>
            </div>
          )) : <p className="rounded-lg border border-dashed border-[#D8DBE1] px-3 py-4 text-center text-[#727B86]" style={T(12, 400, 1.33, FS)}>{demoDay ? "Nothing left today" : "Nothing scheduled for this date"}</p>}
        </div>
      </section>

      {/* Quick actions */}
      <section className="px-4 pt-6">
        <div className="grid grid-cols-4 gap-2">
          {QUICK.map(([l, ic], i) => (
            <span key={l} className={`flex h-17 flex-col items-center gap-2 rounded-2xl px-1 py-3 ${i === 0 ? "bg-[#0D294E] text-[#F5F4F0]" : "bg-white text-[#172B4D]"}`} style={T(12, 500, 1.33)}><Ico n={ic} />{l}</span>
          ))}
        </div>
      </section>

      {/* Recent activity */}
      <section className="px-4 pt-6">
        <h3 className="text-[#0D294E]" style={T(19, 600, 1.2)}>Recent activity</h3>
        <div className="mt-3 border-l border-[#E2E1DC] pl-5">
          {ACTIVITY.map(([n, a, m], i) => (
            <div key={n} className={`relative ${i ? "pt-4" : ""}`}>
              <p style={T(14, 400, 1.43)}><b className="font-semibold text-[#0D294E]">{n}</b> <span className="text-[#202B38]">{a}</span></p>
              <p className="text-[#202B38]" style={T(12, 400, 1.33)}>{m}</p>
              <i className={`absolute -left-6.5 size-2.5 rounded-full bg-[#F5F4F0] shadow-[0_0_0_4px_#0D294E] ${i ? "top-5.5" : "top-1.5"}`} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* Phone shell for Home: status bar, floating nav and home indicator are overlays */
function HomeFrame({ now = 770 }: { now?: number }) {
  return (
    <div className="mx-auto w-72.5 shrink-0 rounded-3xl border-[7px] border-[#0b1630] bg-[#F5F4F0] shadow-[0_40px_70px_-30px_rgba(10,20,50,0.55)]">
      <div className="relative w-69 overflow-hidden rounded-[30px] bg-[#F5F4F0]" style={{ height: 852 * Z }}>
        <div className="h-full overflow-y-auto scrollbar-none [&::-webkit-scrollbar]:hidden">
          <div style={{ zoom: Z, width: 393 }}><HomeScreen now={now} /></div>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0" style={{ zoom: Z, width: 393, height: 852 }}>
          <div className="absolute inset-x-0 top-0 h-7.75 bg-[#F5F4F0]">
            <span className="absolute left-1/2 top-1.25 grid size-5.25 -translate-x-1/2 place-items-center rounded-full bg-black"><i className="size-2.25 rounded-full bg-[#2E2C2C] shadow-[0_0_4px_#3E3C3C]" /></span>
          </div>
          <div className="absolute left-3 top-191.25 w-92.5 rounded-xl border border-[#0D294E] bg-[#0D294E] p-1.5">
            <div className="flex">
              {FIG_NAV.map(([l, ic], i) => (
                <span key={l} className={`flex h-[53.5px] flex-1 flex-col items-center gap-0.5 rounded-lg py-2 ${i === 0 ? "bg-white text-[#172B4D]" : "text-[#727B86]"}`} style={T(11, 500, 1.5)}><Ico n={ic} s={19} />{l}</span>
              ))}
            </div>
          </div>
          <div className="absolute left-1/2 top-210.5 h-1.25 w-35 -translate-x-1/2 rounded-[18px] bg-[#848484]" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared Figma frame: 390 x 844 scaled into the phone (all but Home)  */
/* Pass `tab` to show the bottom nav. Sub-pages leave it out.          */
/* ------------------------------------------------------------------ */
const FW = 390;
const FH = 844;
const FZ = 276 / FW;
const DOT = { ok: "#35765A", warn: "#B77924", hold: "#727B86" };
const FDot = ({ c }: { c: string }) => <i className="inline-block size-2 shrink-0 rounded-full" style={{ background: c }} />;
const F_BOX = "rounded-lg border border-[#E2E1DC] bg-[#FCFBF8] p-3";
const F_CARD = "rounded-xl border border-[#E2E1DC] bg-[#FCFBF8]";
const F_BTN = "grid h-9 shrink-0 place-items-center rounded-lg bg-[#172B4D] px-3 text-white";
const F_INPUT = "h-11 w-full rounded-lg border border-[#E2E1DC] bg-[#FCFBF8] px-3 text-[#202B38] outline-none placeholder:text-[#202B38]/50 focus-visible:border-[#172B4D]";
const F_IN = T(15, 400, 1.33, FS, -0.23);
const F_EMPTY = "py-10 text-center text-[#727B86]";

function FigNav({ on }: { on: string }) {
  return (
    <div className="absolute left-2.75 top-189.75 w-92.5 rounded-xl border border-[#0D294E] bg-[#0D294E] p-1.5">
      <div className="flex">
        {FIG_NAV.map(([l, ic]) => (
          <span key={l} className={`flex h-[53.5px] flex-1 flex-col items-center gap-0.5 rounded-lg py-2 ${on === l ? "bg-white text-[#0D294E]" : "text-[#727B86]"}`} style={T(11, 500, 1.5)}>
            <Ico n={ic} s={19} />{l}
          </span>
        ))}
      </div>
    </div>
  );
}

function FigFrame({ tab, children }: { tab?: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-72.5 shrink-0 rounded-3xl border-[7px] border-[#0b1630] bg-[#F5F4F0] shadow-[0_40px_70px_-30px_rgba(10,20,50,0.55)]">
      <div className="relative w-69 overflow-hidden rounded-[30px] bg-[#F5F4F0]" style={{ height: FH * FZ }}>
        <div className="h-full overflow-y-auto scrollbar-none [&::-webkit-scrollbar]:hidden">
          <div className={`bg-[#F5F4F0] pt-7.5 ${tab ? "pb-28" : "pb-8"}`} style={{ zoom: FZ, width: FW, minHeight: FH, fontFamily: FS }}>{children}</div>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0" style={{ zoom: FZ, width: FW, height: FH }}>
          <div className="absolute inset-x-0 top-0 h-7.5 bg-[#F5F4F0]">
            <span className="absolute left-1/2 top-1.25 grid size-5.25 -translate-x-1/2 place-items-center rounded-full bg-black"><i className="size-2.25 rounded-full bg-[#2E2C2C] shadow-[0_0_4px_#3E3C3C]" /></span>
          </div>
          {tab && <FigNav on={tab} />}
          <div className="absolute left-1/2 top-208.5 h-1.25 w-35 -translate-x-1/2 rounded-[18px] bg-[#848484]" />
        </div>
      </div>
    </div>
  );
}

/* `back` shows the arrow. Pass a number for the exact Figma button width (11, 18 or 22). */
function FHeader({ title, back, action }: { title: string; back?: boolean | number; action?: string }) {
  return (
    <div className="flex h-14 items-center gap-1 border-y border-[#E2E1DC] bg-[#F5F4F0] px-5">
      {back ? (
        <button type="button" aria-label="Back" className="flex h-11 shrink-0 items-center justify-center text-[#172B4D]" style={{ width: typeof back === "number" ? back : 18 }}>
          <span className="flex shrink-0"><Ico n="left" s={22} /></span>
        </button>
      ) : null}
      <p className="flex-1 text-[#172B4D]" style={T(17, 600, 1.5, FS, -0.43)}>{title}</p>
      {action && <button type="button" className={F_BTN} style={T(14, 500, 1.43, FS, -0.15)}>{action}</button>}
    </div>
  );
}

function FSearch({ value, onChange, placeholder, tight = false }: { value: string; onChange: (v: string) => void; placeholder: string; tight?: boolean }) {
  return (
    <div className={`px-5 ${tight ? "py-2" : "py-4.25"}`}>
      <label className="relative block">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#727B86]"><Ico n="search" s={16} /></span>
        <input value={value} onChange={(e) => onChange(e.target.value)} aria-label={placeholder} placeholder={placeholder} className={`${F_INPUT} pl-9`} style={F_IN} />
      </label>
    </div>
  );
}

function FField({ l, children }: { l: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block pb-1 text-[#727B86]" style={T(12, 500, 1.33, FS)}>{l}</span>
      {children}
    </label>
  );
}

function FSelect({ options, placeholder, value, onChange, fs = 15, className = "" }: {
  options: string[]; placeholder?: string; value?: string; onChange?: (v: string) => void; fs?: number; className?: string;
}) {
  const [inner, setInner] = useState(placeholder ? "" : options[0]);
  return (
    <span className={`relative block ${className}`}>
      <select
        value={value ?? inner}
        onChange={(e) => { setInner(e.target.value); onChange?.(e.target.value); }}
        className={`${F_INPUT} appearance-none pr-9`}
        style={T(fs, 400, 1.33, FS, fs === 15 ? -0.23 : -0.15)}
      >
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#727B86]"><Ico n="down" s={16} /></span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Cases                                                               */
/* ------------------------------------------------------------------ */
const CASES = [
  { n: "Rahman vs Karim", m: "CS-2024/118 · Rafiq Rahman", d: "28 Oct, 10:30", s: "Active", c: DOT.ok },
  { n: "Property Ownership Dispute", m: "CS-2023/402 · Nusrat Traders Ltd", d: "28 Oct, 12:00", s: "Active", c: DOT.ok },
  { n: "Commercial Contract Matter", m: "CS-2024/077 · Nusrat Traders Ltd", d: "28 Oct, 14:30", s: "Pending", c: DOT.warn },
  { n: "Akter Family Settlement", m: "FC-2024/031 · Sabina Akter", d: "4 Nov, 10:00", s: "On Hold", c: DOT.hold },
];

function CasesScreen() {
  const [f, setF] = useState("All");
  const [q, setQ] = useState("");
  const shown = CASES.filter((r) => (f === "All" || r.s === f) && `${r.n} ${r.m}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="px-5">
      {/* header */}
      <div className="flex h-14 items-center gap-1">
        <p className="flex-1 text-[#172B4D]" style={T(17, 600, 1.5, FS, -0.43)}>Cases</p>
        <button type="button" className={F_BTN} style={T(14, 500, 1.43, FS, -0.15)}>Add Case</button>
      </div>

      {/* search */}
      <div className="py-3">
        <label className="relative block">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#727B86]"><Ico n="search" s={18} /></span>
          <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search cases" placeholder="Search name, number, or client" className={`${F_INPUT} pl-9`} style={F_IN} />
        </label>
      </div>

      {/* filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none [&::-webkit-scrollbar]:hidden">
        {["All", "Active", "Pending", "On Hold", "Closed"].map((x) => (
          <button key={x} type="button" aria-pressed={f === x} onClick={() => setF(x)}
            className={`h-8 shrink-0 rounded-full border px-3 ${f === x ? "border-[#172B4D] bg-[#172B4D] text-white" : "border-[#E2E1DC] bg-[#FCFBF8] text-[#727B86]"}`}
            style={T(12, 500, 1.33, FS)}>{x}</button>
        ))}
      </div>

      {/* list */}
      <div className="space-y-2 pt-1">
        {shown.length === 0 && <p className={F_EMPTY} style={T(12, 400, 1.33, FS)}>No {f === "All" ? "" : f.toLowerCase() + " "}cases found.</p>}
        {shown.map((r) => (
          <div key={r.n} className={`${F_CARD} p-3`}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-[#202B38]" style={T(16, 600, 1.5, FS, -0.31)}>{r.n}</p>
              <span className="flex shrink-0 items-center gap-1.5 text-[#727B86]" style={T(12, 400, 1.33, FS)}><FDot c={r.c} />{r.s}</span>
            </div>
            <p className="text-[#727B86]" style={T(12, 400, 1.33, FS)}>{r.m}</p>
            <p className="pt-1 text-[#172B4D]" style={T(12, 400, 1.33, FS)}>Next hearing: {r.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Case details                                                        */
/* ------------------------------------------------------------------ */
const CASE_TABS = ["Overview", "Hearings", "Documents", "Expenses", "Notes"] as const;
const OVERVIEW: [string, string][] = [
  ["Court", "District Court, Dhaka"],
  ["Judge", "Hon. A. Chowdhury"],
  ["Opposing party", "Imran Karim"],
  ["Opposing counsel", "—"],
  ["Filing date", "—"],
  ["Practice area", "Civil"],
  ["Description", "Recovery suit over unpaid contractor dues."],
];

function CaseDetailScreen() {
  const [t, setT] = useState<(typeof CASE_TABS)[number]>("Overview");
  const val = T(14, 400, 1.43, FS, -0.15);
  const lab = T(12, 400, 1.33, FS);
  return (
    <>
      {/* header */}
      <div className="flex h-14 items-center gap-1 border-y border-[#E2E1DC] bg-[#F5F4F0] px-5">
        <button type="button" aria-label="Back" className="flex h-11 w-4.5 shrink-0 items-center justify-center text-[#172B4D]"><span className="flex shrink-0"><Ico n="left" s={22} /></span></button>
        <p className="flex-1 text-[#172B4D]" style={T(17, 600, 1.5, FS, -0.43)}>Case</p>
        <button type="button" aria-label="Edit case" className="flex size-11 items-center justify-end text-[#172B4D]"><Ico n="edit" s={20} /></button>
        <button type="button" aria-label="More" className="flex size-11 items-center justify-end text-[#172B4D]"><Ico n="more" s={20} /></button>
      </div>

      {/* title block */}
      <div className="px-5 py-4">
        <p className="text-[#172B4D]" style={T(20, 600, 1.4, FS, -0.45)}>Rahman vs Karim</p>
        <p className="text-[#727B86]" style={val}>CS-2024/118</p>
        <div className="flex h-7 items-center gap-2 pt-2" style={val}>
          <FDot c={DOT.ok} />
          <span className="text-[#202B38]">Active</span>
          <span className="text-[#727B86]">·</span>
          <span className="text-[#172B4D] underline">Rafiq Rahman</span>
        </div>
      </div>

      {/* tabs */}
      <div role="tablist" aria-label="Case sections" className="flex border-y border-[#E2E1DC] px-5">
        {CASE_TABS.map((x) => (
          <button key={x} role="tab" type="button" aria-selected={t === x} onClick={() => setT(x)}
            className={`h-11 flex-1 border-b-2 ${t === x ? "border-[#172B4D] text-[#172B4D]" : "border-transparent text-[#727B86]"}`}
            style={T(12, 500, 1.33, FS)}>{x}</button>
        ))}
      </div>

      {/* content */}
      <div className="space-y-2 px-5 py-4">
        {t === "Overview" && (
          <>
            {OVERVIEW.map(([l, v]) => (
              <div key={l} className={F_BOX}><p className="text-[#727B86]" style={lab}>{l}</p><p className="text-[#202B38]" style={val}>{v}</p></div>
            ))}
            <div className={F_BOX}><p className="text-[#B77924]" style={lab}>Task · In Progress</p><p className="text-[#202B38]" style={val}>Draft written statement</p></div>
          </>
        )}

        {t === "Hearings" && [["8 Oct, 10:00 · Court 4", "Past", DOT.hold], ["28 Oct, 10:30 · Court 4", "Upcoming", DOT.ok], ["9 Nov, 11:00 · Court 4", "Upcoming", DOT.ok]].map(([a, b, c]) => (
          <div key={a} className={`${F_BOX} flex items-center justify-between gap-3`}>
            <span className="text-[#202B38]" style={val}>{a}</span>
            <span className="flex items-center gap-1.5 text-[#727B86]" style={lab}><FDot c={c} />{b}</span>
          </div>
        ))}

        {t === "Documents" && (
          <>
            <div className={`${F_BOX} flex items-center justify-between gap-3`}><span className="text-[#202B38]" style={val}>Plaint_Rahman_v_Karim.pdf</span><span className="shrink-0 text-[#727B86]" style={lab}>28 Sept</span></div>
            <button type="button" className="w-full rounded-lg border border-dashed border-[#C9C8C2] p-3 text-center text-[#727B86]" style={val}>Attach existing document…</button>
          </>
        )}

        {t === "Expenses" && (
          <>
            <div className="flex items-center justify-between pb-1">
              <p className="text-[#172B4D]" style={T(16, 600, 1.5, FS, -0.31)}>৳2,500 <span className="text-[#727B86]" style={lab}>total</span></p>
              <button type="button" className={F_BTN} style={T(14, 500, 1.43, FS, -0.15)}>Add Expenses</button>
            </div>
            <div className={`${F_BOX} flex items-center justify-between gap-3`}>
              <span><b className="block font-semibold text-[#202B38]" style={val}>Court filing fee</b><span className="text-[#727B86]" style={lab}>25 Oct · Court fees</span></span>
              <b className="font-semibold text-[#202B38]" style={val}>৳2,500</b>
            </div>
          </>
        )}

        {t === "Notes" && (
          <>
            <div className="flex gap-2">
              <div className="flex h-9 flex-1 items-center rounded-lg border border-[#E2E1DC] bg-[#FCFBF8] px-3 text-[#202B38]/50" style={val}>Add a note</div>
              <button type="button" className={F_BTN} style={T(14, 500, 1.43, FS, -0.15)}>Add</button>
            </div>
            <div className={F_BOX}><p className="text-[#202B38]" style={val}>Client to bring original invoices.</p></div>
          </>
        )}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Add case                                                            */
/* ------------------------------------------------------------------ */
const AC_FILES = ["Plaint_Rahman_v_Karim.pdf", "Title_Deed_Plot42.pdf", "Supply_Agreement.pdf"];

function AddCaseScreen() {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (f: string) => setPicked((p) => (p.includes(f) ? p.filter((x) => x !== f) : [...p, f]));
  return (
    <>
      <FHeader title="Add Case" back={22} />
      <div className="space-y-3 px-5 pb-6 pt-4">
        <FField l="Case name *"><input className={F_INPUT} style={F_IN} /></FField>
        <FField l="Case number / reference *"><input className={F_INPUT} style={F_IN} /></FField>
        <FField l="Client *"><FSelect placeholder="Select client" options={["Rafiq Rahman", "Nusrat Traders Ltd", "Sabina Akter"]} /></FField>
        <FField l="Status"><FSelect options={["Active", "Pending", "On Hold", "Closed"]} /></FField>
        <FField l="Practice area"><input className={F_INPUT} style={F_IN} /></FField>
        <FField l="Court / jurisdiction"><input className={F_INPUT} style={F_IN} /></FField>
        <FField l="Judge"><input className={F_INPUT} style={F_IN} /></FField>
        <FField l="Opposing party"><input className={F_INPUT} style={F_IN} /></FField>
        <FField l="Opposing counsel"><input className={F_INPUT} style={F_IN} /></FField>
        <FField l="Filing date"><input className={F_INPUT} style={F_IN} placeholder="DD/MM/YYYY" /></FField>
        <FField l="Court location / room"><input className={F_INPUT} style={F_IN} /></FField>
        <div className="flex gap-2">
          <div className="min-w-0 flex-1"><FField l="Next hearing"><input className={F_INPUT} style={F_IN} placeholder="DD/MM/YYYY" /></FField></div>
          <div className="min-w-0 flex-1"><FField l="Time"><input className={F_INPUT} style={F_IN} placeholder="HH:MM" /></FField></div>
        </div>
        <FField l="Description">
          <textarea className="block h-20 w-full resize-none rounded-lg border border-[#E2E1DC] bg-[#FCFBF8] p-2.5 text-[#202B38] outline-none focus-visible:border-[#172B4D]" style={F_IN} />
        </FField>

        <div>
          <p className="text-[#727B86]" style={T(12, 500, 1.33, FS)}>Attachments</p>
          <div className="pt-1">
            {AC_FILES.map((f) => {
              const on = picked.includes(f);
              return (
                <button key={f} type="button" role="checkbox" aria-checked={on} onClick={() => toggle(f)} className="flex h-11 w-full items-center gap-2 text-left">
                  <span className={`grid size-4 shrink-0 place-items-center rounded border ${on ? "border-[#172B4D] bg-[#172B4D] text-white" : "border-[#727B86]"}`}>{on && <Ico n="check" s={12} />}</span>
                  <span className="text-[#202B38]" style={T(14, 400, 1.43, FS, -0.15)}>{f}</span>
                </button>
              );
            })}
          </div>
          <button type="button" className="h-11 w-full rounded-lg border border-[#E2E1DC] text-[#172B4D]" style={T(14, 400, 1.43, FS, -0.15)}>Upload PDF</button>
          <p className="pt-1 text-[#727B86]" style={T(11, 400, 1.5, FS, 0.06)}>Only file names are stored in this prototype.</p>
        </div>
      </div>

      {/* Save bar stays above the nav while the form scrolls */}
      <div className="sticky bottom-23 border-y border-[#E2E1DC] bg-[#F5F4F0] px-5 py-3">
        <button type="button" className="h-11 w-full rounded-lg bg-[#172B4D] text-white" style={T(15, 600, 1.5, FS, -0.23)}>Save Case</button>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Client                                                              */
/* ------------------------------------------------------------------ */
const CHANNELS = ["Call", "Email", "Meeting", "Message"];

function ClientScreen() {
  const [ch, setCh] = useState("Call");
  const [txt, setTxt] = useState("");
  const [log, setLog] = useState<{ ch: string; t: string }[]>([]);
  const add = () => {
    if (!txt.trim()) return;
    setLog((l) => [{ ch, t: txt.trim() }, ...l]);
    setTxt("");
  };
  const val = T(14, 400, 1.43, FS, -0.15);
  const lab = T(12, 400, 1.33, FS);
  const h = T(14, 600, 1.43, FS, -0.15);
  return (
    <>
      <FHeader title="Client" back action="Edit" />
      <div className="px-5 py-4">
        <p className="text-[#172B4D]" style={T(20, 600, 1.4, FS, -0.45)}>Rafiq Rahman</p>
        <p className="text-[#727B86]" style={val}>CL-001 · Individual</p>
        <div className="pt-2 text-[#202B38]" style={val}>
          <p>+880 1711 000111</p>
          <p className="pt-0.5">rafiq@mail.com</p>
        </div>

        <p className="pt-5 text-[#172B4D]" style={h}>Cases (1)</p>
        <div className="pt-2">
          <div className={`${F_CARD} flex items-center justify-between gap-3 p-3`}>
            <div>
              <p className="text-[#202B38]" style={T(16, 400, 1.5, FS, -0.31)}>Rahman vs Karim</p>
              <p className="text-[#727B86]" style={lab}>CS-2024/118</p>
            </div>
            <FDot c={DOT.ok} />
          </div>
        </div>

        <p className="pt-5 text-[#172B4D]" style={h}>Documents (1)</p>
        <div className="pt-2"><div className={F_BOX}><p className="text-[#202B38]" style={val}>Plaint_Rahman_v_Karim.pdf</p></div></div>

        <p className="pt-5 text-[#172B4D]" style={h}>Communication log</p>
        <div className="flex flex-wrap gap-2 pt-2">
          <FSelect className="w-29.25 shrink-0" options={CHANNELS} value={ch} onChange={setCh} fs={14} />
          <input
            value={txt}
            onChange={(e) => setTxt(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
            aria-label="What was discussed?"
            placeholder="What was discussed?"
            className={`${F_INPUT} min-w-0 flex-1`}
            style={F_IN}
          />
          <button type="button" onClick={add} className="h-11 w-full rounded-lg bg-[#172B4D] text-white" style={val}>Log</button>
        </div>

        {log.length === 0 ? (
          <p className="pt-2 text-[#727B86]" style={lab}>No communication logged yet. Entries are added manually.</p>
        ) : (
          <div className="space-y-2 pt-3">
            {log.map((e, i) => (
              <div key={i} className={F_BOX}>
                <p className="text-[#727B86]" style={lab}>{e.ch}</p>
                <p className="text-[#202B38]" style={val}>{e.t}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Tasks                                                               */
/* ------------------------------------------------------------------ */
type TaskT = { id: string; t: string; due: string; p: "High" | "Medium" | "Low"; s: "Current" | "Pending" };
const TASKS: TaskT[] = [
  { id: "t1", t: "Renew chamber license", due: "29 Oct", p: "Medium", s: "Current" },
  { id: "t2", t: "Call Sabina Akter", due: "31 Oct", p: "Low", s: "Current" },
  { id: "t3", t: "Draft written statement", due: "28 Oct", p: "High", s: "Pending" },
];
const PRI: Record<TaskT["p"], string> = { High: "#B74747", Medium: "#B77924", Low: "#727B86" };

function TaskCard({ k, done, onToggle }: { k: TaskT; done: boolean; onToggle: () => void }) {
  return (
    <div className={`${F_CARD} flex items-center gap-1 pr-3`}>
      <button type="button" role="checkbox" aria-checked={done} aria-label={`${k.t}, mark ${done ? "not done" : "done"}`} onClick={onToggle} className="grid size-12 shrink-0 place-items-center">
        <span className={`grid size-5 place-items-center rounded-full border ${done ? "border-[#35765A] bg-[#35765A] text-white" : "border-[#727B86]"}`}>{done && <Ico n="check" s={12} />}</span>
      </button>
      <div className="min-w-0 flex-1 py-2">
        <p className={`text-[#202B38] ${done ? "line-through opacity-50" : ""}`} style={T(15, 500, 1.5, FS, -0.23)}>{k.t}</p>
        <p className="text-[#727B86]" style={T(12, 400, 1.33, FS)}>Due {k.due} · <span style={{ color: PRI[k.p] }}>{k.p}</span></p>
      </div>
    </div>
  );
}

function TasksScreen() {
  const [q, setQ] = useState("");
  const [done, setDone] = useState<string[]>([]);
  const toggle = (id: string) => setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));
  const match = (k: TaskT) => k.t.toLowerCase().includes(q.trim().toLowerCase());
  const groups = [
    { g: "Current", all: TASKS.filter((k) => k.s === "Current" && !done.includes(k.id)) },
    { g: "Pending", all: TASKS.filter((k) => k.s === "Pending" && !done.includes(k.id)) },
    { g: "Completed", all: TASKS.filter((k) => done.includes(k.id)) },
  ];
  return (
    <>
      <FHeader title="Tasks" action="Add Task" />
      <FSearch value={q} onChange={setQ} placeholder="Search Tasks" tight />
      <div className="px-5 pb-3">
        {groups.map(({ g, all }) => (
          <section key={g} className="pt-4">
            <h3 className="text-[#727B86]" style={T(12, 600, 1.33, FS, 0.3)}>{g.toUpperCase()} · {all.length}</h3>
            <div className="space-y-2 pt-2">
              {all.filter(match).map((k) => <TaskCard key={k.id} k={k} done={g === "Completed"} onToggle={() => toggle(k.id)} />)}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Documents                                                           */
/* ------------------------------------------------------------------ */
const DOCS = [
  { n: "Plaint_Rahman_v_Karim.pdf", m: "28 Sept · Rahman vs Karim" },
  { n: "Title_Deed_Plot42.pdf", m: "13 Oct · Property Ownership Dispute" },
  { n: "Supply_Agreement.pdf", m: "19 Oct · Commercial Contract Matter, Property Ownership Dispute" },
];

function DocumentsScreen() {
  const [q, setQ] = useState("");
  const shown = DOCS.filter((d) => `${d.n} ${d.m}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <FHeader title="Documents" action="Upload PDF" />
      <FSearch value={q} onChange={setQ} placeholder="Search Filename" tight />
      <div className="space-y-2 px-5 pb-3">
        {shown.length === 0 && <p className={F_EMPTY} style={T(12, 400, 1.33, FS)}>No documents found.</p>}
        {shown.map((d) => (
          <div key={d.n} className={`${F_CARD} relative p-3`}>
            <p className="pr-8 text-[#202B38]" style={T(16, 500, 1.5, FS, -0.31)}>{d.n}</p>
            <p className="text-[#727B86]" style={T(12, 400, 1.33, FS)}>{d.m}</p>
            <button type="button" aria-label={`Download ${d.n}`} className="absolute right-3 top-3 grid size-6 place-items-center text-[#172B4D]"><Ico n="download" s={20} /></button>
          </div>
        ))}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Expenses                                                            */
/* ------------------------------------------------------------------ */
const EXPENSES = [
  { n: "Court filing fee", m: "25 Oct · Court fees · Rahman vs Karim", a: 2500, k: "Case-related" },
  { n: "Law journal subscription", m: "22 Oct · Books", a: 1200, k: "Personal" },
  { n: "Travel to High Court", m: "27 Oct · Travel · Property Ownership Dispute", a: 800, k: "Case-related" },
];
const taka = (n: number) => `৳${n.toLocaleString("en-US")}`;

function ExpensesScreen() {
  const [q, setQ] = useState("");
  const [f, setF] = useState("All");
  const sum = (k?: string) => EXPENSES.filter((e) => !k || e.k === k).reduce((s, e) => s + e.a, 0);
  const shown = EXPENSES.filter((e) => (f === "All" || e.k === f) && `${e.n} ${e.m}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <FHeader title="Expenses" back={11} action="Add" />
      <FSearch value={q} onChange={setQ} placeholder="Search title, case, or client" />

      <div className="px-4">
        <div className={`${F_CARD} p-4`}>
          <p className="text-[#727B86]" style={T(12, 400, 1.33, FS)}>This month</p>
          <p className="text-[#172B4D]" style={T(24, 600, 1.33, FS, 0.07)}>{taka(sum())}</p>
          <div className="flex gap-6 pt-2 text-[#727B86]" style={T(12, 400, 1.33, FS)}>
            <span>Personal {taka(sum("Personal"))}</span>
            <span>Case-related {taka(sum("Case-related"))}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-2 px-5 pb-4 pt-8">
        {["All", "Personal", "Case-related"].map((x) => (
          <button key={x} type="button" aria-pressed={f === x} onClick={() => setF(x)}
            className={`h-8 shrink-0 rounded-full border px-3 ${f === x ? "border-[#172B4D] bg-[#172B4D] text-white" : "border-[#E2E1DC] bg-[#FCFBF8] text-[#727B86]"}`}
            style={T(12, 500, 1.33, FS)}>{x}</button>
        ))}
      </div>

      <div className="space-y-2 px-5 pb-3">
        {shown.length === 0 && <p className={F_EMPTY} style={T(12, 400, 1.33, FS)}>No expenses found.</p>}
        {shown.map((e) => (
          <div key={e.n} className={`${F_CARD} flex items-start justify-between gap-3 p-3`}>
            <div className="min-w-0">
              <p className="text-[#202B38]" style={T(16, 500, 1.5, FS, -0.31)}>{e.n}</p>
              <p className="text-[#727B86]" style={T(12, 400, 1.33, FS)}>{e.m}</p>
            </div>
            <p className="shrink-0 text-[#202B38]" style={T(16, 600, 1.5, FS, -0.31)}>{taka(e.a)}</p>
          </div>
        ))}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Team                                                                */
/* ------------------------------------------------------------------ */
const TEAM = [
  { n: "Tanvir Hasan", r: "Junior Lawyer · +880 1700 111222", s: "Pending", c: DOT.warn },
  { n: "Mizanur Rahman", r: "Clerk · +880 1800 333444", s: "Paid", c: DOT.ok },
];

function TeamScreen() {
  const [q, setQ] = useState("");
  const shown = TEAM.filter((m) => m.n.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <FHeader title="Team" back={11} action="Add" />
      <FSearch value={q} onChange={setQ} placeholder="Search Name" />
      <div className="space-y-2 px-5 pb-3">
        {shown.length === 0 && <p className={F_EMPTY} style={T(12, 400, 1.33, FS)}>No team members found.</p>}
        {shown.map((m) => (
          <div key={m.n} className={`${F_CARD} flex items-center justify-between gap-3 p-3`}>
            <div className="min-w-0">
              <p className="text-[#202B38]" style={T(16, 600, 1.5, FS, -0.31)}>{m.n}</p>
              <p className="text-[#727B86]" style={T(12, 400, 1.33, FS)}>{m.r}</p>
            </div>
            <span className="shrink-0" style={{ ...T(12, 400, 1.33, FS), color: m.c }}>{m.s}</span>
          </div>
        ))}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Deadlines & reminders                                               */
/* ------------------------------------------------------------------ */
function DeadlinesScreen() {
  return (
    <>
      <FHeader title="Deadlines & Reminders" back={11} action="Add" />
      <div className="flex gap-2 px-5 py-4">
        {["Upcoming 1", "Overdue 1", "Completed 1"].map((x, i) => (
          <span key={x} className={`grid h-9 flex-1 place-items-center rounded-full border ${i === 0 ? "border-[#172B4D] bg-[#172B4D] text-white" : "border-[#E2E1DC] bg-[#FCFBF8] text-[#727B86]"}`} style={T(12, 500, 1.33, FS)}>{x}</span>
        ))}
      </div>
      <div className="px-5">
        <div className={`${F_CARD} px-3 py-2`}>
          <p className="text-[#202B38]" style={T(16, 500, 1.5, FS, -0.31)}>Hearing reminder: Rahman vs Karim</p>
          <p className="text-[#727B86]" style={T(12, 400, 1.33, FS)}>7 Nov · Lawyer · In-app · <span className="text-[#172B4D]">Scheduled</span></p>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Screen registry                                                     */
/* ------------------------------------------------------------------ */
const SCREENS: Record<string, { name: string; el: (now?: number) => ReactNode }> = {
  home: { name: "Home", el: (n) => <HomeFrame now={n} /> },
  cases: { name: "Cases", el: () => <FigFrame tab="Cases"><CasesScreen /></FigFrame> },
  caseDetail: { name: "Case details", el: () => <FigFrame tab="Cases"><CaseDetailScreen /></FigFrame> },
  addCase: { name: "Add case", el: () => <FigFrame tab="Cases"><AddCaseScreen /></FigFrame> },
  client: { name: "Client", el: () => <FigFrame tab="Clients"><ClientScreen /></FigFrame> },
  tasks: { name: "Tasks", el: () => <FigFrame tab="Tasks"><TasksScreen /></FigFrame> },
  documents: { name: "Documents", el: () => <FigFrame tab="PDF"><DocumentsScreen /></FigFrame> },
  expenses: { name: "Expenses", el: () => <FigFrame><ExpensesScreen /></FigFrame> },
  team: { name: "Team", el: () => <FigFrame><TeamScreen /></FigFrame> },
  deadlines: { name: "Deadlines", el: () => <FigFrame><DeadlinesScreen /></FigFrame> },
};

function ScreenView({ k }: { k: string }) {
  const s = SHOTS[k];
  if (s) return <div className="mx-auto w-72.5 overflow-hidden rounded-[38px] border-[7px] border-[#0b1630]"><Image src={s} alt={`${SCREENS[k].name} screen`} width={780} height={1688} className="h-auto w-full" /></div>;
  return SCREENS[k].el();
}

/* ------------------------------------------------------------------ */
/* Small blocks                                                        */
/* ------------------------------------------------------------------ */
const Del = ({ children }: { children: ReactNode }) => <del className="decoration-[#C8372D] decoration-2 text-[#C8372D]/80">{children}</del>;
const Ins = ({ children }: { children: ReactNode }) => <ins className="bg-[#1F7A55]/10 text-[#145a3d] decoration-[#1F7A55] decoration-2 underline-offset-4">{children}</ins>;
const Todo = ({ children }: { children: ReactNode }) => <span className="rounded bg-[#B8862B]/20 px-1.5 py-0.5 text-[0.85em] font-semibold text-[#7a5612]">TODO: {children}</span>;

function Exhibit({ id, label, title, lead, children }: { id: string; label: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-10 border-t-2 border-[#10244A] py-16 sm:py-20">
      <p className="inline-block border border-[#10244A] px-3 py-1 text-[13px] font-semibold">{label}</p>
      <h2 className={`${S} mt-5 max-w-3xl text-4xl font-medium leading-[1.08] tracking-tight sm:text-6xl`}>{title}</h2>
      {lead && <p className="mt-6 max-w-2xl text-lg leading-8 text-[#3d4b66]">{lead}</p>}
      <div className="mt-12">{children}</div>
    </section>
  );
}

function Links() {
  const btn = "rounded-md border-2 border-[#10244A] px-4 py-2 text-sm font-semibold transition hover:bg-[#10244A] hover:text-white";
  return (
    <div className="flex flex-wrap items-center gap-3">
      <a href={FIGMA_URL} target="_blank" rel="noreferrer noopener" className={btn}>Figma design file</a>
      <a href={LIVE_URL} target="_blank" rel="noreferrer noopener" className={btn}>Live prototype</a>
      <a href={REPO_URL} target="_blank" rel="noreferrer noopener" className={btn}>GitHub repository</a> 
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Live preview: Figma Sites embed with mobile / tablet / laptop       */
/* ------------------------------------------------------------------ */
const LIVE_URL = "https://bats-salty-65696632.figma.site";
const DEVICES = {
  mobile: { label: "Mobile", w: 390, h: 800, bezel: 10, radius: "rounded-[38px]" },
  tablet: { label: "Tablet", w: 820, h: 1100, bezel: 12, radius: "rounded-[28px]" },
  laptop: { label: "Laptop", w: 1440, h: 900, bezel: 10, radius: "rounded-t-[18px] rounded-b-md" },
} as const;
type Device = keyof typeof DEVICES;

function LivePreview() {
  const [dev, setDev] = useState<Device>("laptop");
  const [loaded, setLoaded] = useState(false);
  const [avail, setAvail] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setAvail(el.clientWidth));
    ro.observe(el);
    setAvail(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const d = DEVICES[dev];
  const scale = avail ? Math.min(1, (avail - d.bezel * 2 - 4) / d.w) : 1;
  const sw = d.w * scale;
  const sh = d.h * scale;
  const ease = "width .45s cubic-bezier(.2,.8,.2,1), height .45s cubic-bezier(.2,.8,.2,1)";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Preview device" className="flex gap-2">
          {(Object.keys(DEVICES) as Device[]).map((k) => (
            <button key={k} type="button" aria-pressed={dev === k} onClick={() => setDev(k)} className={`rounded-md border-2 px-4 py-2 text-sm font-semibold transition ${dev === k ? "border-[#10244A] bg-[#10244A] text-white" : "border-[#10244A]/25 hover:border-[#10244A]"}`}>{DEVICES[k].label}</button>
          ))}
        </div>
        <div className="flex items-center gap-4 text-sm text-[#3d4b66]">
          <span className="tabular-nums">{d.w} × {d.h}{scale < 1 ? `, shown at ${Math.round(scale * 100)}%` : ""}</span>
          <a href={LIVE_URL} target="_blank" rel="noreferrer noopener" className="font-semibold text-[#10244A] underline underline-offset-4">Open in a new tab</a>
        </div>
      </div>

      <div ref={box} className="mt-8 flex w-full justify-center overflow-hidden rounded-2xl border-2 border-[#10244A]/15 bg-[#E6EDF8]/60 px-2 py-8 sm:px-6">
        <div className="flex flex-col items-center">
          <div className={`relative overflow-hidden border-[#0b1630] bg-[#0b1630] shadow-[0_40px_70px_-30px_rgba(10,20,50,0.55)] ${d.radius}`} style={{ width: sw + d.bezel * 2, height: sh + d.bezel * 2, borderWidth: d.bezel, transition: ease }}>
            <div className="relative overflow-hidden bg-white" style={{ width: sw, height: sh, transition: ease }}>
              <iframe
                src={LIVE_URL}
                title={`Lawbuds live preview, ${d.label.toLowerCase()} size`}
                onLoad={() => setLoaded(true)}
                allow="fullscreen"
                className="absolute left-0 top-0 border-0 bg-white"
                style={{ width: d.w, height: d.h, transform: `scale(${scale})`, transformOrigin: "top left" }}
              />
              {!loaded && <div className="absolute inset-0 grid place-items-center bg-white text-sm font-semibold text-[#3d4b66]">Loading preview…</div>}
            </div>
          </div>
          {dev === "laptop" && <div aria-hidden="true" className="h-3 rounded-b-xl bg-[#0b1630]/80" style={{ width: sw + d.bezel * 2 + 56, transition: "width .45s cubic-bezier(.2,.8,.2,1)" }} />}
        </div>
      </div>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-[#5a6783]">The frame resizes and the site inside it reflows to that screen width. If the preview stays blank, the host may block embedding, so use the link above.</p>
    </div>
  );
}

const RAIL: [string, string][] = [["brief", "The brief"], ["pain", "Pain points"], ["research", "Research"], ["usability", "Usability"], ["decisions", "Decisions"], ["screens", "Screens"], ["system", "System"], ["build", "Build"], ["outcome", "Outcome"]];

function CaseRail({ active }: { active: string }) {
  const wrap = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const update = () => {
      const w = wrap.current;
      const l = list.current;
      if (!w || !l) return;
      const top = w.getBoundingClientRect().top;
      const max = Math.max(0, w.offsetHeight - l.offsetHeight);
      const y = Math.min(Math.max(40 - top, 0), max);
      l.style.transform = `translateY(${y}px)`;
    };
    update();
    // capture: true also catches scrolling inside a parent wrapper, not only the window
    window.addEventListener("scroll", update, { passive: true, capture: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <nav ref={wrap} aria-label="Case file index" className="relative hidden lg:block">
      <ol ref={list} className="space-y-1 text-sm will-change-transform">
        <li className="mb-3 font-semibold text-[#B8862B]">Case file</li>
        {RAIL.map(([id, l]) => (
          <li key={id}>
            <a href={`#${id}`} className={`block border-l-2 py-1 pl-3 transition ${active === id ? "border-[#10244A] font-semibold" : "border-transparent text-[#3d4b66] hover:text-[#10244A]"}`}>{l}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function LawbudsPage() {
  const [now, setNow] = useState(770);
  const [pain, setPain] = useState("dates");
  const [screen, setScreen] = useState("home");
  const [view, setView] = useState<"screens" | "live">("screens");
  const [h, setH] = useState<"All" | Status>("All");
  const [active, setActive] = useState("brief");

  useEffect(() => {
    const els = RAIL.map(([id]) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-35% 0px -60% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  const P = pains.find((p) => p.k === pain)!;
  const counts = { Met: 0, Partly: 0, Gap: 0 } as Record<Status, number>;
  heuristics.forEach((x) => counts[x[1]]++);
  const stCol: Record<Status, string> = { Met: C.ok, Partly: C.warn, Gap: C.red };
  const pct = ((now - START) / (END - START)) * 100;
  const nextEv = DAY.find((e) => e.t > now);

  return (
    <article id="top" className={`${serif.variable} ${sans.variable} ${inter.variable} ${fraunces.variable} overflow-x-clip bg-white font-(family-name:--font-lb-sans) text-[#10244A] bg-[repeating-linear-gradient(transparent,transparent_35px,#E6EDF8_35px,#E6EDF8_36px)]`}>
      <style>{`
        .lb-range{-webkit-appearance:none;appearance:none;height:6px;border-radius:9999px;background:#D8DBE1;outline:none}
        .lb-range::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;border-radius:9999px;background:#10244A;border:4px solid #fff;box-shadow:0 0 0 2px #10244A;cursor:grab}
        .lb-range::-moz-range-thumb{width:20px;height:20px;border-radius:9999px;background:#10244A;border:4px solid #fff;box-shadow:0 0 0 2px #10244A;cursor:grab}
        .lb-range:focus-visible{outline:2px solid #B8862B;outline-offset:6px}
        @media (prefers-reduced-motion:reduce){*{transition-duration:.01ms!important}}
      `}</style>
      {/* legal-pad margin rule */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 hidden w-px bg-[#C8372D]/40 sm:block lg:left-[max(1rem,calc(50%-640px))]" />

      {/* ============ COVER ============ */}
      <header className="mx-auto w-full max-w-7xl px-5 pb-20 pt-8 sm:px-12">
        <Link href="/projects" className="text-sm text-[#3d4b66] transition hover:text-[#10244A]">← All projects</Link>
        <div className="mt-12 grid items-start gap-14 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="text-[15px] font-semibold text-[#B8862B]">UI/UX case study · Legal practice app</p>
            <h1 className={`${S} mt-3 text-[clamp(4.5rem,13vw,9.5rem)] font-medium leading-[0.9] tracking-tight`}>Law<em className="font-normal">buds</em></h1>
            <p className={`${S} mt-6 max-w-xl text-3xl leading-tight sm:text-4xl`}>A lawyer’s day is made of dates, people and paper. <em>We gave them one place.</em></p>

            {/* the clock */}
            <div className="mt-10 rounded-2xl border-2 border-[#10244A] bg-white p-5 sm:p-6">
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-sm font-semibold">Wednesday 28 October. Drag the clock.</p>
                <p className={`${S} text-4xl font-medium tabular-nums`}>{hm(now)}</p>
              </div>
              <div className="relative mt-6">
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-3 h-3">
                  {DAY.map((e) => <span key={e.name} className="absolute size-2.5 -translate-x-1/2 rounded-full" style={{ left: `${((e.t - START) / (END - START)) * 100}%`, background: e.kind === "task" ? C.red : C.ok, opacity: e.t < now ? 0.35 : 1 }} />)}
                </div>
                <input className="lb-range w-full" type="range" min={START} max={END} step={5} value={now} onChange={(e) => setNow(Number(e.target.value))} aria-label="Time of day" style={{ background: `linear-gradient(to right,#10244A ${pct}%,#D8DBE1 ${pct}%)` }} />
                <div className="mt-2 flex justify-between text-[11px] text-[#3d4b66]"><span>08:00</span><span>13:00</span><span>18:00</span></div>
              </div>
              <ul className="mt-4 divide-y divide-[#10244A]/10 text-sm">
                {DAY.map((e) => {
                  const st = e.t < now ? "Done" : e === nextEv ? "Next" : "Later";
                  return (
                    <li key={e.name} className={`flex items-center justify-between gap-3 py-2 ${st === "Done" ? "text-[#10244A]/40" : ""}`}>
                      <span><b className="tabular-nums">{hm(e.t)}</b> <span className={st === "Done" ? "line-through" : "font-semibold"}>{e.name}</span></span>
                      <span className={`shrink-0 text-xs font-semibold ${st === "Next" ? "text-[#1F7A55]" : ""}`}>{st}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
            <p className="mt-3 text-sm text-[#3d4b66]">The Home screen on the right answers “what is next?” for any time you pick. That one question is where this project started.</p>
          </div>
          <div className="lg:sticky lg:top-8">
            <HomeFrame now={now} />
          </div>
        </div>

        {/* caption, as on a court document */}
        <dl className="mt-16 grid gap-px overflow-hidden border-2 border-[#10244A] bg-[#10244A] sm:grid-cols-2 lg:grid-cols-4">
          {[["Role", "UI/UX designer and Flutter developer"], ["Scope", "Research, UX, UI, design system, full frontend"], ["Platform", "Mobile, built in Flutter"], ["Status", "MVP, first version"], ["Timeline", "2 Month"], ["Team", "Khaled Ammar. Md.Abduallah"], ["Design file", "35 high-fidelity frames in Figma"], ["For", "Lawyers who track cases, delegate and watch costs"]].map(([a, b]) => (
            <div key={a} className="bg-white p-4"><dt className="text-xs font-semibold text-[#B8862B]">{a}</dt><dd className="mt-1 text-sm">{b.startsWith("TODO") ? <Todo>{b.slice(6)}</Todo> : b}</dd></div>
          ))}
        </dl>
        <div className="mt-6"><Links /></div>
      </header>

      {/* ============ BODY: rail + exhibits ============ */}
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 sm:px-12 lg:grid-cols-[170px_1fr]">
        <CaseRail active={active} />

        <main className="min-w-0">
          {/* ---------- THE BRIEF ---------- */}
          <Exhibit id="brief" label="Exhibit A" title="Lawyers lose hours to logistics, not to law.">
            <div className="grid gap-10 md:grid-cols-3">
              {[
                ["The problem", "A working lawyer in a small chamber keeps hearing dates in a diary, tasks in chat, files in folders and costs in memory. Nothing connects them, and the cost of a slip is high."],
                ["What I did", "Reviewed CRM and task-handling apps, turned eight pain points into design rules, designed 35 high-fidelity frames in Figma, then built the complete Flutter frontend."],
                ["The result", "An MVP that opens on the next hearing and keeps cases, clients, tasks, documents, expenses, reminders and team payments in one app, in local formats (BDT, +880, DD/MM/YYYY)."],
              ].map(([a, b]) => (
                <div key={a} className="border-t border-[#10244A]/30 pt-4"><h3 className={`${S} text-2xl font-medium`}>{a}</h3><p className="mt-3 leading-7 text-[#3d4b66]">{b}</p></div>
              ))}
            </div>
            {/*<p className="mt-10 max-w-2xl text-sm leading-6 text-[#5a6783]">This case study states what was designed and built. It does not claim usage numbers, because the app has not been released yet. Where a fact is still missing, you will see a gold <Todo>placeholder</Todo>.</p>*/}
          </Exhibit>

          {/* ---------- PAIN POINTS ---------- */}
          <Exhibit id="pain" label="Exhibit B" title="Eight pain points, marked up like a contract." lead="Each pain point below is shown as a redline: what the lawyer does today struck out, what Lawbuds does in its place inserted. Pick one to see the screen that answers it.">
            <div className="grid gap-8 lg:grid-cols-[1fr_auto]">
              <div>
                <div role="tablist" aria-label="Pain points" className="divide-y divide-[#10244A]/15 border-y border-[#10244A]/15">
                  {pains.map((p, i) => (
                    <div key={p.k}>
                      <button role="tab" type="button" aria-selected={pain === p.k} onClick={() => setPain(p.k)} className="flex w-full items-start gap-4 py-4 text-left">
                        <span className={`${S} w-7 shrink-0 text-2xl ${pain === p.k ? "text-[#B8862B]" : "text-[#10244A]/30"}`}>{i + 1}</span>
                        <span className={`${S} text-2xl leading-snug ${pain === p.k ? "font-medium" : "text-[#10244A]/70"}`}>{p.t}</span>
                      </button>
                      {pain === p.k && (
                        <div role="tabpanel" className="space-y-4 pb-6 pl-11 pr-2 text-[15px] leading-7">
                          <p><span className="text-xs font-semibold text-[#3d4b66]">Today </span><Del>{p.before}</Del></p>
                          <p><span className="text-xs font-semibold text-[#3d4b66]">In Lawbuds </span><Ins>{p.fix}</Ins></p>
                          <p className="border-l-2 border-[#C8372D] pl-3 text-[#3d4b66]"><b className="text-[#10244A]">What it costs.</b> {p.cost}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {/*<p className="mt-6 text-sm leading-6 text-[#5a6783]">These pain points come from the competitor review, domain knowledge of how chambers work, and our own observation. <Todo>add how many lawyers you spoke to, and one or two direct quotes, if you have them</Todo></p>*/}
              </div>
              <div key={P.screen} className="hidden lg:block"><ScreenView k={P.screen} /></div>
            </div>
            <div className="mt-10 lg:hidden"><ScreenView k={P.screen} /></div>
          </Exhibit>

          {/* ---------- RESEARCH ---------- */}
          <Exhibit id="research" label="Exhibit C" title="What CRM and task apps do, and what a lawyer never needed." lead="We reviewed CRM and task-handling apps before drawing anything. The lesson was as much about what to leave out. A sales pipeline means nothing in a courtroom.">
            <div className="overflow-x-auto">
              <table className="w-full min-w-160 border-collapse text-left text-sm">
                <caption className="sr-only">Feature coverage by type of tool</caption>
                <thead><tr className="border-b-2 border-[#10244A]"><th className="py-3 pr-4 font-semibold">What a lawyer needs</th>{["Paper and chat", "General CRM", "Task apps", "Lawbuds"].map((c) => <th key={c} className={`px-3 py-3 font-semibold ${c === "Lawbuds" ? "bg-[#B8862B]/15" : ""}`}>{c}</th>)}</tr></thead>
                <tbody>
                  {matrix.map((r) => (
                    <tr key={r[0]} className="border-b border-[#10244A]/10">
                      <th scope="row" className="py-3 pr-4 font-medium">{r[0]}</th>
                      {r.slice(1).map((v, i) => <td key={i} className={`px-3 py-3 font-semibold ${i === 3 ? "bg-[#B8862B]/15" : ""}`} style={{ color: v === "Yes" ? C.ok : v === "Partly" ? C.warn : "#8a93a6" }}>{v}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/*<p className="mt-4 max-w-2xl text-sm leading-6 text-[#5a6783]">This is a judgement at category level, not an audit of one product. “Partly” means some apps in the category do it with workarounds. <Todo>name the specific apps you reviewed</Todo></p>*/}

            <div className="mt-14 grid gap-10 md:grid-cols-2">
              <div>
                <h3 className={`${S} text-3xl font-medium`}>Taken from other apps</h3>
                <ul className="mt-4 space-y-3 leading-7 text-[#3d4b66]"><li><Ins>A client record with a communication log</Ins>, from CRMs.</li><li><Ins>Fast task capture with priority and due date, and a split into current, pending and completed</Ins>, from task apps.</li></ul>
              </div>
              <div>
                <h3 className={`${S} text-3xl font-medium`}>Left behind</h3>
                <ul className="mt-4 space-y-3 leading-7 text-[#3d4b66]"><li><Del>Leads, deals and pipelines</Del>, which have no meaning in a legal practice.</li><li><Del>Tasks with no idea of a court or a case number</Del>, which cannot answer “what is next?”.</li></ul>
              </div>
            </div>

            <div className="mt-14 rounded-2xl border-2 border-[#10244A] p-6 sm:p-8">
              <div className="flex items-center gap-4"><span className="grid size-14 place-items-center rounded-full bg-[#10244A] text-2xl font-semibold text-white">S</span><div><h3 className={`${S} text-3xl font-medium`}>Sakib, working persona</h3><p className="text-sm text-[#3d4b66]">A practising lawyer with a small chamber: a junior lawyer and a clerk.</p></div></div>
              <div className="mt-6 grid gap-6 md:grid-cols-3 text-[15px] leading-7">
                <div><p className="font-semibold">Needs</p><p className="text-[#3d4b66]">To know what is next without searching. To hand work to his team with a clear owner and date.</p></div>
                <div><p className="font-semibold">Frustrations</p><p className="text-[#3d4b66]">Dates and files in different places. Costs and payments remembered late.</p></div>
                <div><p className="font-semibold">Context</p><p className="text-[#3d4b66]">Moves between court, chamber and travel. Mostly on his phone, often in a hurry.</p></div>
              </div>
              {/*<p className="mt-5 text-sm text-[#5a6783]">This is an assumption-based persona, built from the sample data in the design. <Todo>replace with a persona built from real interviews</Todo></p>*/}
            </div>
          </Exhibit>

          {/* ---------- USABILITY ---------- */}
          <Exhibit id="usability" label="Exhibit D" title="Usability: how few taps, and where it still falls short." lead="Usability here is reviewed in three ways: counting taps along the prototype flows, a heuristic review of the screens, and a test plan for real lawyers. None of this is user-tested yet, and it is labelled that way.">
            <h3 className={`${S} text-3xl font-medium`}>Taps to finish common jobs</h3>
            <p className="mt-2 max-w-2xl text-[15px] leading-7 text-[#3d4b66]">Counted by walking each flow in the High-Fid prototype. The goal was three taps or fewer for anything done daily.</p>
            <ul className="mt-6 space-y-3">
              {taps.map((x) => (
                <li key={x.t} className="grid items-center gap-1 sm:grid-cols-[230px_1fr_auto] sm:gap-4">
                  <span className="text-sm font-semibold">{x.t}</span>
                  <span className="flex h-3 rounded-full bg-[#10244A]/8" style={{ background: "#10244A14" }}><span className="h-full rounded-full transition-all" style={{ width: `${Math.max(x.n, 0.15) * 20}%`, background: x.n > 3 ? C.brass : C.ink }} /></span>
                  <span className="text-sm tabular-nums"><b>{x.n}</b> <span className="text-[#3d4b66]">· {x.p}</span></span>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-2xl rounded-lg border-l-4 border-[#B8862B] bg-[#B8862B]/10 p-4 text-[15px] leading-7"><b>The one miss.</b> Adding an expense to a case takes four taps because the case holds the expense. We accepted that for the cleaner structure, and the Expenses shortcut on Home covers the quick case at two.</p>

            <h3 className={`${S} mt-16 text-3xl font-medium`}>Heuristic review of the design</h3>
            <p className="mt-2 max-w-2xl text-[15px] leading-7 text-[#3d4b66]">I scored my own screens against Nielsen’s ten heuristics: {counts.Met} met, {counts.Partly} partly met, {counts.Gap} gap. A self-review is biased, so the gaps are listed as plainly as the wins.</p>
            <div role="group" aria-label="Filter heuristics" className="mt-5 flex flex-wrap gap-2">
              {(["All", "Met", "Partly", "Gap"] as const).map((f) => <button key={f} type="button" aria-pressed={h === f} onClick={() => setH(f)} className={`rounded-md border-2 px-4 py-1.5 text-sm font-semibold transition ${h === f ? "border-[#10244A] bg-[#10244A] text-white" : "border-[#10244A]/25"}`}>{f}</button>)}
            </div>
            <ul className="mt-5 divide-y divide-[#10244A]/12 border-y border-[#10244A]/12">
              {heuristics.filter((x) => h === "All" || x[1] === h).map((x) => (
                <li key={x[0]} className="grid gap-1 py-4 sm:grid-cols-[250px_80px_1fr] sm:gap-4">
                  <span className="font-semibold">{x[0]}</span>
                  <span className="text-sm font-bold" style={{ color: stCol[x[1]] }}>{dot(stCol[x[1]])} {x[1]}</span>
                  <span className="text-[15px] leading-6 text-[#3d4b66]">{x[2]}</span>
                </li>
              ))}
            </ul>

            <h3 className={`${S} mt-16 text-3xl font-medium`}>Test plan for real lawyers</h3>
            {/*<p className="mt-2 max-w-2xl text-[15px] leading-7 text-[#3d4b66]">Planned for the first working build. Five tasks, no coaching, measured on time and unaided completion. <Todo>run the sessions and add results here</Todo></p>*/}
            <ol className="mt-6 divide-y divide-[#10244A]/12 border-y border-[#10244A]/12">
              {testPlan.map(([a, b], i) => <li key={a} className="grid gap-1 py-3 sm:grid-cols-[1fr_280px] sm:gap-4"><span><b className={`${S} mr-3 text-xl text-[#B8862B]`}>{i + 1}</b>{a}</span><span className="text-sm text-[#3d4b66]">Pass: {b}</span></li>)}
            </ol>
          </Exhibit>

          {/* ---------- DECISIONS ---------- */}
          <Exhibit id="decisions" label="Exhibit E" title="Four decisions, and what each one cost." lead="Good design is a set of trade-offs. These are the four that shaped Lawbuds the most.">
            <div className="space-y-12">
              {decisions.map((d, i) => (
                <div key={d.t} className="grid gap-6 border-t border-[#10244A]/20 pt-6 lg:grid-cols-[0.8fr_1.2fr]">
                  <h3 className={`${S} text-3xl font-medium leading-tight`}><span className="mr-3 text-[#B8862B]">{i + 1}.</span>{d.t}</h3>
                  <div className="space-y-4 leading-7">
                    <p><b>Why.</b> <span className="text-[#3d4b66]">{d.why}</span></p>
                    <p className="border-l-2 border-[#C8372D] pl-3"><b>Trade-off.</b> <span className="text-[#3d4b66]">{d.cost}</span></p>
                  </div>
                </div>
              ))}
            </div>
          </Exhibit>

          {/* ---------- SCREENS ---------- */}
          <Exhibit id="screens" label="Exhibit F" title="Every screen, then the real thing." lead="Walk through the annotated screens, which use the real copy and sample data from the High-Fid frames. Or switch to the live prototype and try it on mobile, tablet and laptop.">
            <div role="tablist" aria-label="Screens view" className="mb-10 inline-flex rounded-lg border-2 border-[#10244A] p-1">
              {([["screens", "Annotated screens"], ["live", "Live prototype"]] as const).map(([k, l]) => (
                <button key={k} role="tab" type="button" aria-selected={view === k} onClick={() => setView(k)} className={`rounded-md px-5 py-2 text-sm font-semibold transition ${view === k ? "bg-[#10244A] text-white" : "text-[#10244A] hover:bg-[#10244A]/10"}`}>{l}</button>
              ))}
            </div>
            {view === "live" ? <LivePreview /> : (
            <div className="grid items-start gap-10 md:grid-cols-[200px_auto]">
              <div role="tablist" aria-label="Screens" className="flex flex-wrap gap-2 md:flex-col md:flex-nowrap">
                {Object.entries(SCREENS).map(([k, s]) => (
                  <button key={k} role="tab" type="button" aria-selected={screen === k} onClick={() => setScreen(k)} className={`rounded-md border-2 px-4 py-2.5 text-left text-sm font-semibold transition ${screen === k ? "border-[#10244A] bg-[#10244A] text-white" : "border-[#10244A]/20 hover:border-[#10244A]"}`}>{s.name}</button>
                ))}
              </div>
              <div role="tabpanel" className="grid items-start gap-8 lg:grid-cols-[auto_1fr]">
                <div key={screen}><ScreenView k={screen} /></div>
                <div className="max-w-md">
                  <h3 className={`${S} text-3xl font-medium`}>{SCREENS[screen].name}</h3>
                  <p className="mt-3 leading-7 text-[#3d4b66]">{pains.find((p) => p.screen === screen) ? <>Answers the pain point: <b>{pains.find((p) => p.screen === screen)!.t}</b></> : screen === "cases" ? "Search and status filters. Each row shows the case number, client, status and next hearing, so most questions are answered without opening the case." : screen === "addCase" ? "Three required fields, marked with an asterisk. Court, judge and opposing party stay optional so a case can be saved fast and finished later." : "Tap around. It behaves like the app."}</p>
                </div>
              </div>
            </div>
            )}
          </Exhibit>

          {/* ---------- SYSTEM ---------- */}
          <Exhibit id="system" label="Exhibit G" title="A quiet system where colour only means something." lead="Deep navy anchors the interface. White cards sit on a soft grey page. Colour is saved for meaning, so a glance at a list tells you what needs attention.">
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {([["Navy", C.ink, "Structure and actions"], ["Active", C.ok, "Case is live"], ["Pending", C.warn, "Waiting on something"], ["On hold", C.hold, "Paused"], ["High priority", C.red, "Needs attention now"], ["Brass", C.brass, "Highlights"]] as const).map(([n, hx, u]) => (
                <div key={n}><div className="h-20 rounded-lg" style={{ background: hx }} /><p className="mt-2 text-sm font-bold">{n}</p><p className="text-xs text-[#3d4b66]">{hx}</p><p className="text-xs text-[#3d4b66]">{u}</p></div>
              ))}
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              <div className="rounded-xl border-2 border-[#10244A] p-6"><p className={`${S} text-6xl font-medium`}>14:30</p><p className="mt-3 text-sm text-[#3d4b66]">A serif for big numbers makes the next hearing feel like a stamp on a document.</p></div>
              <div className="rounded-xl border-2 border-[#10244A] p-6"><p className="text-2xl font-bold">Rahman vs Karim</p><p className="mt-1 text-sm text-[#10244A]/60">CS-2024/118 · Rafiq Rahman</p><p className="mt-3 text-sm text-[#3d4b66]">Bold sans for the title. The reference and client sit under it, smaller and lighter.</p></div>
              <div className="rounded-xl border-2 border-[#10244A] p-6"><div className="flex flex-wrap gap-2"><span className="rounded-lg bg-[#10244A] px-4 py-2 text-sm font-semibold text-white">Save Case</span><span className="rounded-full border border-[#10244A]/25 px-3 py-2 text-sm font-semibold">{dot(C.ok)} Active</span></div><p className="mt-4 text-sm text-[#3d4b66]">One filled button per screen. A dot plus a word for every status, never colour alone.</p></div>
            </div>
            {/*<p className="mt-5 text-sm text-[#5a6783]">Hex values are read from the High-Fid screens. <Todo>replace with the exact tokens from your Flutter theme (app_colors.dart)</Todo> The app’s own display face may differ from the one used on this page.</p>*/}
          </Exhibit>

          {/* ---------- BUILD ---------- */}
          <Exhibit id="build" label="Exhibit H" title="Design and code by the same hands." lead="I built the complete frontend in Flutter. When a layout was hard to build I changed the design. When a state was missing in Figma I solved it in code. Nothing was handed over, so nothing was lost in translation.">
            <div className="grid gap-10 lg:grid-cols-2">
              <div>
                <h3 className={`${S} text-3xl font-medium`}>The design system became widgets</h3>
                <div className="mt-4 flex flex-wrap gap-2">{widgets.map((w) => <span key={w} className="rounded-md border-2 border-[#10244A]/20 px-3 py-1.5 text-sm font-semibold">{w}</span>)}</div>
                <p className="mt-4 text-[15px] leading-7 text-[#3d4b66]">Reusable pieces mean a new screen is mostly assembly, and a change to the bottom bar or a button changes everywhere at once.</p>
              </div>
              <div>
                <h3 className={`${S} text-3xl font-medium`}>Built in the app, beyond the Figma frames</h3>
                <div className="mt-4 flex flex-wrap gap-2">{extraScreens.map((w) => <span key={w} className="rounded-md border-2 border-[#10244A]/20 px-3 py-1.5 text-sm font-semibold">{w}</span>)}</div>
                {/*<p className="mt-4 text-[15px] leading-7 text-[#3d4b66]">The High-Fid page shows the main path of each flow. These screens exist in the app’s source. Loading, empty and error states also live in code. <Todo>confirm each state and delete any that the app does not have</Todo></p>*/}
              </div>
            </div>
            <div className="mt-10"><Links /></div>
            {VIDEO_URL && <video src={VIDEO_URL} controls muted loop playsInline className="mt-12 w-full rounded-2xl border-2 border-[#10244A]" />}
          </Exhibit>

          {/* ---------- OUTCOME ---------- */}
          <Exhibit id="outcome" label="Exhibit I" title="Delivered, limited, and what comes next.">
            <div className="grid gap-10 lg:grid-cols-3">
              <div className="border-t-2 border-[#1F7A55] pt-4">
                <h3 className={`${S} text-2xl font-medium`}>Delivered</h3>
                <ul className="mt-4 space-y-3 leading-7 text-[#3d4b66]"><li>35 high-fidelity frames and a shared design system</li><li>Five-tab navigation plus eight quick actions on Home</li><li>Cases, clients, tasks, documents, expenses, reminders, team payments, schedule and settings</li><li>A complete Flutter frontend</li></ul>
              </div>
              <div className="border-t-2 border-[#C77A1A] pt-4">
                <h3 className={`${S} text-2xl font-medium`}>Known limits</h3>
                <ul className="mt-4 space-y-3 leading-7 text-[#3d4b66]"><li>PDFs store file names only in this prototype</li><li>Reminders are in-app. SMS and WhatsApp need a messaging integration</li><li>The communication log is manual</li><li>Error and empty states need design</li></ul>
              </div>
              <div className="border-t-2 border-[#B8862B] pt-4">
                <h3 className={`${S} text-2xl font-medium`}>After release</h3>
                {/*<p className="mt-4 leading-7 text-[#3d4b66]">We will improve the app after release and add more features. <Todo>add roadmap items once decided</Todo></p>*/}
              </div>
            </div>

            <h3 className={`${S} mt-16 text-3xl font-medium`}>How we will know it works</h3>
            <p className="mt-2 max-w-2xl text-[15px] leading-7 text-[#3d4b66]">These are targets for the first real users, not results.</p>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {[["< 10 s", "To find the next hearing", "From opening the app"], ["≥ 4 of 5", "Test tasks done unaided", "In moderated sessions"], ["Weekly", "Return use by active lawyers", "Within the first month"]].map(([v, l, n]) => (
                <div key={l} className="rounded-xl border-2 border-[#10244A] p-6"><p className={`${S} text-4xl font-medium`}>{v}</p><p className="mt-2 font-semibold">{l}</p><p className="text-sm text-[#3d4b66]">{n}</p></div>
              ))}
            </div>

            <h3 className={`${S} mt-16 text-3xl font-medium`}>What building it taught me</h3>
            <div className="mt-4 divide-y divide-[#10244A]/15 border-y border-[#10244A]/15">
              {[["Lead with the question the user is asking.", "Putting the next hearing at the top of Home made every later decision easier."], ["Building in code finds the missing states.", "Empty lists, errors and saving only appear when you implement them. A design file shows the happy path."], ["State the limits.", "Saying what the MVP does not do keeps the design honest and sets up the next release."]].map(([t, d]) => (
                <div key={t} className="grid gap-2 py-5 md:grid-cols-[1fr_1.2fr]"><h4 className={`${S} text-2xl font-medium`}>{t}</h4><p className="leading-7 text-[#3d4b66]">{d}</p></div>
              ))}
            </div>
          </Exhibit>
        </main>
      </div>

      {/* ============ ABOUT ============ */}
      <section className="border-t-2 border-[#10244A] bg-[#10244A] text-white">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-5 py-20 sm:px-12 lg:grid-cols-2">
          <div>
            <h2 className={`${S} text-5xl font-medium leading-tight sm:text-6xl`}>Hi, I’m {ME.name}.</h2>
            <p className={`${S} mt-3 text-2xl italic text-[#E0B964]`}>{ME.role}</p>
            <p className="mt-6 max-w-xl text-lg leading-8 text-white/80">{ME.bio}</p>
          </div>
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">{ME.skills.map((s) => <span key={s} className="rounded-md border border-white/30 px-3 py-1.5 text-sm font-semibold">{s}</span>)}</div>
            <div className="flex flex-wrap gap-3">
              <Link href="/contact" className="rounded-md bg-[#E0B964] px-6 py-3 text-sm font-bold text-[#10244A] transition hover:bg-[#f0cd7f]">Let’s work together</Link>
              <a href={FIGMA_URL} target="_blank" rel="noreferrer noopener" className="rounded-md border border-white/40 px-6 py-3 text-sm font-semibold transition hover:bg-white hover:text-[#10244A]">View the Figma file</a>
              {REPO_URL && <a href={REPO_URL} target="_blank" rel="noreferrer noopener" className="rounded-md border border-white/40 px-6 py-3 text-sm font-semibold transition hover:bg-white hover:text-[#10244A]">GitHub</a>}
              <Link href="/projects" className="rounded-md border border-white/40 px-6 py-3 text-sm font-semibold transition hover:bg-white hover:text-[#10244A]">More projects</Link>
            </div>
          </div>
        </div>
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 pb-10 sm:px-12"><p className={`${S} text-3xl`}>Lawbuds</p><a href="#top" className="text-sm font-semibold text-white/80 hover:text-white">Back to top ↑</a></div>
      </section>
    </article>
  );
}