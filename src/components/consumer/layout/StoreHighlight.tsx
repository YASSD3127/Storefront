// src/components/consumer/layout/StoreHighlight.tsx
import { MapPin, Clock, Phone } from "lucide-react";

export function StoreHighlight() {
  return (
    <section className="bg-gray-900 rounded-3xl p-10 text-white">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-primary-400">
            Physical Store
          </span>
          <h2 className="text-h2 mt-2">Visit Us In-Store</h2>
          <p className="text-gray-400 mt-3 leading-relaxed">
            Experience our full product range in person. Our knowledgeable staff are here to help you find exactly what you need.
          </p>
          <a
            href="https://maps.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-white text-gray-900 rounded-xl font-medium text-sm hover:bg-gray-100 transition-colors"
          >
            <MapPin size={16} />
            Get Directions
          </a>
        </div>
        <div className="space-y-4">
          {[
            { icon: MapPin, label: "Address", value: "123 Main Street, New York, NY 10001" },
            { icon: Clock, label: "Hours", value: "Mon–Sat: 9am–7pm  •  Sun: 11am–5pm" },
            { icon: Phone, label: "Phone", value: "+1 (555) 000-0000" },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-3">
              <div className="p-2.5 bg-white/10 rounded-lg flex-shrink-0">
                <Icon size={16} className="text-primary-400" />
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
                <p className="text-sm text-white mt-0.5">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
