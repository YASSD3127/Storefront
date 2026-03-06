// src/types/index.ts

// ─── Re-export Prisma enums/types used across the app ─────────────────────────
export type {
  User,
  Product,
  ProductVariant,
  ProductImage,
  Category,
  Order,
  OrderItem,
  Address,
  Promotion,
  InventoryAdjustment,
  Brand,
  Review,
  CartItem,
  ShippingMethod,
  HeroBanner,
} from "@prisma/client";

// ─── Extended / Composed types ─────────────────────────────────────────────────

export type ProductWithRelations = {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  description: string | null;
  shortDescription: string | null;
  price: number;
  compareAtPrice: number | null;
  currency: string;
  inventoryQuantity: number;
  inventoryPolicy: string;
  lowStockThreshold: number;
  ratingAverage: number;
  ratingCount: number;
  isFeatured: boolean;
  status: string;
  images: { id: string; url: string; alt: string | null; sortOrder: number }[];
  variants: ProductVariantData[];
  categories: { category: { id: string; name: string; slug: string } }[];
  brand: { id: string; name: string; slug: string } | null;
};

export type ProductVariantData = {
  id: string;
  sku: string;
  optionsJson: Record<string, string>;
  priceOverride: number | null;
  compareAtPrice: number | null;
  inventoryQuantity: number;
  image: string | null;
};

export type ProductCard = {
  id: string;
  name: string;
  slug: string;
  thumbnail: string | null;
  price: number;
  compareAtPrice: number | null;
  ratingAverage: number;
  ratingCount: number;
  inventoryStatus: InventoryStatus;
  badge?: "NEW" | "SALE" | null;
  isFeatured: boolean;
};

export type InventoryStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" | "BACKORDER";

export type CartItemData = {
  id: string;
  productId: string;
  variantId: string | null;
  name: string;
  thumbnail: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  maxQuantity: number;
  stockStatus: InventoryStatus;
  sku: string;
  optionsJson?: Record<string, string>;
};

export type CartSummary = {
  items: CartItemData[];
  subtotal: number;
  discountAmount: number;
  tax: number;
  shippingCost: number;
  total: number;
  itemCount: number;
};

export type CheckoutData = {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  shippingAddress: AddressData;
  billingAddress: AddressData;
  shippingMethodId: string;
  promoCode?: string;
};

export type AddressData = {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export type OrderWithRelations = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  subtotal: number;
  discountAmount: number;
  tax: number;
  shippingCost: number;
  total: number;
  currency: string;
  createdAt: Date;
  items: {
    id: string;
    name: string;
    sku: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    imageUrl: string | null;
    optionsJson: Record<string, string> | null;
  }[];
  addresses: {
    type: string;
    firstName: string;
    lastName: string;
    line1: string;
    line2: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  }[];
};

// ─── API response types ────────────────────────────────────────────────────────

export type ApiResponse<T> = {
  data: T;
  message?: string;
};

export type PaginatedResponse<T> = {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

export type ApiError = {
  error: string;
  message: string;
  statusCode: number;
};

// ─── Filter / Sort types ───────────────────────────────────────────────────────

export type ProductFilters = {
  categorySlug?: string;
  brandId?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  search?: string;
  sortBy?: "price_asc" | "price_desc" | "newest" | "bestselling" | "rating";
  page?: number;
  pageSize?: number;
};

export type AdminProductFilters = {
  search?: string;
  categoryId?: string;
  status?: string;
  lowStock?: boolean;
  page?: number;
  pageSize?: number;
};

export type OrderFilters = {
  search?: string;
  status?: string;
  paymentStatus?: string;
  channel?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
};
