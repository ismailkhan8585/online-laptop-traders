"use server";

import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { MessageStatus } from "@/generated/prisma/enums";
import type { ActionState } from "@/lib/action-state";
import { actionError, formValues } from "@/server/action-helpers";
import { createSession, destroySession } from "@/server/auth/session";
import { PERMISSIONS, assertStaff } from "@/server/auth/staff";
import { couponSchema, deleteCoupon, saveCoupon } from "@/server/coupons/coupons.service";
import { deleteExpense, expenseSchema, saveExpense } from "@/server/expenses/expenses.service";
import { resetCustomerPassword } from "@/server/customers/customers.service";
import { clearLogin, limitLogin } from "@/server/rate-limit";
import { deleteReview, setReviewStatus } from "@/server/reviews/reviews.service";
import { saveSettings, settingsSchema } from "@/server/settings/settings.service";
import { createCategorySchema } from "@/server/categories/categories.schema";
import { createCategory, deleteCategory, updateCategory } from "@/server/categories/categories.service";
import { HttpError } from "@/server/http-error";
import { bulkCreateUnitsSchema, updateUnitSchema } from "@/server/inventory/inventory.schema";
import { createUnits, deleteUnit, updateUnit } from "@/server/inventory/inventory.service";
import { deleteMessage, setMessageStatus } from "@/server/messages/messages.service";
import { updateOrderSchema, type UpdateOrderInput } from "@/server/orders/orders.schema";
import { updateOrder } from "@/server/orders/orders.service";
import { addPayment, markRefunded, paymentSchema, removePayment } from "@/server/orders/payments.service";
import { createProductSchema, updateProductSchema } from "@/server/products/products.schema";
import {
  createProduct,
  deleteProduct,
  deleteProductImage,
  setPrimaryImage,
  updateProduct,
} from "@/server/products/products.service";
import {
  changeOwnPassword,
  createFirstAdmin,
  createStaff,
  createStaffSchema,
  loginStaff,
  staffLoginSchema,
  updateStaff,
  updateStaffSchema,
} from "@/server/users/users.service";

/** Store pages show catalog data: refresh them after catalog changes. */
function revalidateStore() {
  revalidatePath("/", "layout");
}

// ------------------------------------------------------------------------------------------------
// Auth
// ------------------------------------------------------------------------------------------------

export async function staffLoginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  let next = "/admin";
  try {
    const input = staffLoginSchema.parse(values);
    await limitLogin("staff", input.email);
    const user = await loginStaff(input);
    clearLogin("staff", input.email);
    await createSession("staff", user.id);
    if (user.role === "CASHIER" && values.next?.startsWith("/pos")) next = "/pos";
    else if (values.next?.startsWith("/admin") || values.next?.startsWith("/pos")) next = values.next;
  } catch (err) {
    return actionError(err, values);
  }
  redirect(next);
}

export async function setupAdminAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    if (values.password !== values.confirm) return { ok: false, fieldErrors: { confirm: ["Passwords don't match"] }, values };
    const user = await createFirstAdmin(createStaffSchema.omit({ role: true }).parse(values));
    await createSession("staff", user.id);
  } catch (err) {
    return actionError(err, values);
  }
  redirect("/admin");
}

export async function staffLogoutAction(): Promise<void> {
  await destroySession("staff");
  redirect("/admin/login");
}

export async function changeOwnPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const user = await assertStaff();
    const current = String(formData.get("current") ?? "");
    const next = String(formData.get("next") ?? "");
    if (next !== String(formData.get("confirm") ?? "")) return { ok: false, fieldErrors: { confirm: ["Passwords don't match"] } };
    await changeOwnPassword(user.id, current, next);
    return { ok: true, message: "Your password has been changed." };
  } catch (err) {
    return actionError(err);
  }
}

// ------------------------------------------------------------------------------------------------
// Products
// ------------------------------------------------------------------------------------------------

function productInput(values: Record<string, string>) {
  return {
    name: values.name,
    slug: values.slug || undefined,
    brand: values.brand,
    condition: values.condition,
    description: values.description || null,
    price: values.price,
    salePrice: values.salePrice ? values.salePrice : null,
    processor: values.processor,
    ram: values.ram,
    storage: values.storage,
    gpu: values.gpu,
    screen: values.screen,
    isPublished: values.isPublished === "on",
    isFeatured: values.isFeatured === "on",
    categoryId: values.categoryId || null,
  };
}

