"use client";

import { useActionState } from "react";
import { deleteProductAction, saveProductAction } from "@/app/actions/admin";
import { Checkbox, FormMessage, Input, Select, SubmitButton, Textarea } from "@/components/ui/Form";
import { initialActionState } from "@/lib/action-state";
import { Card } from "./ui";

export interface ProductFormValues {
  id?: string;
  name: string;
  slug: string;
  brand: string;
  condition: string;
  description: string;
  price: string;
  salePrice: string;
  processor: string;
  ram: string;
  storage: string;
  gpu: string;
  screen: string;
  isPublished: boolean;
  isFeatured: boolean;
  categoryId: string;
}

const BRANDS = ["Dell", "HP", "Lenovo", "Apple", "Asus", "Acer", "MSI", "Microsoft", "Samsung", "Toshiba"];

export function ProductForm({ product, categories }: { product?: ProductFormValues; categories: { id: string; name: string }[] }) {
  const [state, action] = useActionState(saveProductAction, initialActionState);
  const fe = state.fieldErrors ?? {};
  // After a failed save, keep what the user typed.
  const v = (key: keyof ProductFormValues) => (state.values?.[key] ?? String(product?.[key] ?? "")) as string;
  const checked = (key: "isPublished" | "isFeatured") => (state.values ? state.values[key] === "on" : (product?.[key] ?? key === "isPublished"));
  const formKey = state.values ? JSON.stringify(state.values) : product?.id ?? "new";

  return (
    <form action={action} key={formKey} className="grid gap-6 xl:grid-cols-[1fr_340px]">
      {product?.id && <input type="hidden" name="id" value={product.id} />}
      <div className="space-y-6">
        <FormMessage state={state} />
        <Card title="Basics">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Product name" name="name" required defaultValue={v("name")} error={fe.name} wrapperClassName="sm:col-span-2" placeholder="Dell Latitude 5420 Core i5 11th Gen" />
            <div>
              <Input label="Brand" name="brand" required list="brand-options" defaultValue={v("brand")} error={fe.brand} />
              <datalist id="brand-options">
                {BRANDS.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>
            <Select label="Condition" name="condition" defaultValue={v("condition") || "NEW"} error={fe.condition}>
              <option value="NEW">New</option>
              <option value="USED_A">Used - Grade A</option>
              <option value="USED_B">Used - Grade B</option>
              <option value="REFURBISHED">Refurbished</option>
            </Select>
            <Select label="Category" name="categoryId" defaultValue={v("categoryId")} error={fe.categoryId}>
              <option value="">No category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
            <Input label="URL slug" name="slug" defaultValue={v("slug")} error={fe.slug} hint="Leave empty to generate from the name." />
            <Textarea
              label="Description"
              name="description"
              defaultValue={v("description")}
              error={fe.description}
              wrapperClassName="sm:col-span-2"
              className="min-h-40"
              placeholder="Condition notes, what's in the box, battery health…"
            />
          </div>
        </Card>

        <Card title="Specifications">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Processor" name="processor" defaultValue={v("processor")} error={fe.processor} placeholder="Intel Core i5-1145G7" />
            <Input label="RAM" name="ram" defaultValue={v("ram")} error={fe.ram} placeholder="16GB DDR4" />
            <Input label="Storage" name="storage" defaultValue={v("storage")} error={fe.storage} placeholder="512GB NVMe SSD" />
            <Input label="Graphics" name="gpu" defaultValue={v("gpu")} error={fe.gpu} placeholder="Intel Iris Xe" />
            <Input label="Display" name="screen" defaultValue={v("screen")} error={fe.screen} placeholder='14" FHD IPS' wrapperClassName="sm:col-span-2" />
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card title="Pricing">
          <div className="space-y-4">
            <Input label="Price (PKR)" name="price" type="number" min={0} step={1} required defaultValue={v("price")} error={fe.price} />
            <Input label="Sale price (PKR)" name="salePrice" type="number" min={0} step={1} defaultValue={v("salePrice")} error={fe.salePrice} hint="Optional. Must be lower than the price." />
          </div>
        </Card>
        <Card title="Visibility">
          <div className="space-y-4">
            <Checkbox name="isPublished" defaultChecked={checked("isPublished")} label="Published" hint="Visible in the online store." />
            <Checkbox name="isFeatured" defaultChecked={checked("isFeatured")} label="Featured" hint="Shown in the homepage Featured section." />
          </div>
        </Card>
        <SubmitButton pendingText="Saving…" className="w-full" size="lg">
          {product?.id ? "Save changes" : "Create product"}
        </SubmitButton>
      </div>
    </form>
  );
}

export function DeleteProductForm({ id, blocked }: { id: string; blocked: boolean }) {
  const [state, action] = useActionState(deleteProductAction, initialActionState);
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm("Delete this product permanently?")) e.preventDefault();
      }}
      className="space-y-3"
    >
      <input type="hidden" name="id" value={id} />
      <FormMessage state={state} />
      <p className="text-sm text-slate-500">
        {blocked
          ? "This product has inventory units or orders, so it can't be deleted. Unpublish it to hide it from the store."
          : "Permanently remove this product and its images."}
      </p>
      {!blocked && (
        <SubmitButton variant="danger" size="sm" pendingText="Deleting…">
          Delete product
        </SubmitButton>
      )}
    </form>
  );
}
