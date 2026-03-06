// src/components/consumer/product/FeaturedProducts.tsx
import { ProductCard } from "./ProductCard";
import Link from "next/link";
import type { ProductCard as ProductCardType } from "@/types";

export function FeaturedProducts({ products }: { products: ProductCardType[] }) {
  if (!products.length) return null;

  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-h2 text-gray-900">Featured Products</h2>
        <Link href="/category/all" className="text-sm font-medium text-primary-600 hover:underline">
          View all →
        </Link>
      </div>
      <div className="product-grid">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
