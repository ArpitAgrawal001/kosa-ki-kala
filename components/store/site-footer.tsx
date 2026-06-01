import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-10 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr] lg:px-12">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-primary">
            Kosa Ki Kala
          </p>
          <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
            A boutique for handcrafted Kosa silk sarees, built around heritage
            texture, elegant detail, and a calmer way to shop.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-foreground">Shop</h2>
          <div className="mt-3 grid gap-2 text-sm text-muted-foreground">
            <Link href="/sarees">All sarees</Link>
            <Link href="/cart">Cart</Link>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-foreground">Care</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Dry clean recommended. Store folded in breathable cotton away from
            direct sunlight.
          </p>
        </div>
      </div>
    </footer>
  );
}
