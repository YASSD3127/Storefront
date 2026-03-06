// src/app/api/products/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCache, setCache, CACHE_KEYS } from "@/lib/redis";
import { getInventoryStatus } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") ?? "1");
    const pageSize = parseInt(searchParams.get("pageSize") ?? "24");
    const categorySlug = searchParams.get("category");
    const search = searchParams.get("search");
    const sortBy = searchParams.get("sort") ?? "newest";
    const inStockOnly = searchParams.get("inStockOnly") === "true";
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");

    const orderBy =
      sortBy === "price_asc" ? { price: "asc" as const }
      : sortBy === "price_desc" ? { price: "desc" as const }
      : sortBy === "rating" ? { ratingAverage: "desc" as const }
      : { createdAt: "desc" as const };

    const where = {
      status: "PUBLISHED" as const,
      ...(search ? { name: { contains: search, mode: "insensitive" as const } } : {}),
      ...(categorySlug ? { categories: { some: { category: { slug: categorySlug } } } } : {}),
      ...(inStockOnly ? { inventoryQuantity: { gt: 0 } } : {}),
      ...(minPrice || maxPrice ? {
        price: {
          ...(minPrice ? { gte: parseFloat(minPrice) } : {}),
          ...(maxPrice ? { lte: parseFloat(maxPrice) } : {}),
        }
      } : {}),
    };

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: { images: { take: 1, orderBy: { sortOrder: "asc" } } },
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.product.count({ where }),
    ]);

    const data = products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      thumbnail: p.images[0]?.url ?? null,
      price: Number(p.price),
      compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
      ratingAverage: p.ratingAverage,
      ratingCount: p.ratingCount,
      inventoryStatus: getInventoryStatus(p.inventoryQuantity, p.lowStockThreshold, p.inventoryPolicy),
      isFeatured: p.isFeatured,
    }));

    return NextResponse.json({
      data,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const product = await prisma.product.create({
      data: {
        name: body.name,
        slug: body.slug,
        sku: body.sku,
        description: body.description,
        shortDescription: body.shortDescription,
        price: body.price,
        compareAtPrice: body.compareAtPrice ?? null,
        brandId: body.brandId ?? null,
        status: body.status ?? "DRAFT",
        trackInventory: body.trackInventory ?? true,
        inventoryQuantity: body.inventoryQuantity ?? 0,
        lowStockThreshold: body.lowStockThreshold ?? 5,
        inventoryPolicy: body.inventoryPolicy ?? "DENY",
        metaTitle: body.metaTitle,
        metaDescription: body.metaDescription,
        categories: body.categoryIds?.length
          ? { create: body.categoryIds.map((id: string) => ({ categoryId: id })) }
          : undefined,
      },
    });

    return NextResponse.json({ data: product }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
