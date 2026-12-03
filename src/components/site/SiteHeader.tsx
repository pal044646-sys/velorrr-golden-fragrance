import { Logo } from "@/components/site/Logo";
import { Link, useNavigate } from "@tanstack/react-router";
import { House, LayoutGrid, Menu, PackageCheck, Search, ShoppingBag, Tag, UserRound, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const SALE_ANNOUNCEMENT = "TRIAL PACK LIMITED OFFER | FIRST TIME OFFER | FREE SHIPPING FOR LIMITED TIME";

const NAV = [
  { to: "/shop", label: "Shop" },
  { to: "/offers", label: "Offers" },
  { to: "/our-story", label: "Our Story" },
  { to: "/contact", label: "Contact" },
  { to: "/support", label: "Help" },
] as const;

const QUICK_LINKS = [
  { to: "/", label: "Home", icon: House },
  { to: "/shop", label: "Shop", icon: LayoutGrid },
  { to: "/offers", label: "Offers", icon: Tag },
  { to: "/order-status", label: "Track order", icon: PackageCheck },
] as const;

export function MobileShopNav() {
  return (
    <nav
      aria-label="Quick shopping links"
      className="mobile-shop-nav fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] text-foreground shadow-[0_-4px_20px_rgb(36_19_24/0.06)] md:hidden"
    >
      <div className="grid h-[var(--mobile-nav-height)] grid-cols-4 px-2">
        {QUICK_LINKS.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: true, includeSearch: false }}
            className="flex flex-col items-center justify-center gap-1 border-t-2 border-transparent text-[11px] font-semibold text-muted-foreground hover:text-primary focus-visible:outline-offset-[-4px] data-[status=active]:border-primary data-[status=active]:text-primary"
          >
            <Icon aria-hidden="true" className="size-[18px]" />
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function SiteHeader() {
  const { count, setOpen } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/shop", search: { q: q.trim() || undefined } });
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-header text-header-foreground">
      <Link
        to="/offers"
        aria-label={SALE_ANNOUNCEMENT}
        className="sale-marquee block overflow-hidden border-b border-border bg-card text-xs font-extrabold tracking-wider text-highlight uppercase hover:underline focus-visible:outline-offset-[-3px]"
      >
        <span aria-hidden="true" className="sale-marquee-track flex w-max motion-reduce:w-full">
          {[0, 1].map((group) => (
            <span
              key={group}
              className={`flex min-h-8 min-w-[100vw] shrink-0 items-center justify-around gap-8 px-4 motion-reduce:min-w-0 motion-reduce:w-full motion-reduce:py-1.5 ${group === 1 ? "motion-reduce:hidden" : ""}`}
            >
              {[0, 1].map((copy) => (
                <span
                  key={copy}
                  className={`whitespace-nowrap motion-reduce:text-center motion-reduce:whitespace-normal ${copy === 0 ? "block" : "hidden lg:motion-safe:block"}`}
                >
                  {SALE_ANNOUNCEMENT}
                </span>
              ))}
            </span>
          ))}
        </span>
      </Link>
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-3 [&_button:focus-visible]:outline-header-foreground [&_a:focus-visible]:outline-header-foreground md:flex md:h-[4.5rem] md:justify-between md:gap-4 md:px-8">
        <div className="col-start-1 row-start-1 md:hidden">
          <Sheet>
            <SheetTrigger aria-label="Open menu" className="grid size-11 place-items-center">
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="left" aria-describedby={undefined} className="bg-card">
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
                  <Link to="/account" className="text-sm font-bold text-muted-foreground hover:text-highlight">
                    My account
                  </Link>
                </SheetClose>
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
          className="col-start-2 row-start-1 shrink-0 justify-self-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <Logo className="text-2xl md:text-3xl" />
        </Link>

        <nav className="hidden items-center gap-5 md:flex lg:gap-10">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="text-xs font-bold uppercase tracking-[0.15em] whitespace-nowrap opacity-90 transition-opacity hover:opacity-100 lg:tracking-[0.25em]"
              activeProps={{ className: "underline underline-offset-4" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="col-start-3 row-start-1 ml-auto flex items-center md:gap-1">
          <Link to="/account" aria-label="My account" className="hidden p-2 hover:opacity-75 md:block">
            <UserRound aria-hidden="true" className="size-5" />
          </Link>
          <button aria-label={searchOpen ? "Close search" : "Search"} aria-expanded={searchOpen} onClick={() => setSearchOpen((s) => !s)} className="p-2 hover:opacity-75 max-md:grid max-md:size-11 max-md:place-items-center">
            {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>
          <button aria-label={`Open cart, ${count} items`} onClick={() => setOpen(true)} className="relative p-2 hover:opacity-75 max-md:grid max-md:size-11 max-md:place-items-center">
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-card px-1 text-[10px] font-bold text-primary">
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
