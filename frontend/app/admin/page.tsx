"use client";

import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { TicketsPanel } from "@/components/dashboard/TicketsPanel";
import { Activity, ArrowLeft, Bot, KeyRound, Ticket } from "lucide-react";
import Link from "next/link";

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-[#101317] px-5 py-6 text-white md:px-8">
      <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[260px_1fr]">
        <aside className="glass rounded-lg p-5">
          <div className="mb-8 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-limevolt text-black">
                <Bot size={20} />
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold">VoltEdge Admin</p>
                <p className="text-xs text-slate-300">AI operations</p>
              </div>
            </div>
            <Link href="/" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/15 bg-white/5 text-slate-200 transition hover:bg-white/10" aria-label="Back to website">
              <ArrowLeft size={17} />
            </Link>
          </div>
          <nav className="space-y-2 text-sm">
            {[["AI Settings", KeyRound], ["Tickets", Ticket], ["Sessions", Activity]].map(([label, Icon]) => {
              const LucideIcon = Icon as typeof KeyRound;
              return (
                <div key={label as string} className="flex items-center gap-3 rounded-lg px-3 py-2 text-slate-200 hover:bg-white/10">
                  <LucideIcon size={16} />
                  {label as string}
                </div>
              );
            })}
          </nav>
        </aside>
        <section className="grid gap-5">
          <SettingsPanel />
          <TicketsPanel />
        </section>
      </div>
    </main>
  );
}
