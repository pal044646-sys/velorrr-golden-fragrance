import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { createThread, listThreads } from "@/lib/support.functions";
import { getVisitorKey } from "@/lib/support-visitor";

export const Route = createFileRoute("/support/")({ ssr: false, component: SupportIndex });

function SupportIndex() {
  const navigate = useNavigate();
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      const visitorKey = getVisitorKey();
      const list = await listThreads({ data: { visitorKey } });
      const id = list[0]?.id ?? (await createThread({ data: { visitorKey } })).id;
      navigate({ to: "/support/$threadId", params: { threadId: id }, replace: true });
    })();
  }, [navigate]);
  return <p className="text-sm text-muted-foreground">Opening your conversation…</p>;
}
