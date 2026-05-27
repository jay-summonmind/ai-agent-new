"use client";

export function PersistentWorkflowCard({
  title,
  description,
  status,
  timestamp
}: {
  title: string;
  description: string;
  status: "active" | "completed" | "pending";
  timestamp: string;
}) {
  const statusLabel = status === "completed" ? "Done" : status === "active" ? "Active" : "Pending";
  const statusClasses =
    status === "completed"
      ? "bg-limevolt/15 text-limevolt border-limevolt/30"
      : status === "active"
      ? "bg-cyanvolt/10 text-cyanvolt border-cyanvolt/30"
      : "bg-white/5 text-slate-400 border-white/10";

  return (
    <div className="rounded-[26px] border p-4 shadow-sm border-white/10 bg-[#091015] transition hover:-translate-y-0.5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          <p className="mt-2 text-xs leading-5 text-slate-400">{description}</p>
        </div>
        <span className={`rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.24em] ${statusClasses}`}>{statusLabel}</span>
      </div>
      <div className="mt-4 text-[11px] uppercase tracking-[0.24em] text-slate-500">{timestamp}</div>
    </div>
  );
}
