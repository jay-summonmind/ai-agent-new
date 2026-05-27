"use client";

import { motion } from "framer-motion";
import { Bot, Gauge, ShieldCheck, Wrench } from "lucide-react";
import { ChatLauncher } from "@/components/chat/ChatLauncher";

const metrics = [
  { label: "Warranty checks", value: "24/7", icon: ShieldCheck },
  { label: "Guided diagnostics", value: "5 flows", icon: Gauge },
  { label: "Repair booking", value: "4 cities", icon: Wrench }
];

export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-graphite">
      <img
        className="absolute inset-0 h-full w-full object-cover"
        src="https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=2200&q=85"
        alt="EV charger background"
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,10,12,0.92),rgba(8,10,12,0.56),rgba(8,10,12,0.42))]" />
      <section className="relative z-10 flex min-h-screen flex-col justify-between px-5 py-5 md:px-10 md:py-8">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-limevolt text-black shadow-glow">
              <Bot size={21} />
            </div>
            <div>
              <p className="text-lg font-semibold leading-none">VoltEdge</p>
              <p className="text-xs text-slate-300">AI Charger Support</p>
            </div>
          </div>
          <a className="rounded-lg border border-white/20 px-4 py-2 text-sm text-white/90 hover:bg-white/10" href="/admin">
            Admin
          </a>
        </header>

        <div className="max-w-3xl pb-10">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="mb-4 inline-flex rounded-full border border-limevolt/50 bg-black/35 px-4 py-2 text-sm text-limevolt">
              Enterprise EV support, powered by avatar AI
            </p>
            <h1 className="max-w-3xl text-5xl font-semibold leading-tight tracking-normal md:text-7xl">
              Real-time charger support for every customer.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-200">
              Technical troubleshooting, warranty validation, service tickets, technician visits, and LiveAvatar conversations in one premium support desk.
            </p>
          </motion.div>
          <div className="mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
            {metrics.map((metric) => (
              <div key={metric.label} className="glass rounded-lg p-4">
                <metric.icon className="mb-3 text-cyanvolt" size={22} />
                <p className="text-2xl font-semibold">{metric.value}</p>
                <p className="text-sm text-slate-300">{metric.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <ChatLauncher />
    </main>
  );
}
