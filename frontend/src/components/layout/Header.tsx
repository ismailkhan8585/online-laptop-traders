import { Container } from "@/components/ui/Container";
import { CategoryNav } from "./CategoryNav";
import { HeaderActions } from "./HeaderActions";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { SearchBar } from "./SearchBar";

/** Sticky site header: logo, search, actions + category bar (desktop) / hamburger menu (mobile). */
export function Header() {
  return (
    <header className="sticky top-0 z-40 shadow-md">
      <div className="bg-brand-blue">
        <Container className="flex flex-wrap items-center gap-x-3 gap-y-3 py-3 sm:gap-x-6 md:h-20 md:flex-nowrap md:py-0">
          <div className="flex items-center gap-2">
            <MobileMenu />
            <Logo />
          </div>
          <SearchBar className="order-last basis-full md:order-none md:mx-auto md:max-w-2xl md:basis-auto" />
          <div className="ml-auto md:ml-0">
            <HeaderActions />
          </div>
        </Container>
      </div>
      <CategoryNav />
    </header>
  );
}
