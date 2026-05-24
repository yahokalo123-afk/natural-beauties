export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  categoryId: string;
  saleTag?: string;
  description?: string;
  thumbnails?: string[];
  stockStatus?: 'in_stock' | 'stock_out';
  specifications?: string[];
}

export interface Category {
  id: string;
  name: string;
  imageUrl: string;
}

export interface Combo {
  id: string;
  title: string;
  productIds: string[];
  originalPrice: number;
  discountPrice: number;
  images: string[];
  createdAt?: number;
}

export interface Review {
  id: string;
  productName: string;
  customerName: string;
  comment: string;
  imageUrl: string;
  isVisible: boolean;
}

export interface Banner {
  id: string;
  url: string;
  heading: string;
  subheading?: string;
  link?: string;
  categoryId?: string;
  cta?: string;
  createdAt?: number;
}

export interface CartItem extends Product {
  qty: number;
}

export const DEFAULT_PLACEHOLDER_IMAGE = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='100%' height='100%' fill='%23F3F4F6'/><path d='M150 140c16.57 0 30 13.43 30 30s-13.43 30-30 30-30-13.43-30-30 13.43-30 30-30zm200 130H50v-30l70-70 50 50 80-80 100 100z' fill='%23E5E7EB'/></svg>";

