// src/app/(consumer)/category/[slug]/page.tsx
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/consumer/product/ProductCard";
import { getInventoryStatus } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug } });
  return {
    title: category?.name ?? "Category",
    description: category?.description ?? undefined,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = parseInt(sp.page ?? "1");
  const sort = sp.sort ?? "newest";
  const pageSize = 24;

  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) notFound();

  // Build sort
  const orderBy =
    sort === "price_asc" ? { price: "asc" as const }
    : sort === "price_desc" ? { price: "desc" as const }
    : sort === "rating" ? { ratingAverage: "desc" as const }
    : { createdAt: "desc" as const };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where: {
        status: "PUBLISHED",
        categories: { some: { categoryId: category.id } },
        ...(sp.inStock === "true" ? { inventoryQuantity: { gt: 0 } } : {}),
        ...(sp.minPrice ? { price: { gte: parseFloat(sp.minPrice) } } : {}),
        ...(sp.maxPrice ? { price: { lte: parseFloat(sp.maxPrice) } } : {}),
      },
      include: { images: { take: 1, orderBy: { sortOrder: "asc" } } },
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({
      where: {
        status: "PUBLISHED",
        categories: { some: { categoryId: category.id } },
      },
    }),
  ]);

  const totalPages = Math.ceil(total / pageSize);

  const productCards = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    thumbnail: p.images[0]?.url ?? null,
    price: Number(p.price),
    compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
    ratingAverage: p.ratingAverage,
    ratingCount: p.ratingCount,
    inventoryStatus: getInventoryStatus(p.inventoryQuantity, p.lowStockThreshold, p.inventoryPolicy),
    badge: p.compareAtPrice ? ("SALE" as const) : null,
    isFeatured: p.isFeatured,
  }));

  return (
    <div className="container-page py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-h1 text-gray-900">{category.name}</h1>
        {category.description && (
          <p className="mt-2 text-gray-500">{category.description}</p>
        )}
        <p className="mt-1 text-sm text-gray-400">{total} products</p>
      </div>

      {/* Sort */}
      <div className="flex justify-end mb-4">
        <select
          defaultValue={sort}
          className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {/* Grid */}
      {productCards.length === 0 ? (
        <div className="text-center py-24 text-gray-400">
          <p className="text-lg">No products found</p>
        </div>
      ) : (
        <div className="product-grid">
          {productCards.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => (
            <a
              key={i}
              href={`?page=${i + 1}&sort=${sort}`}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${
                page === i + 1
                  ? "bg-primary-600 text-white border-primary-600"
                  : "border-gray-200 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {i + 1}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
