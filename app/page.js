import Link from "next/link";
import {
  ArrowRight,
  Check,
  Eraser,
  ImagePlus,
  Layers3,
  Scan,
  Sparkles,
  WandSparkles,
  UploadCloud,
} from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { FAQ } from "@/components/landing/FAQ";

const features = [
  [
    WandSparkles,
    "AI Image Editing",
    "Direct your edits with natural language.",
  ],
  [
    Layers3,
    "Background Replacement",
    "Put every subject in the right setting.",
  ],
  [Eraser, "Object Removal", "Clean up distractions with intention."],
  [Sparkles, "Generative Fill", "Extend the frame beyond the original."],
  [Scan, "Image Enhancement", "Bring clarity and detail to every pixel."],
  [
    ImagePlus,
    "AI Image Generation",
    "Start with a blank canvas and a thought.",
  ],
];

export default function HomePage() {
  return (
    <main className="mesh-bg overflow-hidden">
      <Navbar />
      <section className="mx-auto grid max-w-7xl items-center gap-16 px-6 pb-28 pt-20 lg:grid-cols-[1.05fr_.95fr] lg:px-10">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3.5 py-2 text-xs font-semibold text-violet-300">
            <Sparkles size={14} /> THE CREATIVE OS FOR YOUR IDEAS
          </div>
          <h1 className="display-font max-w-3xl text-5xl font-bold leading-[1.03] tracking-tight sm:text-7xl">
            Create beyond{" "}
            <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-indigo-300 bg-clip-text text-transparent">
              imagination
            </span>{" "}
            with AI.
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-zinc-400">
            Transform ordinary images into extraordinary visuals with the power
            of artificial intelligence.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="rounded-xl bg-violet-500 px-6 py-3.5 font-semibold shadow-xl shadow-violet-500/20 hover:bg-violet-400"
            >
              Start creating <ArrowRight className="ml-2 inline" size={17} />
            </Link>
            <a
              href="#features"
              className="rounded-xl border border-zinc-700 px-6 py-3.5 font-semibold text-zinc-300 hover:border-violet-400"
            >
              Explore features
            </a>
          </div>
          <div className="mt-8 flex items-center gap-4 text-xs text-zinc-500">
            <Check className="text-emerald-400" size={15} /> No credit card
            required <Check className="text-emerald-400" size={15} /> Built for
            creators
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-10 rounded-full bg-violet-500/10 blur-3xl" />
          <div className="relative rounded-3xl border border-white/10 bg-[#141419] p-3 shadow-2xl">
            <div className="rounded-2xl border border-white/10 bg-[#0d0d11] p-5">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-xs text-zinc-500">
                  BEFORE / AFTER PREVIEW
                </span>
                <span className="rounded-full bg-emerald-400/10 px-2 py-1 text-[10px] text-emerald-300">
                  DEMO
                </span>
              </div>
              <div className="grid aspect-[4/3] grid-cols-2 gap-2 overflow-hidden rounded-xl">
                <div className="relative overflow-hidden bg-zinc-900">
                  <img src="/demo/original.jpg" alt="Original image" className="h-full w-full object-cover" />
                  <span style={{ color: "#ffffff" }} className="absolute bottom-3 left-3 rounded bg-black/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-widest !text-white">
                    Original
                  </span>
                </div>
                <div className="relative overflow-hidden bg-zinc-900">
                  <img src="/demo/edited.png" alt="Edited image" className="h-full w-full object-cover" />
                  <span style={{ color: "#ffffff" }} className="absolute bottom-3 left-3 rounded bg-black/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-widest !text-white">
                    Edited
                  </span>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300">
                  <WandSparkles size={16} />
                </div>
                <div>
                  <p className="text-xs font-semibold">
                    A clearer creative direction
                  </p>
                  <p className="text-[10px] text-zinc-600">
                    Natural language, visual results.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="features" className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
        <div className="mb-12 max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-violet-400">
            One intelligent workspace
          </p>
          <h2 className="display-font mt-3 text-3xl font-semibold sm:text-4xl">
            Everything you need to make the idea real.
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(([Icon, title, text]) => (
            <div
              key={title}
              className="group rounded-2xl border border-zinc-800 bg-[#18181f] p-6 transition hover:-translate-y-1 hover:border-violet-400/40"
            >
              <div className="mb-8 flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                <Icon size={19} />
              </div>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-500">{text}</p>
            </div>
          ))}
        </div>
      </section>
      <section
        id="how-it-works"
        className="border-y border-zinc-800/70 bg-[#101014] px-6 py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-violet-400">
              How it works
            </p>
            <h2 className="display-font mt-3 text-3xl font-semibold">
              From thought to visual in three moves.
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              [
                UploadCloud,
                "01",
                "Upload your image",
                "Bring a photo, sketch, or starting point into your workspace.",
              ],
              [
                WandSparkles,
                "02",
                "Describe your changes",
                "Tell PixelForge what you want to see in plain language.",
              ],
              [
                ArrowRight,
                "03",
                "Download your creation",
                "Review the direction and take your finished visual with you.",
              ],
            ].map(([Icon, number, title, text]) => (
              <div
                key={number}
                className="rounded-2xl border border-zinc-800 bg-[#18181f] p-6"
              >
                <span className="text-sm font-semibold text-violet-400">
                  {number}
                </span>
                <Icon className="my-8 text-zinc-300" size={24} />
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-500">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="pricing" className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
        <div className="mb-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-violet-400">
            Illustrative pricing
          </p>
          <h2 className="display-font mt-3 text-3xl font-semibold">
            A plan for every kind of maker.
          </h2>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {[
            [
              "Free",
              "$0",
              "For exploring the workspace",
              ["12 projects", "48 image previews", "Community guidance"],
            ],
            [
              "Pro",
              "$24",
              "For creators in their flow",
              ["Unlimited projects", "Advanced tools", "Priority workspace"],
            ],
            [
              "Enterprise",
              "Custom",
              "For teams building at scale",
              ["Shared workspaces", "Flexible controls", "Dedicated support"],
            ],
          ].map(([name, price, text, items], index) => (
            <div
              key={name}
              className={`rounded-2xl border p-6 ${index === 1 ? "border-violet-400/50 bg-violet-500/10" : "border-zinc-800 bg-[#18181f]"}`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{name}</h3>
                {index === 1 && (
                  <span className="rounded-full bg-violet-500 px-2 py-1 text-[10px] font-semibold">
                    Popular
                  </span>
                )}
              </div>
              <p className="display-font mt-6 text-4xl font-semibold">
                {price}
                <span className="text-sm font-normal text-zinc-500">
                  {price !== "Custom" && "/ month"}
                </span>
              </p>
              <p className="mt-2 text-sm text-zinc-500">{text}</p>
              <ul className="mt-6 space-y-3 text-sm text-zinc-400">
                {items.map((item) => (
                  <li key={item}>
                    <Check className="mr-2 inline text-emerald-400" size={15} />
                    {item}
                  </li>
                ))}
              </ul>
              <button className="mt-8 w-full rounded-xl border border-zinc-700 py-3 text-sm font-semibold hover:border-violet-400">
                Choose {name}
              </button>
            </div>
          ))}
        </div>
      </section>
      <section id="faq" className="px-6 py-24">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-violet-400">
            FAQ
          </p>
          <h2 className="display-font mt-3 text-3xl font-semibold">
            A few useful answers.
          </h2>
        </div>
        <FAQ />
      </section>
      <footer className="border-t border-zinc-800 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-sm text-zinc-500 sm:flex-row">
          <span className="display-font font-semibold text-zinc-200">
            PixelForge <span className="text-violet-400">AI</span>
          </span>
          <span>© 2025 PixelForge AI. Built for the next idea.</span>
          <span>Product · Company · Socials</span>
        </div>
      </footer>
    </main>
  );
}
