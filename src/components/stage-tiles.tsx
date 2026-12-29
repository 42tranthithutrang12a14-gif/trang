"use client";

import { useRouter } from "next/navigation";
import { stageStore } from "@/lib/local-store";

type Stage = { id: string; icon: string; title: string; desc: string };

/** "Bạn đang ở đâu?": remembers the answer and opens the list of things to do for that place. */
export function StageTiles({ stages }: { stages: Stage[] }) {
  const router = useRouter();
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {stages.map((stage) => (
        <button
          key={stage.id}
          type="button"
          onClick={() => {
            stageStore.write(stage.id);
            router.push("/lo-trinh");
          }}
          className="flex min-h-24 items-center gap-4 rounded-2xl border-2 border-border bg-surface p-4 text-left transition-colors hover:border-accent/50 active:bg-accent/5 sm:flex-col sm:items-start sm:gap-2"
        >
          <span className="text-3xl" aria-hidden>
            {stage.icon}
          </span>
          <span>
            <span className="block text-base font-bold text-foreground">{stage.title}</span>
            <span className="mt-0.5 block text-sm leading-snug text-muted">{stage.desc}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
