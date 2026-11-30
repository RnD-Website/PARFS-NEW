"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { parfsFooter } from "@/content/parfs-home";
import { SplitText } from "./motion/split-text";
import { scrollToTarget } from "./motion/smooth-scroll";

/** Figma: Footer (1440×925). */
export function ParfsFooter() {
  const { contact, subscribe, socials, legals, copyright, region } = parfsFooter;
  const [email, setEmail] = useState("");
  const [state, setState] = useState<{ status: "idle" | "sending" | "done" | "error"; message?: string }>({ status: "idle" });
  const pathname = usePathname();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState({ status: "sending" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        // Submitting the form is the opt-in (the design has no separate consent box).
        body: JSON.stringify({ email, consent: true }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong — please try again.");
      setState({ status: "done", message: data.message ?? "Welcome to the Maison." });
      setEmail("");
    } catch (err) {
      setState({ status: "error", message: err instanceof Error ? err.message : "Something went wrong." });
    }
  }

  // No footer on checkout (distraction-free, like a hosted checkout).
  if (pathname === "/checkout") return null;

  // Rounded "pill" controls, as in the reference footer.
  const pill =
    "group inline-flex h-64 items-center gap-24 rounded-full border border-white/35 px-28 p-mono text-white transition-colors hover:border-white max-lg:h-[52px] max-lg:gap-[16px] max-lg:px-[22px]";
  const bigLink = "p-body fs-28 leading-[1.25] text-white max-lg:text-[22px]";

  return (
    <footer className="relative overflow-hidden bg-black px-40 pt-200 pb-28 text-white max-lg:px-[20px] max-lg:pt-[96px] max-lg:pb-[24px]">
      <div className="flex items-end justify-between gap-[40px] max-lg:flex-col max-lg:items-stretch">
        {/* Headline + subscribe / contact pills */}
        <div className="flex flex-col gap-40 max-lg:gap-[28px]">
          <div className="flex flex-col gap-20 max-lg:gap-[14px]">
            <SplitText
              as="h2"
              lines={subscribe.lines}
              by="word"
              className="p-body fs-96 leading-[0.98] tracking-[-0.035em] max-lg:text-[clamp(44px,12vw,72px)]"
            />
            <p className="p-mono-sm text-white/50" data-reveal="fade">
              {subscribe.sub}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-16 max-lg:gap-[12px]" data-reveal="fade" data-reveal-delay="0.1">
            <form onSubmit={onSubmit} className={`${pill} w-420 focus-within:border-white max-lg:w-full`}>
              <label className="min-w-0 flex-1">
                <span className="sr-only">Your email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="YOUR EMAIL"
                  autoComplete="email"
                  className="w-full bg-transparent p-mono text-white outline-none placeholder:text-white/45"
                />
              </label>
              <button type="submit" disabled={state.status === "sending"} className="p-mono whitespace-nowrap text-p-gold-light transition-colors hover:text-white disabled:opacity-50">
                {state.status === "sending" ? "Sending…" : "Send"} <span aria-hidden className="ml-6 inline-block">→</span>
              </button>
            </form>
            <a href={`mailto:${contact.email}`} className={pill}>
              {contact.email} <span aria-hidden>@</span>
            </a>
            <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className={pill}>
              {contact.phone} <span aria-hidden className="inline-block transition-transform duration-500 group-hover:translate-x-4">→</span>
            </a>
          </div>
          <p aria-live="polite" className={`-mt-24 min-h-[1em] p-mono-sm max-lg:-mt-[16px] ${state.status === "error" ? "text-[#e9a08a]" : "text-p-gold-light"}`}>
            {state.message}
          </p>
        </div>

        {/* Socials */}
        <nav aria-label="Socials" className="flex flex-col pb-56 lg:mr-[12%] max-lg:pb-0" data-reveal="fade" data-reveal-delay="0.2">
          {socials.map((s) =>
            s.href ? (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className={`${bigLink} p-underline`}>
                {s.label}
              </a>
            ) : (
              <span key={s.label} className={bigLink}>
                {s.label}
              </span>
            ),
          )}
        </nav>
      </div>

      {/* Giant wordmark, edge to edge */}
      <SplitText
        as="p"
        lines="PARFS"
        // Font size = content width ÷ 2.91 (the width-to-size ratio of "PARFS" in Italiana), so it spans edge to edge.
        className="mt-120 font-italiana text-[calc((100vw-var(--spacing)*80)*0.343)] max-lg:text-[calc((100vw-40px)*0.343)] leading-[0.8] tracking-[0.02em] whitespace-nowrap text-white [text-box:trim-both_cap_alphabetic] max-lg:mt-[64px]"
        stagger={0.07}
      />

      <div className="mt-40 grid grid-cols-[1fr_auto_1fr_auto] items-center gap-24 p-body fs-15 text-white max-lg:mt-[28px] max-lg:grid-cols-1 max-lg:gap-[14px] max-lg:text-[13px]">
        <p>{copyright}</p>
        <nav aria-label="Legal" className="flex flex-wrap justify-center gap-x-20 gap-y-6 max-lg:justify-start max-lg:gap-x-[16px]">
          {legals.map((l) => (
            <Link key={l.label} href={l.href} className="p-underline">
              {l.label}
            </Link>
          ))}
        </nav>
        <p className="text-right max-lg:text-left">{region}</p>
        <button
          type="button"
          onClick={() => scrollToTarget(0)}
          aria-label="Back to top"
          className="grid size-32 place-items-center rounded-[6px] bg-white text-black transition-transform hover:-translate-y-2 max-lg:size-[32px]"
        >
          ↑
        </button>
      </div>
    </footer>
  );
}
