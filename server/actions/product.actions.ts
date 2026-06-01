"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { slugify } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { productSchema } from "@/schemas/product.schema";

function optionalString(value?: string) {
  return value?.trim() || null;
}

function toPaise(value?: number) {
  if (!value || value <= 0) {
    return null;
  }

  return Math.round(value * 100);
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
    imageUrl: formData.get("imageUrl"),
    imageAltText: formData.get("imageAltText"),
  });

  const slug = slugify(parsed.slug || parsed.name);

  return {
    data: {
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
    },
    image: {
      url: parsed.imageUrl?.trim() || "",
      altText: optionalString(parsed.imageAltText),
    },
  };
}

export async function createProductAction(formData: FormData) {
  await requireAdmin();

  const product = parseProductForm(formData);

  const createdProduct = await prisma.product.create({
    data: {
      ...product.data,
      images: product.image.url
        ? {
            create: {
              url: product.image.url,
              publicId: product.image.url,
              altText: product.image.altText,
            },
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

  const product = parseProductForm(formData);

  await prisma.product.update({
    where: {
      id,
    },
    data: product.data,
  });

  if (product.image.url) {
    const existingImage = await prisma.productImage.findFirst({
      where: {
        productId: id,
      },
      orderBy: {
        sortOrder: "asc",
      },
    });

    if (existingImage) {
      await prisma.productImage.update({
        where: {
          id: existingImage.id,
        },
        data: {
          url: product.image.url,
          publicId: product.image.url,
          altText: product.image.altText,
        },
      });
    } else {
      await prisma.productImage.create({
        data: {
          productId: id,
          url: product.image.url,
          publicId: product.image.url,
          altText: product.image.altText,
        },
      });
    }
  }

  revalidatePath("/admin");
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${id}/edit`);
}

export async function deleteProductAction(id: string) {
  await requireAdmin();

  await prisma.product.delete({
    where: {
      id,
    },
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
    where: {
      id,
    },
    data: {
      isPublished,
    },
  });

  revalidatePath("/admin/products");
}
