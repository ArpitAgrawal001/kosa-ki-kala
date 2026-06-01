export type ProductImageView = {
  url: string;
  altText?: string | null;
};

export type ProductCardView = {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number | null;
  image?: ProductImageView;
};
