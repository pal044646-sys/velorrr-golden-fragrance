import { Logo } from "@/components/site/Logo";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const CHRISTMAS = Date.parse("2026-12-25T00:00:00+05:30");
const SECONDS_PER_DAY = 24 * 60 * 60;

function ChristmasCountdown() {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setSecondsLeft(Math.max(0, Math.ceil((CHRISTMAS - Date.now()) / 1000)));
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const remaining = secondsLeft ?? 0;
  const days = Math.floor(remaining / SECONDS_PER_DAY);
  const hours = Math.floor((remaining % SECONDS_PER_DAY) / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;

  return (
    <div
      role="timer"
      className="flex h-10 items-center justify-center gap-2 bg-primary px-3 text-center text-xs font-semibold text-primary-foreground md:hidden"
    >
      <span>Christmas Day · 25 December</span>
      {secondsLeft !== null && secondsLeft > 0 && (
        <span className="border-l border-primary-foreground/25 pl-2 tabular-nums">
          {days}d {String(hours).padStart(2, "0")}h {String(minutes).padStart(2, "0")}m {String(seconds).padStart(2, "0")}s
        </span>
      )}
    </div>
  );
}

const NAV = [
  { to: "/shop", label: "Shop" },
  { to: "/offers", label: "Offers" },
  { to: "/our-story", label: "Our Story" },
  { to: "/contact", label: "Contact" },
  { to: "/support", label: "Help" },
] as const;

export function SiteHeader() {
  const { count, setOpen } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const isHome = useRouterState({ select: (state) => state.location.pathname === "/" });
  const [overHero, setOverHero] = useState(true);

  useEffect(() => {
    if (!isHome) return;

    const updateHeaderContrast = () => {
      const hero = document.getElementById("home-hero");
      const navCenter = window.matchMedia("(width < 48rem)").matches ? 80 : 40;
      setOverHero((hero?.getBoundingClientRect().bottom ?? 0) > navCenter);
    };

    updateHeaderContrast();
    window.addEventListener("scroll", updateHeaderContrast, { passive: true });
    window.addEventListener("resize", updateHeaderContrast);
    return () => {
      window.removeEventListener("scroll", updateHeaderContrast);
      window.removeEventListener("resize", updateHeaderContrast);
    };
  }, [isHome]);

  const headerSurface = isHome && overHero ? "border-transparent bg-transparent" : "border-border bg-background";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/shop", search: { q: q.trim() || undefined } });
    setSearchOpen(false);
  };

  return (
    <header className={`sticky top-0 z-40 border-b text-foreground ${headerSurface}`}>
      {isHome && <ChristmasCountdown />}
      <div className="mx-auto grid h-20 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-3 md:flex md:justify-between md:gap-4 md:px-8">
        <div className="col-start-1 row-start-1 md:hidden">
          <Sheet>
            <SheetTrigger aria-label="Open menu" className="grid size-11 place-items-center">
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="left" className="bg-background">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <nav className="mt-10 flex flex-col gap-6 px-2">
                {NAV.map((n) => (
                  <SheetClose key={n.to} asChild>
                    <Link to={n.to} className="font-display text-2xl font-bold text-foreground hover:text-highlight">
                      {n.label}
                    </Link>
                  </SheetClose>
                ))}
                <SheetClose asChild>
                  <Link to="/order-status" className="text-sm font-bold text-muted-foreground hover:text-highlight">
                    Track your order
                  </Link>
                </SheetClose>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
        <Link
          to="/"
          aria-label="ITTRAFA home"
          className="col-start-2 row-start-1 shrink-0 justify-self-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Logo className="text-2xl md:text-3xl" />
        </Link>

        <nav className="hidden items-center gap-10 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="text-xs font-bold uppercase tracking-[0.25em] opacity-90 transition-opacity hover:opacity-100"
              activeProps={{ className: "underline underline-offset-4" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="col-start-3 row-start-1 ml-auto flex items-center md:gap-1">
          <button aria-label="Search" onClick={() => setSearchOpen((s) => !s)} className="p-2 hover:opacity-75 max-md:grid max-md:size-11 max-md:place-items-center">
            {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>
          <button aria-label={`Open cart, ${count} items`} onClick={() => setOpen(true)} className="relative p-2 hover:opacity-75 max-md:grid max-md:size-11 max-md:place-items-center">
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>
      {searchOpen && (
        <form onSubmit={submit} className="border-t border-border bg-background">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-4 md:px-8">
            <Search className="h-4 w-4 text-highlight" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search fragrances, notes, families…"
              aria-label="Search fragrances"
              className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
        </form>
      )}
    </header>
  );
}
