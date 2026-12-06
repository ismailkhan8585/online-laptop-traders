import { MessageCircle } from "lucide-react";
import { whatsappUrl } from "@/lib/site";

/** Floating WhatsApp chat button, bottom-right on every store page. */
export function WhatsAppButton() {
  return (
    <a
      href={whatsappUrl("Hi! I'm interested in a laptop.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed right-5 bottom-5 z-30 flex size-14 items-center justify-center rounded-full bg-brand-whatsapp text-white shadow-lg transition-transform hover:scale-105"
    >
      <MessageCircle className="size-7" aria-hidden="true" />
    </a>
  );
}
