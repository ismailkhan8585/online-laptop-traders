import { MessageCircle } from "lucide-react";
import { WhatsAppLink } from "./StoreSettings";

/** Floating WhatsApp chat button, bottom-right on every store page (above the mobile bottom bar on phones). */
export function WhatsAppButton() {
  return (
    <WhatsAppLink
      message="Hi! I'm interested in a laptop."
      label="Chat with us on WhatsApp"
      className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 flex size-12 items-center justify-center rounded-full bg-brand-whatsapp text-white shadow-lg transition-transform hover:scale-105 sm:size-14 lg:right-5 lg:bottom-5"
    >
      <MessageCircle className="size-6 sm:size-7" aria-hidden="true" />
    </WhatsAppLink>
  );
}
