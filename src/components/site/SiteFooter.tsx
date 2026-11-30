import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { settingsQuery } from "@/lib/queries";
import { Logo } from "./Logo";

export function SiteFooter() {
  const { data: s } = useQuery(settingsQuery());
  const storedName = s?.business_name?.trim();
  const businessName = storedName && !/^vell?orrr$/i.test(storedName) ? storedName : "Ittrafa";
  return (
    <footer className="light-surface border-t border-border bg-background pb-[calc(var(--mobile-nav-height)+env(safe-area-inset-bottom))] text-foreground md:pb-0">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-4 md:px-8">
        <div className="space-y-4">
          <Logo className="text-primary" />
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">Leave a lasting impression.</p>
        </div>
        <div>
          <p className="eyebrow mb-4">Shop</p>
          <ul className="space-y-2 text-sm text-foreground/80">
            <li><Link to="/shop" className="hover:text-highlight">All fragrances</Link></li>
            <li><Link to="/perfume-gifts" className="hover:text-highlight">Perfume gift guide</Link></li>
            <li><Link to="/order-status" className="hover:text-highlight">Order status</Link></li>
            <li><Link to="/faq" className="hover:text-highlight">FAQs</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-4">Policies</p>
          <ul className="space-y-2 text-sm text-foreground/80">
            <li><Link to="/shipping-policy" className="hover:text-highlight">Shipping policy</Link></li>
            <li><Link to="/returns" className="hover:text-highlight">Returns & refunds</Link></li>
            <li><Link to="/privacy" className="hover:text-highlight">Privacy policy</Link></li>
            <li><Link to="/terms" className="hover:text-highlight">Terms & conditions</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-4">Contact</p>
          <ul className="space-y-2 text-sm text-foreground/80">
            <li><Link to="/support" className="hover:text-highlight">Contact support</Link></li>
            {s?.support_email && <li>{s.support_email}</li>}
            {s?.phone && <li>{s.phone}</li>}
            {s?.address && <li className="text-muted-foreground">{s.address}</li>}
            <li className="flex gap-4 pt-2">
              {s?.instagram_url && <a href={s.instagram_url} target="_blank" rel="noreferrer" className="hover:text-highlight">Instagram</a>}
              {s?.facebook_url && <a href={s.facebook_url} target="_blank" rel="noreferrer" className="hover:text-highlight">Facebook</a>}
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-5 py-6 text-xs text-muted-foreground md:flex-row md:px-8">
          <p>© {new Date().getFullYear()} {businessName}. All rights reserved.</p>
          <p>{s?.gstin ? `GSTIN: ${s.gstin}` : "Secure payments by Razorpay"}</p>
        </div>
      </div>
    </footer>
  );
}
