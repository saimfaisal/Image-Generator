"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

const questions = [
  ["Do I need design experience?", "Not at all. HUNTER STDIO is built to help you go from an idea to a polished visual with a simple prompt."],
  ["Which workflows are live today?", "Chat, image generation foundations, voice prompt input, and the protected workspace surfaces are present. Provider credentials and storage configuration are still required for live AI execution."],
  ["Is this a real AI editor?", "The editor surface is prepared, but secure upload and the complete editing provider workflow are still being connected."],
  ["Can I cancel a plan?", "Pricing is illustrative for now. Billing and subscriptions will be added in a later release."],
];

export function FAQ() {
  const [active, setActive] = useState(0);
  return <div className="mx-auto max-w-3xl space-y-3">{questions.map(([question, answer], index) => <div key={question} className="rounded-2xl border border-zinc-200 bg-[#fbfaff]"><button onClick={() => setActive(active === index ? -1 : index)} className="flex w-full items-center justify-between gap-5 p-5 text-left text-sm font-semibold text-zinc-900" aria-expanded={active === index} aria-controls={`faq-answer-${index}`}>{question}<ChevronDown size={18} className={`shrink-0 transition-transform duration-300 ${active === index ? "rotate-180 text-violet-600" : "text-zinc-400"}`} /></button><div id={`faq-answer-${index}`} className={`grid transition-[grid-template-rows,opacity] duration-300 ${active === index ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}><div className="overflow-hidden"><p className="px-5 pb-5 text-sm leading-6 text-zinc-500">{answer}</p></div></div></div>)}</div>;
}
