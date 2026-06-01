import { prisma } from "@/lib/prisma";

export function getFeaturedProducts() {
  return prisma.product.findMany({
    where: {
      isFeatured: true,
      isPublished: true,
    },
    include: {
      images: {
        orderBy: {
          sortOrder: "asc",
        },
        take: 1,
      },
    },
    orderBy: {
      updatedAt: "desc",
    },
    take: 8,
  });
}

export function getPublishedProducts() {
  return prisma.product.findMany({
    where: {
      isPublished: true,
    },
    include: {
      images: {
        orderBy: {
          sortOrder: "asc",
        },
      },
      category: true,
    },
    orderBy: [
      {
        isFeatured: "desc",
      },
      {
        updatedAt: "desc",
      },
    ],
  });
}

export function getPublishedProductBySlug(slug: string) {
  return prisma.product.findFirst({
    where: {
      slug,
      isPublished: true,
    },
    include: {
      images: {
        orderBy: {
          sortOrder: "asc",
        },
      },
      category: true,
    },
  });
}

export function getAdminProducts() {
  return prisma.product.findMany({
    include: {
      category: true,
      images: {
        orderBy: {
          sortOrder: "asc",
        },
        take: 1,
      },
    },
    orderBy: {
      updatedAt: "desc",
    },
  });
}

export function getAdminProductById(id: string) {
  return prisma.product.findUnique({
    where: {
      id,
    },
    include: {
      images: {
        orderBy: {
          sortOrder: "asc",
        },
      },
    },
  });
}

export async function getAdminProductSummary() {
  const [totalProducts, publishedProducts, lowStockProducts, featuredProducts] =
    await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { isPublished: true } }),
      prisma.product.count({ where: { stockQuantity: { lte: 3 } } }),
      prisma.product.count({ where: { isFeatured: true } }),
    ]);

  return {
    totalProducts,
    publishedProducts,
    lowStockProducts,
    featuredProducts,
  };
}
