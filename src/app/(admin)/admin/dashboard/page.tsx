// src/app/(admin)/admin/dashboard/page.tsx
import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";
import { TrendingUp, ShoppingBag, Users, Package, AlertTriangle } from "lucide-react";

export const metadata: Metadata = { title: "Dashboard" };

async function getDashboardData() {
  const today = new Date();
  const startOfDay = new Date(today.setHours(0, 0, 0, 0));
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const [
    todayOrders,
    monthOrders,
    totalCustomers,
    lowStockProducts,
    recentOrders,
  ] = await Promise.all([
    prisma.order.aggregate({
      where: { createdAt: { gte: startOfDay }, paymentStatus: "PAID" },
      _sum: { total: true },
      _count: true,
    }),
    prisma.order.aggregate({
      where: { createdAt: { gte: startOfMonth }, paymentStatus: "PAID" },
      _sum: { total: true },
      _count: true,
      _avg: { total: true },
    }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.findMany({
      where: {
        status: "PUBLISHED",
        trackInventory: true,
        inventoryQuantity: { lte: 5, gt: 0 },
      },
      select: { id: true, name: true, sku: true, inventoryQuantity: true },
      take: 5,
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);

  return { todayOrders, monthOrders, totalCustomers, lowStockProducts, recentOrders };
}

export default async function DashboardPage() {
  const { todayOrders, monthOrders, totalCustomers, lowStockProducts, recentOrders } =
    await getDashboardData();

  const kpis = [
    {
      label: "Today's Sales",
      value: formatCurrency(Number(todayOrders._sum.total ?? 0)),
      sub: `${todayOrders._count} orders`,
      icon: TrendingUp,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "This Month",
      value: formatCurrency(Number(monthOrders._sum.total ?? 0)),
      sub: `${monthOrders._count} orders`,
      icon: ShoppingBag,
      color: "bg-purple-50 text-purple-600",
    },
    {
      label: "Avg Order Value",
      value: formatCurrency(Number(monthOrders._avg.total ?? 0)),
      sub: "this month",
      icon: Package,
      color: "bg-orange-50 text-orange-600",
    },
    {
      label: "Total Customers",
      value: totalCustomers.toLocaleString(),
      sub: "registered",
      icon: Users,
      color: "bg-green-50 text-green-600",
    },
  ];

  const statusColors: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-700",
    CONFIRMED: "bg-blue-100 text-blue-700",
    PROCESSING: "bg-indigo-100 text-indigo-700",
    SHIPPED: "bg-purple-100 text-purple-700",
    DELIVERED: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-700",
    REFUNDED: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h2 text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Welcome back. Here's what's happening today.</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
                <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
              </div>
              <div className={`p-2.5 rounded-lg ${color}`}>
                <Icon size={18} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent orders */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Recent Orders</h2>
            <a href="/admin/orders" className="text-xs text-primary-600 hover:underline">View all</a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                <tr>
                  <th className="text-left px-5 py-3">Order</th>
                  <th className="text-left px-5 py-3">Customer</th>
                  <th className="text-left px-5 py-3">Total</th>
                  <th className="text-left px-5 py-3">Status</th>
                  <th className="text-left px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3 font-medium text-primary-600">
                      <a href={`/admin/orders/${order.id}`}>{order.orderNumber}</a>
                    </td>
                    <td className="px-5 py-3 text-gray-600">
                      {order.user?.name ?? order.guestEmail ?? "Guest"}
                    </td>
                    <td className="px-5 py-3 font-medium">{formatCurrency(Number(order.total))}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[order.status] ?? "bg-gray-100"}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-400">{formatDate(order.createdAt)}</td>
                  </tr>
                ))}
                {recentOrders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-gray-400">No orders yet</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low stock alerts */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <AlertTriangle size={16} className="text-orange-500" />
            <h2 className="font-semibold text-gray-900">Low Stock Alerts</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {lowStockProducts.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-gray-400">All products well-stocked</p>
            ) : (
              lowStockProducts.map((p) => (
                <div key={p.id} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900 line-clamp-1">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.sku}</p>
                  </div>
                  <span className="text-sm font-bold text-orange-500">{p.inventoryQuantity}</span>
                </div>
              ))
            )}
          </div>
          {lowStockProducts.length > 0 && (
            <div className="px-5 py-3 border-t border-gray-100">
              <a href="/admin/inventory" className="text-xs text-primary-600 hover:underline">Manage inventory →</a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
