import { Archive, BellRing, HandCoins, Inbox, Mail, MailOpen, Phone, Trash2, Wrench } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { deleteMessageAction, messageStatusAction } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { AdminHeader, FilterTabs } from "@/components/admin/ui";
import { Badge } from "@/components/ui/Badge";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, formatDateTime } from "@/lib/utils";
import { PERMISSIONS, requireStaffPage } from "@/server/auth/staff";
import { listMessages, listMessagesQuery } from "@/server/messages/messages.service";

export const metadata: Metadata = { title: "Messages" };

export default function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  return (
    <>
      <AdminHeader title="Messages" description="Contact, repair, trade-in and back-in-stock requests from the website." />
      <Suspense fallback={<Skeleton className="h-[480px] rounded-2xl" />}>
        <Messages searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Messages({ searchParams }: { searchParams: PageProps<"/admin/messages">["searchParams"] }) {
  const sp = await searchParams;
  await requireStaffPage(PERMISSIONS.catalog);
  await connection();
  const parsed = listMessagesQuery.safeParse({ ...sp, limit: 20 });
  const q = parsed.success ? parsed.data : listMessagesQuery.parse({ limit: 20 });
  const { data, total } = await listMessages(q);
  const totalPages = Math.max(1, Math.ceil(total / q.limit));

  const href = (patch: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams();
    const merged = { status: q.status, type: q.type, page: undefined as number | undefined, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v !== undefined && String(v) !== "") params.set(k, String(v));
    const s = params.toString();
    return s ? `/admin/messages?${s}` : "/admin/messages";
  };

  return (
    <>
      <div className="flex flex-wrap gap-x-4">
        <FilterTabs
          items={[
            { label: "Inbox", href: href({ status: undefined }), active: !q.status },
            { label: "New", href: href({ status: "NEW" }), active: q.status === "NEW" },
            { label: "Read", href: href({ status: "READ" }), active: q.status === "READ" },
            { label: "Archived", href: href({ status: "ARCHIVED" }), active: q.status === "ARCHIVED" },
          ]}
        />
        <FilterTabs
          items={[
            { label: "All types", href: href({ type: undefined }), active: !q.type },
            { label: "Contact", href: href({ type: "CONTACT" }), active: q.type === "CONTACT" },
            { label: "Repair", href: href({ type: "REPAIR" }), active: q.type === "REPAIR" },
            { label: "Trade-in", href: href({ type: "TRADE_IN" }), active: q.type === "TRADE_IN" },
            { label: "Stock alerts", href: href({ type: "STOCK_ALERT" }), active: q.type === "STOCK_ALERT" },
          ]}
        />
      </div>

      {data.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white px-6 py-16 text-center">
          <Inbox className="size-10 text-slate-300" aria-hidden="true" />
          <p className="mt-3 font-semibold text-brand-ink">No messages here</p>
          <p className="mt-1 text-sm text-slate-500">Requests sent from the website appear here.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {data.map((m) => (
            <li
              key={m.id}
              className={cn(
                "rounded-2xl border bg-white p-5 shadow-[0_1px_2px_rgb(15_23_42/0.04)]",
                m.status === "NEW" ? "border-brand-blue/40 ring-1 ring-brand-blue/20" : "border-slate-200/80",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-brand-ink">{m.name}</p>
                    {m.type === "REPAIR" ? (
                      <Badge tone="orange">
                        <Wrench className="mr-1 size-3" aria-hidden="true" /> Repair
                      </Badge>
                    ) : m.type === "TRADE_IN" ? (
                      <Badge tone="green">
                        <HandCoins className="mr-1 size-3" aria-hidden="true" /> Trade-in
                      </Badge>
                    ) : m.type === "STOCK_ALERT" ? (
                      <Badge tone="blue">
                        <BellRing className="mr-1 size-3" aria-hidden="true" /> Stock alert
                      </Badge>
                    ) : (
                      <Badge>Contact</Badge>
                    )}
                    {m.status === "NEW" && <Badge tone="blue">New</Badge>}
                    {m.status === "ARCHIVED" && <Badge>Archived</Badge>}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-4 text-sm text-slate-600">
                    <a href={`tel:${m.phone}`} className="inline-flex items-center gap-1.5 py-1.5 hover:text-brand-blue">
                      <Phone className="size-3.5" aria-hidden="true" /> {m.phone}
                    </a>
                    {m.email && (
                      <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1.5 py-1.5 break-all hover:text-brand-blue">
                        <Mail className="size-3.5 shrink-0" aria-hidden="true" /> {m.email}
                      </a>
                    )}
                    <a
                      href={`https://wa.me/92${m.phone.replace(/^0/, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-1.5 font-semibold text-green-700 hover:underline"
                    >
                      WhatsApp
                    </a>
                  </div>
                </div>
                <p className="text-xs text-slate-500">{formatDateTime(m.createdAt)}</p>
              </div>
              {(m.subject || m.device) && (
                <p className="mt-3 text-sm font-semibold text-slate-800">
                  {m.device ? `Device: ${m.device}` : m.subject}
                  {m.device && m.subject ? ` · ${m.subject}` : ""}
                </p>
              )}
              <p className="mt-2 text-sm whitespace-pre-line text-slate-700">{m.message}</p>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                {m.type === "REPAIR" && (
                  <Link
                    href={`/admin/repairs/new?message=${m.id}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-ink px-4 text-sm font-semibold text-white hover:bg-brand-blue"
                  >
                    <Wrench className="size-4" aria-hidden="true" /> Create repair job
                  </Link>
                )}
                {m.status !== "READ" && (
                  <StatusButton id={m.id} status="READ" icon={<MailOpen className="size-4" aria-hidden="true" />}>
                    Mark read
                  </StatusButton>
                )}
                {m.status !== "NEW" && (
                  <StatusButton id={m.id} status="NEW" icon={<Mail className="size-4" aria-hidden="true" />}>
                    Mark unread
                  </StatusButton>
                )}
                {m.status !== "ARCHIVED" && (
                  <StatusButton id={m.id} status="ARCHIVED" icon={<Archive className="size-4" aria-hidden="true" />}>
                    Archive
                  </StatusButton>
                )}
                <form action={deleteMessageAction} className="ml-auto">
                  <input type="hidden" name="id" value={m.id} />
                  <ConfirmButton message="Delete this message permanently?" className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-red-600 hover:bg-red-50">
                    <Trash2 className="size-4" aria-hidden="true" /> Delete
                  </ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6">
        <Pagination page={q.page} totalPages={totalPages} href={(page) => href({ page })} />
      </div>
    </>
  );
}

function StatusButton({ id, status, icon, children }: { id: string; status: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <form action={messageStatusAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-brand-ink">
        {icon}
        {children}
      </button>
    </form>
  );
}
