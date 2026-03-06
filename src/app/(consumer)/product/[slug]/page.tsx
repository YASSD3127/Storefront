// src/app/(consumer)/product/[slug]/page.tsx
import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatCurrency, getInventoryStatus } from "@/lib/utils";
import { AddToCartButton } from "@/components/consumer/product/AddToCartButton";
import { Star, ShieldCheck, Truck, RefreshCw } from "lucide-react";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  return {
    title: product?.metaTitle ?? product?.name,
    description: product?.metaDescription ?? product?.shortDescription ?? undefined,
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug, status: "PUBLISHED" },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      variants: true,
      brand: true,
      categories: { include: { category: true } },
      reviews: {
        where: { status: "APPROVED" },
        include: { user: { select: { name: true, image: true } } },
        take: 10,
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!product) notFound();

  const inventoryStatus = getInventoryStatus(
    product.inventoryQuantity,
    product.lowStockThreshold,
    product.inventoryPolicy
  );

  const statusLabel = {
    IN_STOCK: { label: "In Stock", className: "text-green-600" },
    LOW_STOCK: { label: `Only ${product.inventoryQuantity} left`, className: "text-orange-500" },
    OUT_OF_STOCK: { label: "Out of Stock", className: "text-red-500" },
    BACKORDER: { label: "Available for Backorder", className: "text-blue-600" },
  }[inventoryStatus];

  return (
    <div className="container-page py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Gallery */}
        <div className="space-y-3">
          {product.images[0] && (
            <div className="aspect-square rounded-2xl overflow-hidden bg-gray-50">
              <Image
                src={product.images[0].url}
                alt={product.images[0].alt ?? product.name}
                width={800}
                height={800}
                className="w-full h-full object-cover"
                priority
              />
            </div>
          )}
          {product.images.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {product.images.slice(0, 5).map((img) => (
                <div key={img.id} className="aspect-square rounded-lg overflow-hidden bg-gray-50 border-2 border-transparent hover:border-primary-500 cursor-pointer">
                  <Image src={img.url} alt={img.alt ?? ""} width={120} height={120} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          {product.brand && (
            <p className="text-sm text-primary-600 font-medium mb-1">{product.brand.name}</p>
          )}
          <h1 className="text-h2 text-gray-900">{product.name}</h1>

          {/* Rating */}
          {product.ratingCount > 0 && (
            <div className="flex items-center gap-2 mt-2">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={i < Math.round(product.ratingAverage) ? "fill-yellow-400 stroke-yellow-400" : "fill-gray-200 stroke-gray-200"}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-500">({product.ratingCount} reviews)</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-3 mt-4">
            <span className="text-3xl font-bold text-gray-900">
              {formatCurrency(Number(product.price))}
            </span>
            {product.compareAtPrice && (
              <span className="text-lg text-gray-400 line-through">
                {formatCurrency(Number(product.compareAtPrice))}
              </span>
            )}
            {product.compareAtPrice && (
              <span className="px-2 py-0.5 text-xs font-semibold bg-accent-500 text-white rounded-full">
                Save {Math.round((1 - Number(product.price) / Number(product.compareAtPrice)) * 100)}%
              </span>
            )}
          </div>

          {/* Stock indicator */}
          <p className={`text-sm font-medium mt-3 ${statusLabel.className}`}>
            {statusLabel.label}
          </p>

          {/* Short description */}
          {product.shortDescription && (
            <p className="mt-4 text-gray-600 text-sm leading-relaxed">{product.shortDescription}</p>
          )}

          {/* Add to cart */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <AddToCartButton
              productId={product.id}
              className="flex-1 py-3 text-base"
              label="Add to Cart"
            />
            <AddToCartButton
              productId={product.id}
              className="flex-1 py-3 text-base bg-gray-900 hover:bg-gray-800"
              label="Buy Now"
            />
          </div>

          {/* Trust badges */}
          <div className="mt-6 grid grid-cols-3 gap-3 border-t pt-6">
            {[
              { icon: Truck, label: "Free shipping over $50" },
              { icon: RefreshCw, label: "30-day returns" },
              { icon: ShieldCheck, label: "Secure checkout" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center text-center gap-1">
                <Icon size={20} className="text-gray-400" />
                <span className="text-xs text-gray-500">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Description */}
      {product.description && (
        <div className="mt-12 max-w-3xl">
          <h2 className="text-h3 text-gray-900 mb-4">Description</h2>
          <div className="prose text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">
            {product.description}
          </div>
        </div>
      )}

      {/* Reviews */}
      {product.reviews.length > 0 && (
        <div className="mt-12">
          <h2 className="text-h3 text-gray-900 mb-6">Customer Reviews</h2>
          <div className="space-y-6">
            {product.reviews.map((review) => (
              <div key={review.id} className="border-b pb-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={14} className={i < review.rating ? "fill-yellow-400 stroke-yellow-400" : "fill-gray-200 stroke-gray-200"} />
                    ))}
                  </div>
                  <span className="text-sm font-medium text-gray-900">{review.user.name ?? "Customer"}</span>
                </div>
                {review.title && <p className="font-medium text-sm text-gray-900">{review.title}</p>}
                {review.body && <p className="text-sm text-gray-600 mt-1">{review.body}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
