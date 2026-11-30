"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { parfsFooter } from "@/content/parfs-home";
import { SplitText } from "./motion/split-text";
import { scrollToTarget } from "./motion/smooth-scroll";

/** Figma: Footer (1440×925). */
export function ParfsFooter() {
  const { headline, cta, contact, subscribe, nav, socials, legals, copyright, region } = parfsFooter;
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

  const mono = "font-mono-p uppercase tracking-[0.02em]";
  const small = `${mono} fs-15 leading-[1.6] max-lg:text-[13px]`;
  const dot = "before:mr-10 before:inline-block before:size-6 before:-translate-y-[0.15em] before:rounded-full before:bg-current before:content-['']";

  return (
    <footer className="relative overflow-hidden bg-p-paper text-p-ink">
      {/* Faint 12-column grid lines, as in the reference */}
      <div aria-hidden className="pointer-events-none absolute inset-0 grid grid-cols-12 px-40 max-lg:grid-cols-4 max-lg:px-[20px]">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className={`border-l border-p-ink/[0.05] ${i >= 4 ? "max-lg:hidden" : ""} ${i === 11 ? "border-r" : ""} max-lg:[&:nth-child(4)]:border-r`} />
        ))}
      </div>

      <div className="relative grid grid-cols-12 gap-x-0 px-40 pt-40 max-lg:grid-cols-2 max-lg:gap-x-[20px] max-lg:gap-y-[48px] max-lg:px-[20px] max-lg:pt-[56px]">
        {/* Headline + CTA */}
        <div className="col-span-7 flex flex-col gap-56 max-lg:col-span-2 max-lg:gap-[28px]">
          <SplitText
            as="h2"
            lines={headline}
            by="word"
            // On phones the two lines flow as one sentence instead of breaking mid-thought.
            lineClassName="max-lg:inline max-lg:after:content-['_']"
            className={`${mono} fs-40 leading-[1.15] tracking-[-0.01em] max-lg:text-[clamp(26px,7.4vw,40px)]`}
          />
          <Link href={cta.href} className={`${small} group self-start border-b-2 border-p-ink pb-4`} data-reveal="fade">
            {cta.label} <span aria-hidden className="inline-block transition-transform duration-500 group-hover:translate-x-4">→</span>
          </Link>
        </div>

        {/* Contact */}
        <div className="col-span-3 max-lg:col-span-2" data-reveal="fade" data-reveal-delay="0.1">
          <a href={`mailto:${contact.email}`} className={`${small} ${dot} p-underline`}>
            {contact.email}
          </a>
        </div>
        <div className="col-span-2 max-lg:col-span-2 max-lg:-mt-[36px]" data-reveal="fade" data-reveal-delay="0.15">
          <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className={`${small} ${dot} p-underline whitespace-nowrap`}>
            {contact.phone}
          </a>
        </div>

        {/* Site nav */}
        <nav aria-label="Footer" className="col-span-7 mt-160 flex flex-col max-lg:col-span-2 max-lg:mt-0" data-reveal="fade">
          {nav.map((n) => (
            <Link key={n.label} href={n.href} className={`${mono} p-underline self-start fs-26 leading-[1.4] max-lg:text-[22px]`}>
              {n.label}
            </Link>
          ))}
        </nav>

        {/* Socials */}
        <nav aria-label="Socials" className="col-span-3 mt-160 flex flex-col max-lg:col-span-1 max-lg:mt-0" data-reveal="fade" data-reveal-delay="0.1">
          {socials.map((s) =>
            s.href ? (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className={`${small} p-underline self-start`}>
                {s.label}
              </a>
            ) : (
              <span key={s.label} className={small}>
                {s.label}
              </span>
            ),
          )}
        </nav>

        {/* Legals + a quiet newsletter field */}
        <div className="col-span-2 mt-160 flex flex-col gap-32 max-lg:col-span-1 max-lg:mt-0" data-reveal="fade" data-reveal-delay="0.15">
          <nav aria-label="Legal" className="flex flex-col">
            {legals.map((l) => (
              <Link key={l.label} href={l.href} className={`${small} p-underline self-start`}>
                {l.label}
              </Link>
            ))}
          </nav>
          <form onSubmit={onSubmit} className="flex flex-col gap-8" title={subscribe.sub}>
            <label className="flex items-center gap-8 border-b border-p-ink/40 pb-6 focus-within:border-p-ink">
              <span className="sr-only">{subscribe.title} — your email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={subscribe.title}
                autoComplete="email"
                className={`${small} min-w-0 flex-1 bg-transparent outline-none placeholder:text-p-ink/45`}
              />
              <button type="submit" disabled={state.status === "sending"} aria-label="Subscribe" className={`${small} disabled:opacity-50`}>
                {state.status === "sending" ? "…" : "→"}
              </button>
            </label>
            <p aria-live="polite" className={`min-h-[1em] p-mono-sm ${state.status === "error" ? "text-[#b4533a]" : "text-p-gold"}`}>
              {state.message}
            </p>
          </form>
        </div>
      </div>

      {/* Giant wordmark — its base is tucked behind the bottom bar */}
      <div className="relative mt-120 h-[calc((100vw-var(--spacing)*80)*0.343*0.62)] overflow-hidden px-40 max-lg:mt-[72px] max-lg:h-[calc((100vw-40px)*0.343*0.62)] max-lg:px-[20px]">
        <SplitText
          as="p"
          lines="PARFS"
          // Font size = content width ÷ 2.91 (the width-to-size ratio of "PARFS" in Italiana), so it spans edge to edge.
          className="font-italiana text-[calc((100vw-var(--spacing)*80)*0.343)] leading-none tracking-[0.02em] whitespace-nowrap text-p-ink [text-box:trim-start_cap] max-lg:text-[calc((100vw-40px)*0.343)]"
          stagger={0.07}
        />
      </div>

      <div className="relative flex items-center justify-between gap-24 bg-p-ink px-40 py-14 font-mono-p fs-12 tracking-[0.04em] text-white uppercase max-lg:flex-col max-lg:items-start max-lg:gap-[8px] max-lg:px-[20px] max-lg:py-[16px] max-lg:text-[11px]">
        <p>{copyright}</p>
        <p>{region}</p>
        <button type="button" onClick={() => scrollToTarget(0)} className="group p-underline">
          Back to top <span aria-hidden className="inline-block transition-transform duration-500 group-hover:-translate-y-3">↑</span>
        </button>
      </div>
    </footer>
  );
}
