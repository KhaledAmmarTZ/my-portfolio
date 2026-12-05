"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Navbar from "@/components/Navbar";
import RightSidebar from "@/components/RightSidebar";

/* -------------------------------------------------------------------------- */
/*  Config                                                                    */
/* -------------------------------------------------------------------------- */

const CONFIG = {
  firstName: "Khaled",
  email: "khaledammartz@gmail.com",
  whatsapp: "+8801864488495",
  isAvailable: false,
  replyTime: "2 days",
  timeZone: "Asia/Dhaka",
  city: "Chattogram, Bangladesh",
};

const PRIMARY = "#FF7A3D";

const TOPICS = [
  { id: "project", label: "a project", subject: "Project inquiry" },
  { id: "role", label: "a full-time role", subject: "Full-time opportunity" },
  { id: "collab", label: "a collaboration", subject: "Collaboration" },
  { id: "hello", label: "just saying hi", subject: "Hello" },
] as const;

const FAQ = [
  {
    q: "Are you available for new work?",
    a: CONFIG.isAvailable
      ? "Yes. Tell me what you need and when, and I'll let you know if it fits."
      : "Not right now, but I still read every message and I'm happy to chat or point you in the right direction.",
  },
  {
    q: "How fast do you reply?",
    a: `Usually within ${CONFIG.replyTime}. WhatsApp is often quicker for short questions.`,
  },
  {
    q: "What should I include in my message?",
    a: "What you're building, who it's for, and roughly when you'd like to start. Links help a lot.",
  },
];

const THEME_CSS = `
.ct {
  --ac: ${PRIMARY};
  --ac-text: #a8441a;
  --ac-on: #1c0e06;
  --ink: var(--foreground);
  --muted: color-mix(in srgb, var(--foreground) 62%, transparent);
  --faint: color-mix(in srgb, var(--foreground) 8%, transparent);
  --line: var(--border);
  --err: #b42318;
}
@media (prefers-color-scheme: dark) {
  .ct { --ac-text: ${PRIMARY}; --err: #ff8a80; }
}
@keyframes ctPulse {
  0% { transform: scale(1); opacity: .6; }
  100% { transform: scale(2.6); opacity: 0; }
}
@keyframes ctRise {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
}
.ct-rise { animation: ctRise .7s cubic-bezier(.22,1,.36,1) both; }
@media (prefers-reduced-motion: reduce) {
  .ct *, .ct-rise { animation: none !important; transition-duration: 1ms !important; }
}
`;

/* -------------------------------------------------------------------------- */
/*  Shared classes                                                            */
/* -------------------------------------------------------------------------- */

const ring =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ink)";

const card =
  "relative overflow-hidden rounded-[2rem] border border-(--line) bg-(--faint) p-6 sm:p-8";

const pill =
  `inline-flex items-center justify-center rounded-full border px-4 py-2 text-sm font-medium transition active:scale-95 ${ring}`;

const inlineField =
  "mx-1 inline-block min-w-0 border-0 border-b-2 border-(--line) bg-transparent px-1 pb-0.5 " +
  "text-(--ac-text) outline-none transition-colors placeholder:text-(--muted)/60 " +
  "focus:border-(--ac) aria-[invalid=true]:border-(--err)";

/* -------------------------------------------------------------------------- */
/*  Email helpers                                                             */
/*  Phones: mailto opens the Gmail / mail app.                                */
/*  Desktop: mailto does nothing without a mail client installed, so open     */
/*  Gmail's web composer in a new tab instead.                                */
/* -------------------------------------------------------------------------- */

const isMobileDevice = () =>
  /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

