"use client";

import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";

const links = [["Vision", "#vision"], ["AI Chat", "#chat"], ["Image Studio", "#image"], ["Video Studio", "#video"]];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { data: session } = useSession();
  const close = () => setOpen(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return <nav className={`landing-nav fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "landing-nav-scrolled" : ""}`}>
    <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
      <Link href="/" onClick={close} className="group flex items-center" aria-label="Hunter home"><img src="/logo.png" alt="HUNTER STDIO" className="h-11 w-auto object-contain transition group-hover:scale-[1.03]" /></Link>
      <div className="hidden items-center gap-8 lg:flex">{links.map(([label, href]) => <a key={href} href={href} className="landing-nav-link text-xs font-medium uppercase tracking-[.16em] text-zinc-400 transition hover:text-white">{label}</a>)}</div>
      <div className="hidden items-center gap-5 md:flex">{session ? <><Link href="/dashboard" className="text-xs font-medium uppercase tracking-[.16em] text-zinc-400 transition hover:text-white">Workspace</Link><button onClick={() => signOut({ callbackUrl: "/" })} className="text-xs font-medium uppercase tracking-[.16em] text-zinc-400 transition hover:text-white">Sign out</button></> : <Link href="/login" className="text-xs font-medium uppercase tracking-[.16em] text-zinc-400 transition hover:text-white">Sign in</Link>}<Link href={session ? "/dashboard" : "/register"} className="landing-nav-cta inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold uppercase tracking-[.14em] text-white">{session ? "Open studio" : "Get started"}<ArrowUpRight size={14} /></Link></div>
      <button onClick={() => setOpen(!open)} className="rounded-full border border-white/10 p-2 text-zinc-300 md:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>{open ? <X size={18} /> : <Menu size={18} />}</button>
    </div>
    {open && <div className="mx-4 mb-4 rounded-2xl border border-white/10 bg-[#111117]/95 p-3 shadow-2xl backdrop-blur-xl md:hidden">{links.map(([label, href]) => <a key={href} href={href} onClick={close} className="block rounded-xl px-3 py-3 text-xs font-medium uppercase tracking-[.16em] text-zinc-400 transition hover:bg-white/5 hover:text-white">{label}</a>)}<Link href={session ? "/dashboard" : "/register"} onClick={close} className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-violet-500 px-3 py-3 text-xs font-semibold uppercase tracking-[.14em] text-white">{session ? "Open workspace" : "Get started"}<ArrowUpRight size={14} /></Link></div>}
  </nav>;
}
