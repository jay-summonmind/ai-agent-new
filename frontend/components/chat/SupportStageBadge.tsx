"use client";

export function SupportStageBadge({ stage }: { stage: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-cyanvolt/15 bg-cyanvolt/10 px-4 py-2 text-sm font-semibold text-cyanvolt shadow-glow">
      <span className="h-2.5 w-2.5 rounded-full bg-cyanvolt shadow-[0_0_20px_rgba(60,231,255,0.25)]" />
      <span>{stage}</span>
    </div>
  );
}
