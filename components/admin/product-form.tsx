"use client";

import { useCallback, useState, useTransition } from "react";
import type { Category, Product, ProductImage } from "@prisma/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ImageUploader,
  type UploadedImage,
} from "@/components/admin/image-uploader";

type ProductWithImages = Product & {
  images: ProductImage[];
};

type ProductFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  categories: Category[];
  product?: ProductWithImages | null;
  submitLabel: string;
};

function rupees(amountInPaise?: number | null) {
  if (!amountInPaise) return "";
  return String(amountInPaise / 100);
}

export function ProductForm({
  action,
  categories,
  product,
  submitLabel,
}: ProductFormProps) {
  const initialImages: UploadedImage[] = (product?.images ?? [])
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((img) => ({
      url: img.url,
      publicId: img.publicId,
      altText: img.altText ?? "",
      sortOrder: img.sortOrder,
    }));

  const [images, setImages] = useState<UploadedImage[]>(initialImages);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [isSaving, startSave] = useTransition();
  const handleImagesChange = useCallback((updated: UploadedImage[]) => {
    setImages(updated);
  }, []);

  function handleSubmit(formData: FormData) {
    formData.append("imagesJson", JSON.stringify(images));
    setSaveMessage(null);

    startSave(async () => {
      try {
        await action(formData);
        setSaveMessage("Changes saved.");
      } catch (error) {
        if (error instanceof Error && error.message.includes("NEXT_REDIRECT")) {
          throw error;
        }

        setSaveMessage(
          error instanceof Error
            ? error.message
            : "Could not save this saree. Please try again.",
        );
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      <section className="rounded-lg border border-border bg-card p-5">
        <h2 className="font-heading text-3xl text-foreground">Basic details</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <label className="text-sm font-medium" htmlFor="name">
              Saree name
            </label>
            <Input
              defaultValue={product?.name}
              id="name"
              name="name"
              placeholder="Pure Kosa Silk Saree"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="slug">
              Website link name
            </label>
            <Input
              defaultValue={product?.slug}
              id="slug"
              name="slug"
              placeholder="pure-kosa-silk-saree"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="categoryId">
              Collection
            </label>
            <select
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20"
              defaultValue={product?.categoryId ?? ""}
              id="categoryId"
              name="categoryId"
            >
              <option value="">No collection</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 sm:col-span-2">
            <label className="text-sm font-medium" htmlFor="shortDescription">
              Short description
            </label>
            <Input
              defaultValue={product?.shortDescription ?? ""}
              id="shortDescription"
              name="shortDescription"
              placeholder="A graceful handwoven saree for festive occasions."
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <label className="text-sm font-medium" htmlFor="description">
              Full description
            </label>
            <textarea
              className="min-h-32 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20"
              defaultValue={product?.description}
              id="description"
              name="description"
              placeholder="Describe the saree, craft, texture, and occasion."
              required
            />
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card p-5">
        <h2 className="font-heading text-3xl text-foreground">
          Price and stock
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="price">
              Selling price
            </label>
            <Input
              defaultValue={rupees(product?.price)}
              id="price"
              min="1"
              name="price"
              placeholder="12500"
              required
              step="1"
              type="number"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="compareAtPrice">
              Original price
            </label>
            <Input
              defaultValue={rupees(product?.compareAtPrice)}
              id="compareAtPrice"
              min="0"
              name="compareAtPrice"
              placeholder="15000"
              step="1"
              type="number"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="stockQuantity">
              Sellable pieces available now
            </label>
            <Input
              defaultValue={product?.stockQuantity ?? 0}
              id="stockQuantity"
              min="0"
              name="stockQuantity"
              required
              type="number"
            />
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card p-5">
        <h2 className="font-heading text-3xl text-foreground">Details</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Input
            defaultValue={product?.sku ?? ""}
            name="sku"
            placeholder="SKU"
          />
          <Input
            defaultValue={product?.color ?? ""}
            name="color"
            placeholder="Color"
          />
          <Input
            defaultValue={product?.fabric ?? ""}
            name="fabric"
            placeholder="Fabric"
          />
          <Input
            defaultValue={product?.occasion ?? ""}
            name="occasion"
            placeholder="Occasion"
          />
          <div className="space-y-2 sm:col-span-2">
            <label className="text-sm font-medium" htmlFor="careInstructions">
              Care instructions
            </label>
            <Input
              defaultValue={product?.careInstructions ?? ""}
              id="careInstructions"
              name="careInstructions"
              placeholder="Dry clean only"
            />
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card p-5">
        <h2 className="font-heading text-3xl text-foreground">Images</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload images if available. Sarees without photos use a placeholder on
          the website. Drag to reorder — the first uploaded image is primary.
        </p>
        <div className="mt-5">
          <ImageUploader
            initialImages={initialImages}
            onChange={handleImagesChange}
          />
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card p-5">
        <h2 className="font-heading text-3xl text-foreground">
          Website settings
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="flex items-center gap-3 rounded-md border border-border bg-background px-3 py-3 text-sm">
            <input
              defaultChecked={product?.isPublished ?? false}
              name="isPublished"
              type="checkbox"
            />
            Show this saree on website
          </label>
          <label className="flex items-center gap-3 rounded-md border border-border bg-background px-3 py-3 text-sm">
            <input
              defaultChecked={product?.isFeatured ?? false}
              name="isFeatured"
              type="checkbox"
            />
            Feature on homepage
          </label>
          <label className="flex items-center gap-3 rounded-md border border-border bg-background px-3 py-3 text-sm">
            <input
              defaultChecked={product?.blouseIncluded ?? false}
              name="blouseIncluded"
              type="checkbox"
            />
            Blouse piece included
          </label>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card p-5">
        <h2 className="font-heading text-3xl text-foreground">
          Search preview
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Input
            defaultValue={product?.seoTitle ?? ""}
            name="seoTitle"
            placeholder="SEO title"
          />
          <Input
            defaultValue={product?.seoDescription ?? ""}
            name="seoDescription"
            placeholder="SEO description"
          />
        </div>
      </section>

      <div className="sticky bottom-16 z-10 flex justify-end rounded-lg border border-border bg-background/95 p-3 backdrop-blur lg:bottom-4">
        <div className="flex items-center gap-4">
          {saveMessage ? (
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {saveMessage}
            </p>
          ) : null}
          <Button disabled={isSaving} size="lg" type="submit">
            {isSaving ? "Saving..." : submitLabel}
        </Button>
        </div>
      </div>
    </form>
  );
}
