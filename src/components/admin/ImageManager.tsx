"use client";

import { ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { deleteImageAction, setPrimaryImageAction } from "@/app/actions/admin";
import { cn } from "@/lib/utils";

interface Img {
  id: string;
  src: string;
  isPrimary: boolean;
}

export function ImageManager({ productId, images }: { productId: string; images: Img[] }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [, startTransition] = useTransition();

  async function upload(files: FileList | File[]) {
    const list = [...files].filter((f) => f.type.startsWith("image/"));
    if (list.length === 0) return;
    setError(null);
    setUploading(true);
    try {
      const body = new FormData();
      body.set("productId", productId);
      for (const f of list) body.append("files", f);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? `Upload failed (${res.status})`);
      }
      startTransition(() => router.refresh());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="space-y-4">
      {images.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((img) => (
            <li key={img.id} className={cn("group relative aspect-square overflow-hidden rounded-xl bg-slate-50 ring-1", img.isPrimary ? "ring-2 ring-brand-blue" : "ring-slate-200")}>
              <Image src={img.src} alt="" fill sizes="160px" className="object-contain p-2" />
              {img.isPrimary && <span className="absolute top-2 left-2 rounded-full bg-brand-blue px-2 py-0.5 text-[11px] font-semibold text-white">Main</span>}
              <div className="absolute inset-x-2 bottom-2 flex justify-end gap-1.5">
                {!img.isPrimary && (
                  <form action={setPrimaryImageAction}>
                    <input type="hidden" name="imageId" value={img.id} />
                    <button type="submit" className="flex size-8 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow ring-1 ring-slate-200 hover:text-brand-blue" aria-label="Make main image" title="Make main image">
                      <Star className="size-4" aria-hidden="true" />
                    </button>
                  </form>
                )}
                <form
                  action={deleteImageAction}
                  onSubmit={(e) => {
                    if (!confirm("Delete this image?")) e.preventDefault();
                  }}
                >
                  <input type="hidden" name="imageId" value={img.id} />
                  <button type="submit" className="flex size-8 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow ring-1 ring-slate-200 hover:text-red-600" aria-label="Delete image" title="Delete image">
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          void upload(e.dataTransfer.files);
        }}
        disabled={uploading}
        className={cn(
          "flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center text-sm transition-colors",
          dragOver ? "border-brand-blue bg-blue-50" : "border-slate-300 hover:border-brand-blue hover:bg-slate-50",
        )}
      >
        {uploading ? <Loader2 className="size-6 animate-spin text-brand-blue" aria-hidden="true" /> : <ImagePlus className="size-6 text-slate-400" aria-hidden="true" />}
        <span className="font-semibold text-brand-ink">{uploading ? "Uploading…" : "Add photos"}</span>
        <span className="text-xs text-slate-500">Drop images here or click. JPG, PNG, WebP or AVIF up to 4 MB each.</span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/webp,image/jpeg,image/png,image/avif,image/gif"
        multiple
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => e.target.files && void upload(e.target.files)}
      />
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