export async function saveProductAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  let id = values.id;
  try {
    await assertStaff(PERMISSIONS.catalog);
    const raw = productInput(values);
    if (raw.salePrice && Number(raw.salePrice) >= Number(raw.price)) {
      return { ok: false, fieldErrors: { salePrice: ["Sale price must be lower than the regular price"] }, values };
    }
    if (id) {
      await updateProduct(id, updateProductSchema.parse({ ...raw, slug: values.slug || undefined }));
    } else {
      id = (await createProduct(createProductSchema.parse(raw))).id;
    }
    revalidateStore();
  } catch (err) {
    return actionError(err, values);
  }
  if (!values.id) redirect(`/admin/products/${id}?created=1`);
  return { ok: true, message: "Product saved." };
}

export async function deleteProductAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await assertStaff(PERMISSIONS.catalog);
    await deleteProduct(String(formData.get("id")));
    revalidateStore();
  } catch (err) {
    return actionError(err);
  }
  redirect("/admin/products?deleted=1");
}

export async function toggleProductFlagAction(formData: FormData): Promise<void> {
  await assertStaff(PERMISSIONS.catalog);
  const id = String(formData.get("id"));
  const flag = String(formData.get("flag"));
  const value = formData.get("value") === "true";
  if (flag !== "isPublished" && flag !== "isFeatured") throw HttpError.badRequest("Unknown flag");
  await updateProduct(id, { [flag]: value });
  revalidateStore();
  refresh();
}

export async function setPrimaryImageAction(formData: FormData): Promise<void> {
  await assertStaff(PERMISSIONS.catalog);
  await setPrimaryImage(String(formData.get("imageId")));
  revalidateStore();
  refresh();
}

export async function deleteImageAction(formData: FormData): Promise<void> {
  await assertStaff(PERMISSIONS.catalog);
  await deleteProductImage(String(formData.get("imageId")));
  revalidateStore();
  refresh();
}

// ------------------------------------------------------------------------------------------------
// Categories
// ------------------------------------------------------------------------------------------------

export async function saveCategoryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    await assertStaff(PERMISSIONS.catalog);
    const input = createCategorySchema.parse({ name: values.name, slug: values.slug || undefined });
    if (values.id) await updateCategory(values.id, input);
    else await createCategory(input);
    revalidateStore();
    refresh();
    return { ok: true, message: values.id ? "Category updated." : "Category added." };
  } catch (err) {
    return actionError(err, values);
  }
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  await assertStaff(PERMISSIONS.catalog);
  await deleteCategory(String(formData.get("id")));
  revalidateStore();
  refresh();
}

// ------------------------------------------------------------------------------------------------
// Inventory
// ------------------------------------------------------------------------------------------------

export async function addUnitsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    await assertStaff(PERMISSIONS.catalog);
    const count = await createUnits(bulkCreateUnitsSchema.parse(values));
    revalidateStore();
    refresh();
    return { ok: true, message: `${count} unit${count === 1 ? "" : "s"} added to stock.` };
  } catch (err) {
    return actionError(err, values);
  }
}

export async function updateUnitAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    await assertStaff(PERMISSIONS.catalog);
    await updateUnit(values.id, updateUnitSchema.parse({ ...values, id: undefined }));
    revalidateStore();
    refresh();
    return { ok: true, message: "Unit updated." };
  } catch (err) {
    return actionError(err, values);
  }
}

export async function deleteUnitAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await assertStaff(PERMISSIONS.catalog);
    await deleteUnit(String(formData.get("id")));
    revalidateStore();
    refresh();
    return { ok: true, message: "Unit deleted." };
  } catch (err) {
    return actionError(err);
  }
}

// ------------------------------------------------------------------------------------------------
// Orders
// ------------------------------------------------------------------------------------------------

export async function updateOrderAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    const user = await assertStaff(PERMISSIONS.sales);
    const input: Partial<UpdateOrderInput> = updateOrderSchema.parse({
      courier: "courier" in values ? values.courier : undefined,
      trackingNumber: "trackingNumber" in values ? values.trackingNumber : undefined,
      status: values.status || undefined,
      notes: "notes" in values ? values.notes : undefined,
    });
    // optionalString turns "missing" into null: only pass the fields this form really has.
    if (!("notes" in values)) delete input.notes;
    if (!("courier" in values)) delete input.courier;
    if (!("trackingNumber" in values)) delete input.trackingNumber;
    await updateOrder(values.id, input, user.name);
    revalidateStore();
    refresh();
    return { ok: true, message: "Order updated." };
  } catch (err) {
    return actionError(err, values);
  }
}

export async function addPaymentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    const user = await assertStaff(PERMISSIONS.sales);
    await addPayment(values.id, paymentSchema.parse(values), user.name);
    refresh();
    return { ok: true, message: "Payment added." };
  } catch (err) {
    return actionError(err, values);
  }
}

/** Only admins and managers: a cashier must not be able to hide money that was received. */
export async function removePaymentAction(formData: FormData): Promise<void> {
  const user = await assertStaff(PERMISSIONS.catalog);
  await removePayment(String(formData.get("id")), user.name);
  refresh();
}

