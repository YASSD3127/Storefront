// src/components/consumer/product/FeaturedCategories.tsx
import Link from "next/link";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  bannerImage: string | null;
}

export function FeaturedCategories({ categories }: { categories: Category[] }) {
  if (!categories.length) return null;

  const colors = [
    "from-blue-500 to-indigo-600",
    "from-purple-500 to-pink-600",
    "from-orange-400 to-red-500",
    "from-teal-400 to-green-500",
  ];

  return (
    <section>
      <h2 className="text-h2 text-gray-900 mb-6">Shop by Category</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((cat, i) => (
          <Link
            key={cat.id}
            href={`/category/${cat.slug}`}
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${colors[i % colors.length]} p-6 group hover:shadow-lg transition-shadow`}
          >
            <h3 className="text-white font-heading font-semibold text-lg">{cat.name}</h3>
            {cat.description && (
              <p className="text-white/70 text-xs mt-1 line-clamp-2">{cat.description}</p>
            )}
            <span className="mt-4 inline-block text-white/80 text-xs font-medium group-hover:text-white">
              Shop now →
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
