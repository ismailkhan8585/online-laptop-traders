"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { ActionState } from "@/lib/action-state";
import { actionError, formValues } from "@/server/action-helpers";
import { getCustomer } from "@/server/auth/customer";
import { createSession, destroySession, rememberOrder, rememberedOrders } from "@/server/auth/session";
import {
  changeCustomerPassword,
  changePasswordSchema,
  loginCustomer,
  loginSchema,
  profileSchema,
  registerCustomer,
  registerSchema,
  updateProfile,
} from "@/server/customers/customers.service";
import { HttpError } from "@/server/http-error";
import { cartSubtotal, priceCoupon } from "@/server/coupons/coupons.service";
import { contactSchema, createMessage, createStockAlert, stockAlertSchema } from "@/server/messages/messages.service";
import { checkoutSchema } from "@/server/orders/orders.schema";
import { cancelOwnOrder, createOnlineOrder, getOrderByNumber } from "@/server/orders/orders.service";
import { clearLogin, limitByIp, limitLogin } from "@/server/rate-limit";
import { reviewSchema, submitReview } from "@/server/reviews/reviews.service";

/** Only allow redirects to paths on this site. */
function safeNext(value: FormDataEntryValue | null, fallback: string): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

export async function placeOrderAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  let orderNumber: string;
  try {
    await limitByIp("order", 10, 60);
    let items: unknown;
    try {
      items = JSON.parse(values.items || "[]");
    } catch {
      throw HttpError.badRequest("Your cart could not be read. Please refresh the page.");
    }
    const input = checkoutSchema.parse({ ...values, items });
    const customer = await getCustomer();
    const order = await createOnlineOrder(input, customer?.id);
    orderNumber = order.orderNumber;
    await rememberOrder(orderNumber);
  } catch (err) {
    return actionError(err, values);
  }
  redirect(`/order/${orderNumber}?placed=1`);
}

export async function sendMessageAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    const input = contactSchema.parse(values);
    await limitByIp("message", 6, 60);
    await createMessage(input);
    return {
      ok: true,
      message:
        input.type === "REPAIR"
          ? "Thanks! Your repair request has been received. Our technician will call you shortly."
          : input.type === "TRADE_IN"
            ? "Thanks! We've received your laptop's details and will contact you with an offer."
          : "Thanks for your message! We'll get back to you within a few hours.",
    };
  } catch (err) {
    return actionError(err, values);
  }
}

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    if (values.password !== values.confirm) {
      return { ok: false, fieldErrors: { confirm: ["Passwords don't match"] }, values };
    }
    await limitByIp("register", 10, 60);
    const customer = await registerCustomer(registerSchema.parse(values));
    await createSession("customer", customer.id);
  } catch (err) {
    return actionError(err, values);
  }
  redirect(safeNext(formData.get("next"), "/account"));
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    const input = loginSchema.parse(values);
    await limitLogin("customer", input.login);
    const customer = await loginCustomer(input);
    clearLogin("customer", input.login);
    await createSession("customer", customer.id);
  } catch (err) {
    return actionError(err, values);
  }
  redirect(safeNext(formData.get("next"), "/account"));
}

export async function logoutAction(): Promise<void> {
  await destroySession("customer");
  redirect("/account");
}

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    const customer = await getCustomer();
    if (!customer) throw HttpError.unauthorized("Please log in again.");
    await updateProfile(customer.id, profileSchema.parse(values));
    return { ok: true, message: "Your details have been saved." };
  } catch (err) {
    return actionError(err, values);
  }
}

export async function changePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    const customer = await getCustomer();
    if (!customer) throw HttpError.unauthorized("Please log in again.");
    await changeCustomerPassword(customer.id, changePasswordSchema.parse(values));
    return { ok: true, message: "Your password has been changed." };
  } catch (err) {
    return actionError(err, values);
  }
}

export interface CouponResult {
  ok: boolean;
  code?: string;
  discount?: number;
  message: string;
}

/** Checks a coupon for the current cart (the discount is calculated again when the order is placed). */
export async function checkCouponAction(code: string, items: { productId: string; quantity: number }[]): Promise<CouponResult> {
  try {
    await limitByIp("coupon", 20, 15);
    const lines = checkoutSchema.shape.items.parse(items);
    if (typeof code !== "string" || !code.trim() || code.length > 30) throw HttpError.badRequest("Enter a coupon code.");
    const { coupon, discount } = await priceCoupon(prisma, code, await cartSubtotal(lines));
    return { ok: true, code: coupon.code, discount: discount.toNumber(), message: coupon.description || "Coupon applied." };
  } catch (err) {
    return { ok: false, message: actionError(err).message ?? "This coupon can't be used." };
  }
}

export async function submitReviewAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    const customer = await getCustomer();
    if (!customer) throw HttpError.unauthorized("Please log in to write a review.");
    await limitByIp("review", 10, 60);
    await submitReview(customer.id, reviewSchema.parse(values));
    return { ok: true, message: "Thank you! Your review will appear after a quick check by our team." };
  } catch (err) {
    return actionError(err, values);
  }
}

/** Customers can cancel an order they placed (in this browser or from their account) until it is confirmed. */
export async function cancelOrderAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const orderNumber = String(formData.get("orderNumber") ?? "");
    const [remembered, customer, order] = await Promise.all([rememberedOrders(), getCustomer(), getOrderByNumber(orderNumber)]);
    if (!remembered.includes(orderNumber) && !(customer && order.customerId === customer.id)) throw HttpError.notFound("Order not found");
    await cancelOwnOrder(orderNumber);
    refresh();
    return { ok: true, message: "Your order has been cancelled." };
  } catch (err) {
    return actionError(err);
  }
}

export async function stockAlertAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    const input = stockAlertSchema.parse(values);
    await limitByIp("message", 6, 60);
    await createStockAlert(input);
    return { ok: true, message: "Done! We'll contact you as soon as it's back in stock." };
  } catch (err) {
    return actionError(err, values);
  }
}