const openEmail = (to: string, subject = "", body = "") => {
  if (isMobileDevice()) {
    window.location.href =
      `mailto:${to}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;
    return;
  }

  window.open(
    "https://mail.google.com/mail/?view=cm&fs=1" +
      `&to=${encodeURIComponent(to)}` +
      `&su=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`,
    "_blank",
    "noopener,noreferrer"
  );
};

/* WhatsApp: wa.me opens the app on phones and WhatsApp Web / Desktop on a PC */
const openWhatsApp = (text: string) => {
  window.open(
    `https://wa.me/${CONFIG.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`,
    "_blank",
    "noopener,noreferrer"
  );
};

/* For plain "Write an email" links: keep mailto on phones, Gmail on desktop */
const composeClick = (e: React.MouseEvent) => {
  if (isMobileDevice()) return;
  e.preventDefault();
  openEmail(CONFIG.email);
};

/* -------------------------------------------------------------------------- */
/*  Small pieces                                                              */
/* -------------------------------------------------------------------------- */

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* value stays visible for manual copy */
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={`${pill} border-(--line) text-(--ink) hover:border-(--muted)`}
      >
        {copied ? "Copied" : "Copy"}
        <span className="sr-only"> {label}</span>
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? `${label} copied` : ""}
      </span>
    </>
  );
}

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M4 14 14 4M6 4h8v8" />
    </svg>
  );
}

