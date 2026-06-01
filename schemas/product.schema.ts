import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(2, "Add the saree name."),
  slug: z.string().optional(),
  description: z.string().min(10, "Add a short description."),
  shortDescription: z.string().optional(),
  price: z.coerce.number().positive("Add a selling price."),
  compareAtPrice: z.coerce.number().optional(),
  stockQuantity: z.coerce.number().int().min(0),
  sku: z.string().optional(),
  color: z.string().optional(),
  fabric: z.string().optional(),
  occasion: z.string().optional(),
  blouseIncluded: z.coerce.boolean().default(false),
  careInstructions: z.string().optional(),
  isFeatured: z.coerce.boolean().default(false),
  isPublished: z.coerce.boolean().default(false),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  categoryId: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal("")),
  imageAltText: z.string().optional(),
});

export type ProductFormInput = z.infer<typeof productSchema>;
