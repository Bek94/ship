import Link from "next/link";
import { product } from "@/config/product";

export function Header() {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5">
      <Link href="/" className="text-lg font-semibold">
        {product.name}
      </Link>
      <nav className="flex items-center gap-5 text-sm">
        <Link href="/#pricing" className="text-muted hover:text-foreground">
          Pricing
        </Link>
        <Link href="/dashboard" className="rounded-md bg-brand px-3 py-1.5 font-medium text-white">
          Dashboard
        </Link>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mx-auto flex w-full max-w-5xl flex-wrap justify-between gap-4 px-6 py-10 text-sm text-muted">
      <span>© {product.name}</span>
      <div className="flex gap-5">
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        <a href={`mailto:${product.supportEmail}`}>Contact</a>
      </div>
    </footer>
  );
}
