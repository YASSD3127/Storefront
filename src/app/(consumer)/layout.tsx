// src/app/(consumer)/layout.tsx
import { Header } from "@/components/consumer/layout/Header";
import { Footer } from "@/components/consumer/layout/Footer";

export default function ConsumerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
