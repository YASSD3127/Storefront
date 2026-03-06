// src/components/consumer/product/ProductCard.tsx
import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { ProductCard as ProductCardType } from "@/types";
import { AddToCartButton } from "./AddToCartButton";

interface ProductCardProps {
  product: ProductCardType;
}

export function ProductCard({ product }: ProductCardProps) {
  const {
    slug,
    name,
    thumbnail,
    price,
    compareAtPrice,
    ratingAverage,
    ratingCount,
    inventoryStatus,
    badge,
  } = product;

  const isOutOfStock = inventoryStatus === "OUT_OF_STOCK";

  return (
    <div className="group relative bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200">
      {/* Badge */}
      {badge && (
        <span className="absolute top-2 left-2 z-10 px-2 py-0.5 text-xs font-semibold rounded-full bg-accent-500 text-white">
          {badge}
        </span>
      )}

      {/* Image */}
      <Link href={`/product/${slug}`} className="block aspect-square overflow-hidden bg-gray-50">
        {thumbnail ? (
          <Image
            src={thumbnail}
            alt={name}
            width={400}
            height={400}
            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
              isOutOfStock ? "opacity-60" : ""
            }`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <span className="text-4xl">📦</span>
          </div>
        )}
      </Link>

      {/* Details */}
      <div className="p-3">
        <Link href={`/product/${slug}`}>
          <h3 className="text-sm font-medium text-gray-900 line-clamp-2 hover:text-primary-600 transition-colors">
            {name}
          </h3>
        </Link>

        {/* Rating */}
        {ratingCount > 0 && (
          <div className="flex items-center gap-1 mt-1">
            <Star size={12} className="fill-yellow-400 stroke-yellow-400" />
            <span className="text-xs text-gray-600">
              {ratingAverage.toFixed(1)} ({ratingCount})
            </span>
          </div>
        )}

        {/* Pricing */}
        <div className="flex items-baseline gap-2 mt-2">
          <span className="text-sm font-semibold text-gray-900">
            {formatCurrency(price)}
          </span>
          {compareAtPrice && (
            <span className="text-xs text-gray-400 line-through">
              {formatCurrency(compareAtPrice)}
            </span>
          )}
        </div>

        {/* Stock status */}
        {isOutOfStock ? (
          <p className="text-xs text-red-500 font-medium mt-2">Out of stock</p>
        ) : inventoryStatus === "LOW_STOCK" ? (
          <p className="text-xs text-orange-500 font-medium mt-2">Low stock</p>
        ) : null}

        {/* Add to cart */}
        {!isOutOfStock && (
          <AddToCartButton
            productId={product.id}
            className="w-full mt-3 py-1.5 text-xs"
          />
        )}
      </div>
    </div>
  );
}
