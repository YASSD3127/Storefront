// prisma/seed.ts
import { PrismaClient, Role, ProductStatus, InventoryPolicy } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Admin user
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@storefront.com" },
    update: {},
    create: {
      email: "admin@storefront.com",
      name: "Store Admin",
      passwordHash: adminPassword,
      role: Role.ADMIN,
      emailVerified: new Date(),
    },
  });
  console.log("✅ Admin user created:", admin.email);

  // Demo customer
  const customerPassword = await bcrypt.hash("customer123", 12);
  const customer = await prisma.user.upsert({
    where: { email: "customer@example.com" },
    update: {},
    create: {
      email: "customer@example.com",
      name: "Jane Doe",
      passwordHash: customerPassword,
      role: Role.CUSTOMER,
      emailVerified: new Date(),
    },
  });
  console.log("✅ Customer user created:", customer.email);

  // Categories
  const electronics = await prisma.category.upsert({
    where: { slug: "electronics" },
    update: {},
    create: {
      name: "Electronics",
      slug: "electronics",
      description: "Latest gadgets and tech",
      isFeatured: true,
    },
  });

  const clothing = await prisma.category.upsert({
    where: { slug: "clothing" },
    update: {},
    create: {
      name: "Clothing",
      slug: "clothing",
      description: "Apparel for all occasions",
      isFeatured: true,
    },
  });

  const homeGoods = await prisma.category.upsert({
    where: { slug: "home-goods" },
    update: {},
    create: {
      name: "Home & Garden",
      slug: "home-goods",
      description: "Everything for your home",
      isFeatured: true,
    },
  });

  console.log("✅ Categories created");

  // Brand
  const brand = await prisma.brand.upsert({
    where: { slug: "acme" },
    update: {},
    create: { name: "Acme", slug: "acme" },
  });

  // Products
  const product1 = await prisma.product.upsert({
    where: { slug: "wireless-headphones-pro" },
    update: {},
    create: {
      name: "Wireless Headphones Pro",
      slug: "wireless-headphones-pro",
      sku: "WHP-001",
      shortDescription: "Premium noise-cancelling wireless headphones",
      description:
        "Experience studio-quality sound with our flagship wireless headphones. 40-hour battery life, active noise cancellation, and premium comfort.",
      brandId: brand.id,
      status: ProductStatus.PUBLISHED,
      price: 199.99,
      compareAtPrice: 249.99,
      inventoryQuantity: 50,
      lowStockThreshold: 5,
      inventoryPolicy: InventoryPolicy.DENY,
      isFeatured: true,
      ratingAverage: 4.7,
      ratingCount: 124,
      images: {
        create: [
          { url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600", alt: "Wireless Headphones Pro", sortOrder: 0 },
        ],
      },
      categories: { create: [{ categoryId: electronics.id }] },
    },
  });

  const product2 = await prisma.product.upsert({
    where: { slug: "classic-white-tee" },
    update: {},
    create: {
      name: "Classic White Tee",
      slug: "classic-white-tee",
      shortDescription: "Premium 100% cotton t-shirt",
      description: "The perfect everyday tee. Made from 100% organic cotton with a relaxed fit.",
      brandId: brand.id,
      status: ProductStatus.PUBLISHED,
      price: 39.99,
      inventoryQuantity: 0,
      trackInventory: true,
      isFeatured: true,
      ratingAverage: 4.5,
      ratingCount: 89,
      images: {
        create: [
          { url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600", alt: "Classic White Tee", sortOrder: 0 },
        ],
      },
      categories: { create: [{ categoryId: clothing.id }] },
      variants: {
        create: [
          { sku: "CWT-S", optionsJson: { Size: "S" }, inventoryQuantity: 0 },
          { sku: "CWT-M", optionsJson: { Size: "M" }, inventoryQuantity: 15 },
          { sku: "CWT-L", optionsJson: { Size: "L" }, inventoryQuantity: 8 },
          { sku: "CWT-XL", optionsJson: { Size: "XL" }, inventoryQuantity: 3 },
        ],
      },
    },
  });

  console.log("✅ Products created");

  // Hero banner
  await prisma.heroBanner.upsert({
    where: { id: "hero-1" },
    update: {},
    create: {
      id: "hero-1",
      title: "New Season, New Arrivals",
      subtitle: "Discover our curated collection of premium products",
      primaryCtaLabel: "Shop Now",
      primaryCtaLink: "/category/electronics",
      imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600",
      isActive: true,
      priority: 1,
    },
  });

  // Shipping methods
  await prisma.shippingMethod.createMany({
    skipDuplicates: true,
    data: [
      { name: "Standard Shipping", description: "5-7 business days", price: 5.99, estimatedDays: 7, isActive: true, sortOrder: 1 },
      { name: "Express Shipping", description: "2-3 business days", price: 14.99, estimatedDays: 3, isActive: true, sortOrder: 2 },
      { name: "Overnight", description: "Next business day", price: 29.99, estimatedDays: 1, isActive: true, sortOrder: 3 },
    ],
  });

  // Store settings
  await prisma.storeSettings.createMany({
    skipDuplicates: true,
    data: [
      { key: "store_name", value: "My Storefront" },
      { key: "store_address", value: "123 Main St, New York, NY 10001" },
      { key: "store_phone", value: "+1 (555) 000-0000" },
      { key: "store_email", value: "hello@storefront.com" },
      { key: "store_hours", value: "Mon–Sat: 9am–7pm, Sun: 11am–5pm" },
      { key: "currency", value: "USD" },
    ],
  });

  // Promo code
  await prisma.promotion.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: {
      name: "Welcome 10% Off",
      code: "WELCOME10",
      type: "PERCENTAGE",
      value: 10,
      startDate: new Date(),
      appliesToAll: true,
      status: "ACTIVE",
    },
  });

  console.log("✅ Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
