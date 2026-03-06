// src/app/(admin)/admin/inventory/page.tsx
import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Package, TrendingDown, AlertTriangle } from "lucide-react";

export const metadata: Metadata = { title: "Inventory" };

export default async function InventoryPage() {
  const [products, recentAdjustments] = await Promise.all([
    prisma.product.findMany({
      where: { status: "PUBLISHED", trackInventory: true },
      select: {
        id: true,
        name: true,
        sku: true,
        inventoryQuantity: true,
        reservedQuantity: true,
        lowStockThreshold: true,
      },
      orderBy: { inventoryQuantity: "asc" },
      take: 50,
    }),
    prisma.inventoryAdjustment.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        product: { select: { name: true } },
        user: { select: { name: true } },
      },
    }),
  ]);

  const outOfStock = products.filter((p) => p.inventoryQuantity <= 0);
  const lowStock = products.filter((p) => p.inventoryQuantity > 0 && p.inventoryQuantity <= p.lowStockThreshold);
  const healthy = products.filter((p) => p.inventoryQuantity > p.lowStockThreshold);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h2 text-gray-900">Inventory</h1>
        <p className="text-sm text-gray-500 mt-0.5">Monitor and adjust stock levels</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Out of Stock", count: outOfStock.length, color: "text-red-500", bg: "bg-red-50", icon: TrendingDown },
          { label: "Low Stock", count: lowStock.length, color: "text-orange-500", bg: "bg-orange-50", icon: AlertTriangle },
          { label: "Healthy Stock", count: healthy.length, color: "text-green-600", bg: "bg-green-50", icon: Package },
        ].map(({ label, count, color, bg, icon: Icon }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-5 flex items-center gap-4">
            <div className={`p-3 rounded-lg ${bg}`}>
              <Icon size={20} className={color} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{count}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Inventory table */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Stock Levels</h2>
            <button className="text-xs text-primary-600 border border-primary-200 px-3 py-1.5 rounded-lg hover:bg-primary-50">
              Import CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                <tr>
                  <th className="text-left px-4 py-3">Product</th>
                  <th className="text-left px-4 py-3">SKU</th>
                  <th className="text-left px-4 py-3">Available</th>
                  <th className="text-left px-4 py-3">Reserved</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map((p) => {
                  const available = p.inventoryQuantity - p.reservedQuantity;
                  const isOut = p.inventoryQuantity <= 0;
                  const isLow = !isOut && p.inventoryQuantity <= p.lowStockThreshold;

                  return (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900 line-clamp-1">{p.name}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{p.sku ?? "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`font-semibold ${isOut ? "text-red-500" : isLow ? "text-orange-500" : "text-gray-900"}`}>
                          {available}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{p.reservedQuantity}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          isOut ? "bg-red-100 text-red-600"
                          : isLow ? "bg-orange-100 text-orange-600"
                          : "bg-green-100 text-green-700"
                        }`}>
                          {isOut ? "Out of Stock" : isLow ? "Low Stock" : "In Stock"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button className="text-xs text-primary-600 hover:underline font-medium">
                          Adjust
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent adjustments */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Adjustments</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {recentAdjustments.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-gray-400">No adjustments yet</p>
            ) : (
              recentAdjustments.map((adj) => (
                <div key={adj.id} className="px-4 py-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900 line-clamp-1">{adj.product.name}</p>
                    <span className={`text-sm font-bold ${adj.changeAmount > 0 ? "text-green-600" : "text-red-500"}`}>
                      {adj.changeAmount > 0 ? "+" : ""}{adj.changeAmount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className="text-xs text-gray-400">{adj.reason} • {adj.user.name}</p>
                    <p className="text-xs text-gray-400">{formatDate(adj.createdAt)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
