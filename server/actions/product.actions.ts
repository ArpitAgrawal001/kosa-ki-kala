"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { slugify } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { productSchema } from "@/schemas/product.schema";

const productImagesSchema = z
  .array(
    z.object({
      url: z.url().refine((url) => url.startsWith("https://res.cloudinary.com/")),
      publicId: z.string().min(1),
      altText: z.string().max(300),
      sortOrder: z.number().int().min(0),
    }),
  )
  .max(8);

function optionalString(value?: string) {
  return value?.trim() || null;
}

function toPaise(value?: number) {
  if (!value || value <= 0) return null;
  return Math.round(value * 100);
}

function parseImages(formData: FormData) {
  try {
    const raw = formData.get("imagesJson");
    if (!raw || typeof raw !== "string") return [];
    return productImagesSchema.parse(JSON.parse(raw));
  } catch {
    throw new Error("Product images are invalid. Please upload them again.");
  }
}

function parseProductForm(formData: FormData) {
  const parsed = productSchema.parse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    shortDescription: formData.get("shortDescription"),
    price: formData.get("price"),
    compareAtPrice: formData.get("compareAtPrice") || undefined,
    stockQuantity: formData.get("stockQuantity"),
    sku: formData.get("sku"),
    color: formData.get("color"),
    fabric: formData.get("fabric"),
    occasion: formData.get("occasion"),
    blouseIncluded: formData.get("blouseIncluded") === "on",
    isFeatured: formData.get("isFeatured") === "on",
    isPublished: formData.get("isPublished") === "on",
    careInstructions: formData.get("careInstructions"),
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
    categoryId: formData.get("categoryId") || undefined,
  });

  const slug = slugify(parsed.slug || parsed.name);

  return {
    name: parsed.name.trim(),
    slug,
    description: parsed.description.trim(),
    shortDescription: optionalString(parsed.shortDescription),
    price: Math.round(parsed.price * 100),
    compareAtPrice: toPaise(parsed.compareAtPrice),
    stockQuantity: parsed.stockQuantity,
    sku: optionalString(parsed.sku),
    color: optionalString(parsed.color),
    fabric: optionalString(parsed.fabric),
    occasion: optionalString(parsed.occasion),
    blouseIncluded: parsed.blouseIncluded,
    careInstructions: optionalString(parsed.careInstructions),
    isFeatured: parsed.isFeatured,
    isPublished: parsed.isPublished,
    seoTitle: optionalString(parsed.seoTitle),
    seoDescription: optionalString(parsed.seoDescription),
    categoryId: optionalString(parsed.categoryId) || undefined,
  };
}

export async function createProductAction(formData: FormData) {
  await requireAdmin();

  const data = parseProductForm(formData);
  const images = parseImages(formData);

  const createdProduct = await prisma.product.create({
    data: {
      ...data,
      images: images.length > 0
        ? {
            create: images.map((img) => ({
              url: img.url,
              publicId: img.publicId,
              altText: img.altText || null,
              sortOrder: img.sortOrder,
            })),
          }
        : undefined,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/products");
  redirect(`/admin/products/${createdProduct.id}/edit`);
}

export async function updateProductAction(id: string, formData: FormData) {
  await requireAdmin();

  const data = parseProductForm(formData);
  const images = parseImages(formData);

  await prisma.$transaction(async (transaction) => {
    await transaction.product.update({
      where: { id },
      data,
    });

    await transaction.productImage.deleteMany({
      where: { productId: id },
    });

    if (images.length > 0) {
      await transaction.productImage.createMany({
        data: images.map((img) => ({
          productId: id,
          url: img.url,
          publicId: img.publicId,
          altText: img.altText || null,
          sortOrder: img.sortOrder,
        })),
      });
    }
  });

  revalidatePath("/admin");
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${id}/edit`);
}

export async function deleteProductAction(id: string) {
  await requireAdmin();

  await prisma.product.delete({
    where: { id },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function toggleProductPublishedAction(
  id: string,
  isPublished: boolean,
) {
  await requireAdmin();

  await prisma.product.update({
    where: { id },
    data: { isPublished },
  });

  revalidatePath("/admin/products");
}
