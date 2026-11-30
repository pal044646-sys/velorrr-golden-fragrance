import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { createThread, listThreads } from "@/lib/support.functions";
import { getVisitorKey } from "@/lib/support-visitor";

const meta = [
  { title: "Support — Ittrafa" },
  { name: "description", content: "Ask the Ittrafa concierge about fragrances, offers and your order." },
  { property: "og:title", content: "Support — Ittrafa" },
  { property: "og:description", content: "Ask the Ittrafa concierge about fragrances, offers and your order." },
  { property: "og:type", content: "website" },
  { name: "twitter:card", content: "summary_large_image" },
];

export const Route = createFileRoute("/support")({
  ssr: false,
  head: () => ({ meta }),
  component: SupportLayout,
});

export const threadsKey = ["support-threads"] as const;

function SupportLayout() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { data: threads = [] } = useQuery({ queryKey: threadsKey, queryFn: () => listThreads({ data: { visitorKey: getVisitorKey() } }) });

  const startNew = async () => {
    const t = await createThread({ data: { visitorKey: getVisitorKey() } });
    await qc.invalidateQueries({ queryKey: threadsKey });
    navigate({ to: "/support/$threadId", params: { threadId: t.id } });
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-5 py-10 md:grid-cols-[240px_1fr] md:px-8">
      <aside className="space-y-3">
        <p className="eyebrow">Concierge</p>
        <button onClick={startNew} className="flex w-full items-center justify-center gap-2 border border-highlight py-2.5 text-[11px] uppercase tracking-[0.2em] text-highlight hover:bg-primary hover:text-primary-foreground">
          <Plus className="h-4 w-4" /> New conversation
        </button>
        <nav className="flex gap-2 overflow-x-auto md:flex-col md:overflow-visible">
          {threads.map((t) => (
            <Link
              key={t.id}
              to="/support/$threadId"
              params={{ threadId: t.id }}
              className={`shrink-0 truncate border px-3 py-2 text-sm md:max-w-none ${path.endsWith(t.id) ? "border-highlight text-foreground" : "border-border text-muted-foreground"} max-w-[200px]`}
            >
              {t.title}
              {t.status !== "open" && <span className="ml-1 text-[10px] text-highlight">· team</span>}
            </Link>
          ))}
        </nav>
      </aside>
      <Outlet />
    </div>
  );
}