export async function markRefundedAction(formData: FormData): Promise<void> {
  const user = await assertStaff(PERMISSIONS.catalog);
  await markRefunded(String(formData.get("id")), user.name);
  refresh();
}

// ------------------------------------------------------------------------------------------------
// Messages
// ------------------------------------------------------------------------------------------------

export async function messageStatusAction(formData: FormData): Promise<void> {
  await assertStaff(PERMISSIONS.catalog);
  const status = String(formData.get("status")) as MessageStatus;
  if (!["NEW", "READ", "ARCHIVED"].includes(status)) throw HttpError.badRequest("Unknown status");
  await setMessageStatus(String(formData.get("id")), status);
  refresh();
}

export async function deleteMessageAction(formData: FormData): Promise<void> {
  await assertStaff(PERMISSIONS.catalog);
  await deleteMessage(String(formData.get("id")));
  refresh();
}

// ------------------------------------------------------------------------------------------------
// Staff
// ------------------------------------------------------------------------------------------------

export async function createStaffAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    await assertStaff(PERMISSIONS.staff);
    await createStaff(createStaffSchema.parse(values));
    refresh();
    return { ok: true, message: "Staff account created." };
  } catch (err) {
    return actionError(err, values);
  }
}

export async function updateStaffAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    const actor = await assertStaff(PERMISSIONS.staff);
    await updateStaff(
      values.id,
      actor.id,
      updateStaffSchema.parse({
        name: values.name || undefined,
        role: values.role || undefined,
        isActive: values.isActive ? values.isActive === "true" : undefined,
        password: values.password || undefined,
      }),
    );
    refresh();
    return { ok: true, message: "Saved." };
  } catch (err) {
    return actionError(err, values);
  }
}

// ------------------------------------------------------------------------------------------------
// Store settings
// ------------------------------------------------------------------------------------------------

export async function saveSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    await assertStaff(PERMISSIONS.staff);
    await saveSettings(settingsSchema.parse({ ...values, codEnabled: values.codEnabled === "on" }));
    revalidateStore();
    refresh();
    return { ok: true, message: "Store settings saved." };
  } catch (err) {
    return actionError(err, values);
  }
}

// ------------------------------------------------------------------------------------------------
// Expenses
// ------------------------------------------------------------------------------------------------

export async function saveExpenseAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    const user = await assertStaff(PERMISSIONS.catalog);
    await saveExpense(values.id || undefined, expenseSchema.parse(values), user.name);
    refresh();
    return { ok: true, message: values.id ? "Expense updated." : "Expense added." };
  } catch (err) {
    return actionError(err, values);
  }
}

export async function deleteExpenseAction(formData: FormData): Promise<void> {
  await assertStaff(PERMISSIONS.catalog);
  await deleteExpense(String(formData.get("id")));
  refresh();
}

// ------------------------------------------------------------------------------------------------
// Coupons
// ------------------------------------------------------------------------------------------------

export async function saveCouponAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  try {
    await assertStaff(PERMISSIONS.catalog);
    await saveCoupon(values.id || undefined, couponSchema.parse({ ...values, isActive: values.isActive === "on" }));
    refresh();
    return { ok: true, message: values.id ? "Coupon updated." : "Coupon created." };
  } catch (err) {
    return actionError(err, values);
  }
}

export async function deleteCouponAction(formData: FormData): Promise<void> {
  await assertStaff(PERMISSIONS.catalog);
  await deleteCoupon(String(formData.get("id")));
  refresh();
}

// ------------------------------------------------------------------------------------------------
// Reviews
// ------------------------------------------------------------------------------------------------

export async function reviewStatusAction(formData: FormData): Promise<void> {
  await assertStaff(PERMISSIONS.catalog);
  const status = String(formData.get("status"));
  if (status !== "APPROVED" && status !== "REJECTED" && status !== "PENDING") throw HttpError.badRequest("Unknown status");
  await setReviewStatus(String(formData.get("id")), status);
  revalidateStore();
  refresh();
}

export async function deleteReviewAction(formData: FormData): Promise<void> {
  await assertStaff(PERMISSIONS.catalog);
  await deleteReview(String(formData.get("id")));
  revalidateStore();
  refresh();
}

// ------------------------------------------------------------------------------------------------
// Customers
// ------------------------------------------------------------------------------------------------

export async function resetCustomerPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await assertStaff(PERMISSIONS.catalog);
    await resetCustomerPassword(String(formData.get("id")), String(formData.get("password") ?? ""));
    return { ok: true, message: "New password saved. Tell the customer to change it after logging in." };
  } catch (err) {
    const state = actionError(err);
    return state.fieldErrors ? { ok: false, message: "Use at least 8 characters for the password." } : state;
  }
}
