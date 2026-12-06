import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { topBarLinks } from "@/lib/site";

export function TopBar() {
  return (
    <div className="bg-brand-navy text-[13px] text-slate-200">
      <Container className="flex h-9 items-center justify-between gap-4">
        <p className="truncate">Every laptop tested before sale · Cash on delivery all over Pakistan</p>
        <nav aria-label="Shop information" className="hidden shrink-0 md:block">
          <ul className="flex items-center gap-5">
            {topBarLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-orange-300">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </div>
  );
}
