import { Link } from "@tanstack/react-router";
import logo from "@/assets/logo.png";

export function SiteHeader({ brand }: { brand: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="" width={28} height={26} className="h-7 w-auto" />
          <span className="font-display text-lg font-black tracking-tight">{brand}</span>
        </Link>
        <nav className="flex items-center gap-4 font-narrow text-xs font-bold tracking-[0.15em] uppercase sm:gap-6">
          <a href="/#shop" className="hover:text-accent">Shop</a>
          <a href="/#drop002" className="hidden hover:text-accent sm:inline">Drop 002</a>
          <a href="/#faq" className="hover:text-accent">FAQ</a>
        </nav>
      </div>
    </header>
  );
}
