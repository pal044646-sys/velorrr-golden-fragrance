import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { ArrowUp, Link2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { getThread, requestHuman, sendSupportMessage } from "@/lib/support.functions";
import { getVisitorKey } from "@/lib/support-visitor";
import { threadsKey } from "./support";

export const Route = createFileRoute("/support/$threadId")({ ssr: false, component: () => {
  const { threadId } = Route.useParams();
  return <ChatWindow key={threadId} threadId={threadId} />;
} });

type Msg = { id: string; role: string; content: string };
const field = "w-full border border-input bg-background px-3 py-2 text-sm focus:border-highlight focus:outline-none";

function ChatWindow({ threadId }: { threadId: string }) {
  const qc = useQueryClient();
  const { data, error } = useQuery({ queryKey: ["support-thread", threadId], queryFn: () => getThread({ data: { visitorKey: getVisitorKey(), id: threadId } }) });
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState<{ number: string; code: string } | null>(null);
  const [showOrder, setShowOrder] = useState(false);
  const [showHuman, setShowHuman] = useState(false);
  const [status, setStatus] = useState("open");
  const box = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);

  const loaded = useRef(false);
  useEffect(() => { if (data && !loaded.current) { loaded.current = true; setMsgs(data.messages); setStatus(data.thread.status); } }, [data]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, busy]);
  useEffect(() => { if (!busy) box.current?.focus(); }, [busy]);

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const t = text.trim();
    if (!t || busy) return;
    setText("");
    setMsgs((m) => [...m, { id: `u${Date.now()}`, role: "user", content: t }]);
    setBusy(true);
    try {
      const r = await sendSupportMessage({ data: { visitorKey: getVisitorKey(), id: threadId, text: t, order } });
      setMsgs((m) => [...m, { id: `a${Date.now()}`, role: "assistant", content: r.content }]);
      if (r.handoff) { setShowHuman(true); setStatus((s) => (s === "open" ? "needs_human" : s)); }
      void qc.invalidateQueries({ queryKey: threadsKey });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Message failed");
      setText(t);
    } finally { setBusy(false); }
  };

  const handOver = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      await requestHuman({ data: { visitorKey: getVisitorKey(), id: threadId, email: String(f.get("email")), note: String(f.get("note") || "") } });
      setStatus("handed_off"); setShowHuman(false);
      toast.success("Thanks — our team will email you soon.");
      void qc.invalidateQueries({ queryKey: threadsKey });
    } catch { toast.error("Please enter a valid email."); }
  };

  if (error) return <p className="text-sm text-muted-foreground">This conversation isn't available in this browser.</p>;

  return (
    <section className="flex min-h-[70svh] flex-col border border-border bg-card">
      <header className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-primary font-display text-lg text-primary-foreground">I</span>
          <div>
            <p className="font-display text-xl leading-none">Ittrafa Concierge</p>
            <p className="text-[11px] text-muted-foreground">{status === "handed_off" ? "Passed to our team — we'll email you" : "Answers from our help guide & your order"}</p>
          </div>
        </div>
        <button onClick={() => setShowHuman(true)} className="flex items-center gap-1 text-[11px] uppercase tracking-[0.15em] text-highlight"><UserRound className="h-4 w-4" />Person</button>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {msgs.length === 0 && !busy && <p className="text-sm text-muted-foreground">Ask about our fragrances, combo offers, payments or your order.</p>}
        {msgs.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="ml-auto max-w-[80%] bg-primary px-3 py-2 text-sm text-primary-foreground">{m.content}</div>
          ) : (
            <div key={m.id} className="prose prose-sm max-w-[90%] text-foreground"><ReactMarkdown>{m.content}</ReactMarkdown></div>
          ),
        )}
        {busy && <p className="animate-pulse text-sm text-muted-foreground">Concierge is typing…</p>}
        {showHuman && status !== "handed_off" && (
          <form onSubmit={handOver} className="max-w-sm space-y-2 border border-highlight/50 bg-background p-3">
            <p className="text-sm">Leave your email and a person from our team will reply.</p>
            <input name="email" type="email" required placeholder="Your email" className={field} />
            <input name="note" maxLength={500} placeholder="Anything to add? (optional)" className={field} />
            <button className="w-full bg-primary py-2 text-[11px] uppercase tracking-[0.2em] text-primary-foreground">Send to team</button>
          </form>
        )}
        <div ref={end} />
      </div>

      {showOrder && (
        <div className="flex flex-wrap gap-2 border-t border-border p-3">
          <input id="on" placeholder="Order number" className={`${field} flex-1`} defaultValue={order?.number} />
          <input id="oc" placeholder="Access code" className={`${field} flex-1`} defaultValue={order?.code} />
          <button
            className="border border-highlight px-3 text-xs text-highlight"
            onClick={() => {
              const n = (document.getElementById("on") as HTMLInputElement).value.trim();
              const c = (document.getElementById("oc") as HTMLInputElement).value.trim();
              if (!n || c.length < 6) { toast.error("Enter your order number and access code."); return; }
              setOrder({ number: n, code: c }); setShowOrder(false); toast.success("Order linked — ask away.");
            }}
          >Link</button>
        </div>
      )}
      <form onSubmit={send} className="flex items-end gap-2 border-t border-border p-3">
        <button type="button" onClick={() => setShowOrder((v) => !v)} aria-label="Link order" className={`p-2 ${order ? "text-highlight" : "text-muted-foreground"}`}><Link2 className="h-5 w-5" /></button>
        <textarea
          ref={box} value={text} rows={1} maxLength={1000} placeholder="Ask the concierge…"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }}
          className={`${field} max-h-32 resize-none`}
        />
        <button disabled={busy || !text.trim()} aria-label="Send" className="grid h-9 w-9 shrink-0 place-items-center bg-primary text-primary-foreground disabled:opacity-50"><ArrowUp className="h-4 w-4" /></button>
      </form>
    </section>
  );
}
