import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  IndianRupee,
  Package,
  ShoppingBag,
  Star,
  Tags,
  TriangleAlert,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/index.js';
import { useAuth } from '../../context/AuthContext.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { PageLoader } from '../../components/Loader.jsx';
import { formatCurrency, formatDate } from '../../utils/format.js';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminApi
      .stats()
      .then(({ data: response }) => {
        if (active) setData(response);
      })
      .catch(() => {
        if (active) toast.error('Could not load dashboard data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <PageLoader label="Loading dashboard..." />;

  const stats = data?.stats || {};

  const cards = [
    {
      label: 'Total revenue',
      value: formatCurrency(stats.revenue),
      icon: IndianRupee,
      hint: 'Excluding cancelled orders',
    },
    {
      label: 'Orders',
      value: stats.totalOrders ?? 0,
      icon: ShoppingBag,
      hint: `${stats.pendingOrders ?? 0} pending`,
    },
    {
      label: 'Active products',
      value: stats.activeProducts ?? 0,
      icon: Package,
      hint: `${stats.totalProducts ?? 0} total`,
    },
    {
      label: 'Customers',
      value: stats.totalUsers ?? 0,
      icon: Users,
      hint: 'Registered accounts',
    },
  ];

  const quickLinks = [
    {
      to: '/admin/products',
      label: 'Add a product',
      description: 'Update catalog and stock',
      icon: Package,
    },
    {
      to: '/admin/orders',
      label: 'Process orders',
      description: 'Move pending orders forward',
      icon: ShoppingBag,
    },
    {
      to: '/admin/reviews',
      label: 'Moderate reviews',
      description: 'Approve or hide feedback',
      icon: Star,
    },
    {
      to: '/admin/categories',
      label: 'Manage categories',
      description: 'Organise the storefront',
      icon: Tags,
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
            Overview
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
            Good to see you, {user?.name?.split(' ')[0]}.
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Here is what is happening in the store today.
          </p>
        </div>
        <Link to="/admin/products" className="btn-primary">
          <Package size={16} /> Add product
        </Link>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="card p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {card.label}
                </p>
                <p className="mt-2 text-2xl font-bold">{card.value}</p>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <card.icon size={20} />
              </span>
            </div>
            <p className="mt-3 text-[11px] text-slate-400">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <section className="table-wrap">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold">Recent orders</h2>
              <p className="text-xs text-slate-500">Latest five orders placed</p>
            </div>
            <Link
              to="/admin/orders"
              className="flex items-center gap-1 text-xs font-semibold text-brand-700"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {data?.recentOrders?.length ? (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <Link
                        to={`/orders/${order._id}`}
                        className="font-semibold text-brand-700 hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td>
                      <p className="font-medium">{order.user?.name || 'Customer'}</p>
                      <p className="text-[11px] text-slate-400">
                        {order.user?.email}
                      </p>
                    </td>
                    <td className="whitespace-nowrap text-slate-500">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="font-semibold">{formatCurrency(order.total)}</td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="p-6 text-sm text-slate-500">No orders yet.</p>
          )}
        </section>

        <section className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">Low stock</h2>
              <p className="text-xs text-slate-500">Five units or fewer</p>
            </div>
            <TriangleAlert size={19} className="text-amber-500" />
          </div>
          <div className="mt-4 space-y-3">
            {data?.lowStock?.length ? (
              data.lowStock.map((product) => (
                <div key={product._id} className="flex items-center gap-3">
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    <img
                      src={product.images?.[0]}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{product.name}</p>
                    <p className="text-[11px] text-slate-400">
                      {product.stock} left in stock
                    </p>
                  </div>
                  <Link
                    to="/admin/products"
                    className="text-[11px] font-semibold text-brand-700"
                  >
                    Edit
                  </Link>
                </div>
              ))
            ) : (
              <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">
                Every active product has healthy stock.
              </p>
            )}
          </div>
        </section>
      </div>

      <section className="mt-6">
        <h2 className="text-base font-semibold">Quick actions</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="card group flex items-start gap-3 p-4 transition hover:-translate-y-0.5 hover:border-brand-200"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white">
                <item.icon size={17} />
              </span>
              <div>
                <p className="text-sm font-semibold">{item.label}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {item.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
