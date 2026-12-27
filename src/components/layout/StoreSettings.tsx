// Server components that read the live store settings (Admin -> Settings). Each brings its own <Suspense>,
// so they can be used anywhere in a static page.
import { Megaphone } from "lucide-react";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { SettingsBridge } from "@/lib/settings-store";
import { whatsappLink } from "@/lib/settings";
import { getSettings } from "@/server/settings/settings.service";

/** Sends the settings to Client Components (cart, checkout, mobile menu). Render once per layout. */
export function SettingsLoader() {
  return (
    <Suspense fallback={null}>
      <Loader />
    </Suspense>
  );
}

async function Loader() {
  return <SettingsBridge value={await getSettings()} />;
}

/** Link to the shop's WhatsApp chat. Shows nothing until a WhatsApp number is saved in Admin -> Settings. */
export function WhatsAppLink(props: { message: string; className?: string; label?: string; children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <WhatsAppInner {...props} />
    </Suspense>
  );
}

async function WhatsAppInner({ message, className, label, children }: { message: string; className?: string; label?: string; children: ReactNode }) {
  const href = whatsappLink((await getSettings()).whatsapp, message);
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={className}>
      {children}
    </a>
  );
}

/** Orange bar at the very top (desktop). Phones show the same text in the rotating messages. */
export function AnnouncementBar() {
  return (
    <Suspense fallback={null}>
      <Announcement />
    </Suspense>
  );
}

async function Announcement() {
  const { announcement, announcementHref } = await getSettings();
  if (!announcement) return null;
  const content = (
    <span className="inline-flex items-center gap-2">
      <Megaphone className="size-4 shrink-0" aria-hidden="true" />
      {announcement}
    </span>
  );
  return (
    <div className="hidden bg-brand-orange px-4 py-2 text-center text-[13px] font-bold text-brand-ink lg:block">
      {announcementHref ? (
        <Link href={announcementHref} className="hover:underline">
          {content}
        </Link>
      ) : (
        content
      )}
    </div>
  );
}
