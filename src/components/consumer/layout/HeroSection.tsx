// src/components/consumer/layout/HeroSection.tsx
import Link from "next/link";
import Image from "next/image";

interface HeroBanner {
  id: string;
  title: string;
  subtitle: string | null;
  primaryCtaLabel: string;
  primaryCtaLink: string;
  imageUrl: string;
  backgroundColor: string | null;
}

export function HeroSection({ banners }: { banners: HeroBanner[] }) {
  const hero = banners[0];
  if (!hero) return null;

  return (
    <section className="relative overflow-hidden bg-gray-900" style={{ minHeight: "520px" }}>
      {/* Background image */}
      <Image
        src={hero.imageUrl}
        alt={hero.title}
        fill
        className="object-cover opacity-40"
        priority
      />

      {/* Content */}
      <div className="relative container-page flex items-center" style={{ minHeight: "520px" }}>
        <div className="max-w-xl py-20">
          <h1 className="text-white font-heading font-bold text-5xl leading-tight">
            {hero.title}
          </h1>
          {hero.subtitle && (
            <p className="text-gray-300 text-lg mt-4 leading-relaxed">{hero.subtitle}</p>
          )}
          <div className="mt-8 flex gap-4">
            <Link
              href={hero.primaryCtaLink}
              className="px-8 py-3.5 bg-white text-gray-900 rounded-xl font-semibold text-sm hover:bg-gray-100 transition-colors"
            >
              {hero.primaryCtaLabel}
            </Link>
            <Link
              href="/category/all"
              className="px-8 py-3.5 border border-white/30 text-white rounded-xl font-semibold text-sm hover:bg-white/10 transition-colors"
            >
              Browse All
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
