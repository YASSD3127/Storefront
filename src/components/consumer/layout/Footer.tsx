// src/components/consumer/layout/Footer.tsx
import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="container-page py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <h3 className="text-white font-heading font-bold text-lg mb-3">Storefront</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Premium products, curated for modern living. Shop online or visit us in-store.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-white font-medium text-sm uppercase tracking-wider mb-3">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/category/electronics" className="hover:text-white transition-colors">Electronics</Link></li>
              <li><Link href="/category/clothing" className="hover:text-white transition-colors">Clothing</Link></li>
              <li><Link href="/category/home-goods" className="hover:text-white transition-colors">Home & Garden</Link></li>
              <li><Link href="/category/all?sale=true" className="hover:text-white transition-colors">Sale</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-white font-medium text-sm uppercase tracking-wider mb-3">Support</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
              <li><Link href="/returns" className="hover:text-white transition-colors">Returns</Link></li>
              <li><Link href="/shipping" className="hover:text-white transition-colors">Shipping Info</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Store */}
          <div>
            <h4 className="text-white font-medium text-sm uppercase tracking-wider mb-3">Visit Us</h4>
            <address className="text-sm not-italic space-y-1 text-gray-400">
              <p>123 Main Street</p>
              <p>New York, NY 10001</p>
              <p className="mt-2">Mon–Sat: 9am – 7pm</p>
              <p>Sun: 11am – 5pm</p>
              <p className="mt-2">
                <a href="tel:+15550000000" className="hover:text-white transition-colors">+1 (555) 000-0000</a>
              </p>
            </address>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Storefront. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
