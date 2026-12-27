import { ChevronRight, Heart, LogOut, MapPin, Package, ShieldCheck, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { logoutAction } from "@/app/actions/store";
import { AuthForms, PasswordForm, ProfileForm } from "@/components/shop/AccountForms";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDate, formatPKR, orderStatusLabels, orderStatusTone } from "@/lib/utils";
import { getCustomer } from "@/server/auth/customer";
import { listOrders } from "@/server/orders/orders.service";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

export default function AccountPage({ searchParams }: PageProps<"/account">) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader title="My account" crumbs={[{ label: "Account" }]} />
          <Container className="py-10">
            <Skeleton className="mx-auto h-96 max-w-md rounded-3xl" />
          </Container>
        </>
      }
    >
      <Account searchParams={searchParams} />
    </Suspense>
  );
}

async function Account({ searchParams }: { searchParams: PageProps<"/account">["searchParams"] }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : undefined;
  await connection();
  const customer = await getCustomer();

  if (!customer) {
    return (
      <>
        <PageHeader
          title="Welcome back"
          subtitle="Log in to see your orders and check out faster, or create a free account in seconds."
          crumbs={[{ label: "Account" }]}
        />
        <Container className="py-10 md:py-14">
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_420px]">
            <div className="order-2 space-y-4 lg:order-1">
              {[
                { icon: Package, title: "Track every order", text: "See the status of all your website and in-store purchases." },
                { icon: Truck, title: "Faster checkout", text: "Your delivery details are filled in automatically." },
                { icon: ShieldCheck, title: "Warranty at hand", text: "Your order history is your proof of purchase for warranty claims." },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex gap-4 rounded-2xl border border-border bg-white p-5 shadow-card">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-panel text-brand-blue">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-bold text-brand-ink">{title}</p>
                    <p className="text-sm text-slate-600">{text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="order-1 lg:order-2">
              <AuthForms next={next} />
            </div>
          </div>
        </Container>
      </>
    );
  }

  const orders = await listOrders({ page: 1, limit: 50, customerId: customer.id });

  return (
    <>
      <PageHeader title={`Hi, ${customer.name.split(" ")[0]}`} subtitle={`Logged in with ${customer.phone}`} crumbs={[{ label: "Account" }]}>
        <form action={logoutAction} className="mt-5">
          <button type="submit" className={buttonClass({ variant: "outline", size: "sm" })}>
            <LogOut className="size-4" aria-hidden="true" />
            Log out
          </button>
        </form>
      </PageHeader>
      <Container className="grid items-start gap-8 py-10 lg:grid-cols-[1fr_400px]">
        <section aria-labelledby="my-orders" className="rounded-3xl border border-border bg-white shadow-card">
          <div className="flex items-center justify-between border-b border-border p-5 md:px-6">
            <h2 id="my-orders" className="text-lg font-bold text-brand-ink">
              My orders
            </h2>
            <span className="text-sm text-slate-500">{orders.total} total</span>
          </div>
          {orders.data.length === 0 ? (
            <div className="p-10 text-center">
              <Package className="mx-auto size-10 text-slate-300" aria-hidden="true" />
              <p className="mt-3 font-semibold text-brand-ink">No orders yet</p>
              <Link href="/products" className={buttonClass({ variant: "dark", className: "mt-5" })}>
                Start shopping
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {orders.data.map((o) => (
                <li key={o.id}>
                  <Link href={`/order/${o.orderNumber}`} className="flex items-center gap-4 p-5 transition-colors hover:bg-brand-surface md:px-6">
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-sm font-bold text-brand-ink">{o.orderNumber}</p>
                      <p className="mt-0.5 text-sm text-slate-500">
                        {formatDate(o.createdAt)} · {o._count.items} item{o._count.items === 1 ? "" : "s"} · {o.channel === "POS" ? "In store" : "Online"}
                      </p>
                    </div>
                    <Badge tone={orderStatusTone[o.status]}>{orderStatusLabels[o.status]}</Badge>
                    <p className="hidden w-28 text-right font-bold text-brand-ink sm:block">{formatPKR(o.total.toString())}</p>
                    <ChevronRight className="size-4 text-slate-400" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          <section className="rounded-3xl border border-border bg-white p-6 shadow-card">
            <h2 className="flex items-center gap-2 text-lg font-bold text-brand-ink">
              <MapPin className="size-5 text-brand-blue" aria-hidden="true" />
              My details
            </h2>
            <div className="mt-4">
              <ProfileForm defaults={customer} />
            </div>
          </section>
          <section className="rounded-3xl border border-border bg-white p-6 shadow-card">
            <h2 className="text-lg font-bold text-brand-ink">Password</h2>
            <div className="mt-4">
              <PasswordForm />
            </div>
          </section>
          <Link href="/wishlist" className="flex items-center gap-3 rounded-3xl border border-border bg-white p-5 font-semibold text-brand-ink shadow-card hover:border-slate-300">
            <Heart className="size-5 text-red-500" aria-hidden="true" />
            My wishlist
            <ChevronRight className="ml-auto size-4 text-slate-400" aria-hidden="true" />
          </Link>
        </div>
      </Container>
    </>
  );
}
