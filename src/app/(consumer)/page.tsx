// src/app/(consumer)/page.tsx
import { HeroSection } from "@/components/consumer/layout/HeroSection";
import { FeaturedCategories } from "@/components/consumer/product/FeaturedCategories";
import { FeaturedProducts } from "@/components/consumer/product/FeaturedProducts";
import { StoreHighlight } from "@/components/consumer/layout/StoreHighlight";
import { prisma } from "@/lib/prisma";
import { getInventoryStatus } from "@/lib/utils";

async function getHomeData() {
  const [banners, categories, products] = await Promise.all([
    prisma.heroBanner.findMany({
      where: { isActive: true },
      orderBy: { priority: "desc" },
      take: 3,
    }),
    prisma.category.findMany({
      where: { isFeatured: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.product.findMany({
      where: { isFeatured: true, status: "PUBLISHED" },
      include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
      take: 8,
    }),
  ]);
  return { banners, categories, products };
}

export default async function HomePage() {
  const { banners, categories, products } = await getHomeData();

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
    <div>
      <HeroSection banners={banners} />
      <div className="container-page py-16 space-y-20">
        <FeaturedCategories categories={categories} />
        <FeaturedProducts products={productCards} />
        <StoreHighlight />
      </div>
    </div>
  );
}