function LocalTime() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000 * 15);
    return () => window.clearInterval(id);
  }, []);

  const time = now
    ? new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: CONFIG.timeZone,
      }).format(now)
    : "--:--";

  const hour = now
    ? Number(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          hour12: false,
          timeZone: CONFIG.timeZone,
        }).format(now)
      )
    : 12;

  const awake = hour >= 8 && hour < 23;

  return (
    <>
      <p className="text-sm text-(--muted)">My local time</p>
      <p className="mt-3 text-6xl font-medium tabular-nums tracking-tight text-(--ink) sm:text-7xl">
        {time}
      </p>
      <p className="mt-3 flex items-center gap-2 text-sm text-(--muted)">
        <span className="relative flex size-2">
          {awake && (
            <span
              aria-hidden="true"
              className="absolute inline-flex size-full rounded-full bg-(--ac)"
              style={{ animation: "ctPulse 1.8s ease-out infinite" }}
            />
          )}
          <span
            className={`relative inline-flex size-2 rounded-full ${
              awake ? "bg-(--ac)" : "border-2 border-(--muted)"
            }`}
          />
        </span>
        {CONFIG.city} · {awake ? "probably awake" : "probably asleep"}
      </p>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Sentence-builder form                                                     */
/* -------------------------------------------------------------------------- */

type Errors = Partial<
  Record<"name" | "topic" | "message" | "contact", string>
>;

function SentenceForm() {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState<(typeof TOPICS)[number]["id"] | "">("");
  const [message, setMessage] = useState("");
  const [method, setMethod] = useState<"email" | "whatsapp">("email");
  const [contact, setContact] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  const clear = (key: keyof Errors) =>
    setErrors((e) => ({ ...e, [key]: undefined }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();

    const next: Errors = {};
    if (!name.trim()) next.name = "Tell me your name.";
    if (!topic) next.topic = "Pick what this is about.";
    if (message.trim().length < 10)
      next.message = "Add a few more words so I know how to help.";

    /* WhatsApp needs no number: the message is sent from their own WhatsApp */
    if (
      method === "email" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact.trim())
    ) {
      next.contact = "Enter a valid email, like you@email.com.";
    }

    setErrors(next);
    if (Object.keys(next).length) return;

    const subject = TOPICS.find((t) => t.id === topic)!.subject;

    if (method === "whatsapp") {
      /* Opens WhatsApp with a chat to Khaled, message already written */
      openWhatsApp(
        `Hi ${CONFIG.firstName}! I'm ${name.trim()}.\n\n` +
          `About: ${subject}\n\n` +
          `${message.trim()}`
      );
    } else {
      const body =
        `${message.trim()}\n\n` +
        `Reply via email: ${contact.trim()}\n` +
        `— ${name.trim()}`;

      openEmail(CONFIG.email, `${subject} — ${name.trim()}`, body);
    }

    setSent(true);
  };

  const reset = () => {
    setName("");
    setTopic("");
    setMessage("");
    setContact("");
    setErrors({});
    setSent(false);
  };

  if (sent) {
    return (
      <div className={`${card} ct-rise`} role="status">
        <p className="text-sm uppercase tracking-[0.3em] text-(--ac-text)">
          One last step
        </p>
        <h3 className="mt-4 text-3xl font-medium tracking-tight text-(--ink) sm:text-4xl">
          Thanks, {name.trim()}. {method === "whatsapp" ? "WhatsApp should be open." : "Your email should be open."}
        </h3>
        <p className="mt-4 max-w-xl text-base leading-7 text-(--muted)">
          {method === "whatsapp"
            ? "Your message is ready in a chat with me. Press send there to finish. If nothing opened, check for a blocked pop-up, or message me on "
            : "It opens in Gmail on desktop or your mail app on a phone. Press send there to finish. If nothing opened (check for a blocked pop-up), write to "}
          <span className="break-all text-(--ink)">
            {method === "whatsapp" ? CONFIG.whatsapp : CONFIG.email}
          </span>
          .
        </p>
        <button
          type="button"
          onClick={reset}
          className={`${pill} mt-8 border-(--line) text-(--ink) hover:border-(--muted)`}
        >
          Write another message
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      className={`${card} flex flex-col gap-10`}
    >
      {/* The sentence */}
      <div className="text-2xl font-medium leading-[1.9] tracking-tight text-(--ink) sm:text-4xl sm:leading-[1.7]">
        Hi {CONFIG.firstName}, I&apos;m
        <input
          aria-label="Your name"
          autoComplete="name"
          value={name}
          placeholder="your name"
          aria-invalid={!!errors.name}
          onChange={(e) => {
            setName(e.target.value);
            clear("name");
          }}
          className={`${inlineField} w-44 sm:w-64`}
        />
        and I&apos;d like to talk about
        <span className="ml-2 inline-flex flex-wrap gap-2 align-middle">
          {TOPICS.map((t) => {
            const on = topic === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setTopic(t.id);
                  clear("topic");
                }}
                className={
                  `${pill} text-base sm:text-lg ` +
                  (on
                    ? "border-transparent bg-(--ac) text-(--ac-on)"
                    : "border-(--line) text-(--ink) hover:border-(--ac)")
                }
              >
                {t.label}
              </button>
            );
          })}
        </span>
        .
      </div>

      {(errors.name || errors.topic) && (
        <p role="alert" className="-mt-6 text-sm text-(--err)">
          {errors.name ?? errors.topic}
        </p>
      )}

      {/* Story */}
      <div className="flex flex-col gap-3">
        <label
          htmlFor="story"
          className="text-sm uppercase tracking-[0.25em] text-(--muted)"
        >
          Here&apos;s the story
        </label>
        <textarea
          id="story"
          rows={5}
          value={message}
          placeholder="What are you working on, and how can I help?"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "story-err" : undefined}
          onChange={(e) => {
            setMessage(e.target.value);
            clear("message");
          }}
          className="w-full resize-none rounded-3xl border border-(--line) bg-transparent px-5 py-4 text-lg leading-8 text-(--ink) outline-none transition-colors placeholder:text-(--muted)/60 focus:border-(--ac) aria-[invalid=true]:border-(--err)"
        />
        {errors.message && (
          <p id="story-err" role="alert" className="text-sm text-(--err)">
            {errors.message}
          </p>
        )}
      </div>

      {/* Reply */}
      <div className="flex flex-col gap-3">
        <span className="text-sm uppercase tracking-[0.25em] text-(--muted)">
          Send it by
        </span>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div
            role="radiogroup"
            aria-label="Reply method"
            className="inline-flex self-start rounded-full border border-(--line) p-1"
          >
            {(["email", "whatsapp"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={method === m}
                onClick={() => {
                  setMethod(m);
                  setContact("");
                  clear("contact");
                }}
                className={
                  `rounded-full px-5 py-2 text-sm font-medium transition ${ring} ` +
                  (method === m
                    ? "bg-(--ink) text-(--background)"
                    : "text-(--muted) hover:text-(--ink)")
                }
              >
                {m === "email" ? "Email" : "WhatsApp"}
              </button>
            ))}
          </div>

          {method === "email" ? (
          <input
            aria-label="Your email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={contact}
            placeholder="your email, so I can reply"
            aria-invalid={!!errors.contact}
            aria-describedby={errors.contact ? "contact-err" : undefined}
            onChange={(e) => {
              setContact(e.target.value);
              clear("contact");
            }}
            className="h-12 min-w-0 flex-1 rounded-full border border-(--line) bg-transparent px-5 text-base text-(--ink) outline-none transition-colors placeholder:text-(--muted)/60 focus:border-(--ac) aria-[invalid=true]:border-(--err)"
          />
          ) : (
            <p className="flex h-12 flex-1 items-center rounded-full border border-dashed border-(--line) px-5 text-sm text-(--muted)">
              WhatsApp opens with your message ready. No number needed.
            </p>
          )}
        </div>

        {errors.contact && (
          <p id="contact-err" role="alert" className="text-sm text-(--err)">
            {errors.contact}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className={`group inline-flex h-14 items-center gap-3 rounded-full bg-(--ac) pl-8 pr-2 text-base font-semibold text-(--ac-on) transition hover:brightness-110 active:scale-[0.98] ${ring}`}
        >
          {method === "whatsapp" ? "Continue in WhatsApp" : "Send message"}
          <span className="grid size-10 place-items-center rounded-full bg-(--ac-on) text-(--ac)">
            <Arrow className="transition-transform duration-500 group-hover:rotate-45" />
          </span>
        </button>

        <p className="text-sm text-(--muted)">
          {method === "whatsapp"
            ? "Opens WhatsApp with everything filled in."
            : "Opens Gmail (desktop) or your mail app (phone) with everything filled in."}
        </p>
      </div>
    </form>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function ContactPage() {
  const whatsappDigits = CONFIG.whatsapp.replace(/\D/g, "");

  useEffect(() => {
    document.title = "Contact | Khaled Ammar";
  }, []);

  return (
    <>
    <Navbar />
    <main
      className="ct relative w-full overflow-x-clip pb-28 pt-32 sm:pt-40"
      style={{ "--ac": PRIMARY } as CSSProperties}
    >
      <style>{THEME_CSS}</style>

      {/* Big soft glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[40rem] w-[60rem] max-w-full -translate-x-1/2 rounded-full opacity-20 blur-3xl"
        style={{ background: `radial-gradient(closest-side, ${PRIMARY}, transparent)` }}
      />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 sm:px-8 lg:px-12">
        {/* ================= HERO ================= */}
        <header className="ct-rise flex flex-col gap-8">
          <p
            role="status"
            className="inline-flex items-center gap-3 self-start rounded-full border border-(--line) px-4 py-2 text-sm text-(--muted)"
          >
            <span className="relative flex size-2">
              {CONFIG.isAvailable && (
                <span
                  aria-hidden="true"
                  className="absolute inline-flex size-full rounded-full bg-(--ac)"
                  style={{ animation: "ctPulse 1.8s ease-out infinite" }}
                />
              )}
              <span
                className={`relative inline-flex size-2 rounded-full ${
                  CONFIG.isAvailable
                    ? "bg-(--ac)"
                    : "border-2 border-(--muted)"
                }`}
              />
            </span>
            {CONFIG.isAvailable
              ? "Open to new work"
              : "Not taking new work right now"}
          </p>

          <h1 className="text-[clamp(3rem,10vw,8rem)] font-medium leading-[0.95] tracking-tighter text-(--ink)">
            Let&apos;s{" "}
            <span className="italic text-(--ac-text)">talk</span>
            <span className="text-(--ac)">.</span>
          </h1>

          <p className="max-w-xl text-lg leading-8 text-(--muted)">
            Fill in the sentence below, or skip the form and use whatever app
            you like best. Either way, I read everything.
          </p>
        </header>

        {/* ================= FORM ================= */}
        <SentenceForm />

        {/* ================= BENTO ================= */}
        <section
          aria-labelledby="direct-heading"
          className="flex flex-col gap-6"
        >
          <h2
            id="direct-heading"
            className="text-sm uppercase tracking-[0.3em] text-(--muted)"
          >
            Or reach me directly
          </h2>

          <div className="grid gap-4 md:grid-cols-6">
            {/* Email */}
            <div className={`${card} md:col-span-4`}>
              <p className="text-sm text-(--muted)">Email</p>
              <a
                href={`mailto:${CONFIG.email}`}
                onClick={composeClick}
                className={`group mt-3 flex items-start gap-3 break-all text-2xl font-medium tracking-tight text-(--ink) transition-colors hover:text-(--ac-text) sm:text-4xl ${ring}`}
              >
                {CONFIG.email}
                <Arrow className="mt-2 shrink-0 transition-transform duration-500 group-hover:rotate-45" />
              </a>
              <div className="mt-6 flex flex-wrap gap-2">
                <a
                  href={`mailto:${CONFIG.email}`}
                  onClick={composeClick}
                  className={`${pill} border-transparent bg-(--ac) text-(--ac-on) hover:brightness-110`}
                >
                  Write an email
                </a>
                <CopyButton value={CONFIG.email} label="email address" />
              </div>
            </div>

            {/* Local time */}
            <div className={`${card} md:col-span-2`}>
              <LocalTime />
            </div>

            {/* WhatsApp */}
            <div className={`${card} md:col-span-3`}>
              <p className="text-sm text-(--muted)">WhatsApp</p>
              <p className="mt-3 break-all text-2xl font-medium tracking-tight text-(--ink) sm:text-3xl">
                {CONFIG.whatsapp}
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${pill} border-(--ac) text-(--ac-text) hover:bg-(--ac)/10`}
                >
                  Open chat
                </a>
                <CopyButton value={CONFIG.whatsapp} label="WhatsApp number" />
              </div>
            </div>

            {/* Reply time */}
            <div className={`${card} md:col-span-1`}>
              <p className="text-sm text-(--muted)">Reply</p>
              <p className="mt-3 text-3xl font-medium tracking-tight text-(--ink)">
                ~{CONFIG.replyTime}
              </p>
            </div>

            {/* Socials */}
            <div className={`${card} md:col-span-2`}>
              <p className="text-sm text-(--muted)">Elsewhere</p>
              <div className="mt-4 flex gap-3">
                <RightSidebar mobile />
              </div>
            </div>
          </div>
        </section>

        {/* ================= FAQ ================= */}
        <section aria-labelledby="faq-heading" className="flex flex-col gap-6">
          <h2
            id="faq-heading"
            className="text-sm uppercase tracking-[0.3em] text-(--muted)"
          >
            Quick answers
          </h2>

          <div className="divide-y divide-(--line) border-y border-(--line)">
            {FAQ.map((item) => (
              <details key={item.q} className="group py-6">
                <summary
                  className={`flex cursor-pointer list-none items-center justify-between gap-6 text-xl font-medium text-(--ink) sm:text-2xl [&::-webkit-details-marker]:hidden ${ring}`}
                >
                  {item.q}
                  <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center rounded-full border border-(--line) text-(--ac-text) transition-transform duration-300 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-4 max-w-2xl text-base leading-7 text-(--muted)">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </main>
    </>
  );
}