import { Container } from "@/components/ui/Container";
import { CategoryNav } from "./CategoryNav";
import { HeaderActions } from "./HeaderActions";
import { Logo } from "./Logo";
import { SearchBar } from "./SearchBar";

/** Desktop site header (lg and up): logo, search, actions + category bar. Phones and tablets use <MobileHeader />. */
export function Header() {
  return (
    <header className="sticky top-0 z-40 hidden shadow-[0_8px_30px_-12px_rgb(11_26_61/0.35)] lg:block">
      <div className="relative bg-brand-ink">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_120%_at_85%_0%,rgb(37_99_235/0.35),transparent_60%),radial-gradient(40%_120%_at_0%_100%,rgb(254_121_20/0.12),transparent_60%)]"
        />
        <Container className="relative flex h-[76px] items-center gap-6">
          <Logo href="/" theme="light" layout="horizontal" preload className="h-[52px] w-auto" />
          <SearchBar className="mx-auto max-w-2xl" />
          <HeaderActions />
        </Container>
      </div>
      <CategoryNav />
    </header>
  );
}
