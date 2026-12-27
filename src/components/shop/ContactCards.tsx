import { Clock, Mail, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { directionsHref, fullAddress, phoneHref, whatsappLink } from "@/lib/settings";
import { getSettings } from "@/server/settings/settings.service";

/** Shop contact details as cards. Details not filled in under Admin -> Settings are hidden. */
export function ContactCards() {
  return (
    <Suspense fallback={<Skeleton className="h-40 rounded-2xl" />}>
      <Cards />
    </Suspense>
  );
}

async function Cards() {
  const shop = await getSettings();
  const address = fullAddress(shop);
  const items: { icon: LucideIcon; title: string; value: string; href?: string; external?: boolean }[] = [
    ...(shop.whatsapp ? [{ icon: MessageCircle, title: "WhatsApp", value: "Chat with us now", href: whatsappLink(shop.whatsapp, "Hi!"), external: true }] : []),
    ...(shop.phone ? [{ icon: Phone, title: "Call us", value: shop.phone, href: phoneHref(shop) }] : []),
    ...(shop.email ? [{ icon: Mail, title: "Email", value: shop.email, href: `mailto:${shop.email}` }] : []),
    ...(address ? [{ icon: MapPin, title: "Visit our store", value: address, href: directionsHref(shop), external: true }] : []),
    ...(shop.openingHours ? [{ icon: Clock, title: "Opening hours", value: shop.openingHours }] : []),
  ];
  if (items.length === 0) {
    items.push({ icon: MessageCircle, title: "Message us", value: "Use the form and we'll reply within a few hours." });
  }

  return (
    <ul className="space-y-3">
      {items.map(({ icon: Icon, title, value, href, external }) => {
        const content = (
          <>
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-panel text-brand-blue">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-bold text-brand-ink">{title}</span>
              <span className="block text-sm break-words text-slate-600">{value}</span>
            </span>
          </>
        );
        return (
          <li key={title}>
            {href ? (
              <a
                href={href}
                {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                className="flex items-center gap-4 rounded-2xl border border-border bg-white p-4 shadow-card transition-colors hover:border-brand-blue/30"
              >
                {content}
              </a>
            ) : (
              <div className="flex items-center gap-4 rounded-2xl border border-border bg-white p-4 shadow-card">{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
