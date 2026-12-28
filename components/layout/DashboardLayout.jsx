"use client";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
export function DashboardLayout({ children, title = "Dashboard" }) { const [open, setOpen] = useState(false); const reducedMotion = useReducedMotion(); return <div className="workspace-shell flex min-h-screen min-w-0 overflow-x-hidden bg-[#09090b]"><Sidebar open={open} onClose={() => setOpen(false)} />{open && <button className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setOpen(false)} aria-label="Close navigation overlay" />}<div className="min-w-0 flex-1"><Header title={title} onMenu={() => setOpen(true)} /><motion.main className="mx-auto min-w-0 max-w-[1500px] p-5 sm:p-8" initial={reducedMotion ? false : { opacity: 0, y: 12 }} animate={reducedMotion ? undefined : { opacity: 1, y: 0 }} transition={{ duration: .45, ease: [0.2, 0.8, 0.2, 1] }}>{children}</motion.main></div></div>; }
