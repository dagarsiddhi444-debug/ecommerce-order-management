import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Package, PackageSearch } from 'lucide-react';
import toast from 'react-hot-toast';
import { orderApi } from '../api/index.js';
import StatusBadge from '../components/StatusBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { PageLoader } from '../components/Loader.jsx';
import { formatCurrency, formatDate } from '../utils/format.js';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    orderApi
      .mine()
      .then(({ data }) => {
        if (active) setOrders(data.orders);
      })
      .catch(() => {
        if (active) toast.error('Could not load your orders.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <PageLoader label="Loading your orders..." />;

  return (
    <div className="container-page py-8 sm:py-12">
      <div>
        <p className="section-eyebrow">Purchase history</p>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
          My orders
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track pending deliveries, revisit past purchases and cancel pending
          orders.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={PackageSearch}
            title="No orders yet"
            description="When you place your first order, it will appear here with its status timeline."
            action={
              <Link to="/shop" className="btn-primary">
                Start shopping
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => (
            <article key={order._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <Package size={20} />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-bold">{order.orderNumber}</h2>
                      <StatusBadge status={order.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Placed {formatDate(order.createdAt)} ·{' '}
                      {order.items.reduce((sum, item) => sum + item.quantity, 0)}{' '}
                      item
                      {order.items.reduce(
                        (sum, item) => sum + item.quantity,
                        0
                      ) === 1
                        ? ''
                        : 's'}
                    </p>
                    <p className="mt-2 line-clamp-1 text-xs text-slate-400">
                      {order.items.map((item) => item.name).join(', ')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-5">
                  <div className="text-right">
                    <p className="text-[11px] uppercase tracking-wide text-slate-400">
                      Total
                    </p>
                    <p className="text-base font-bold">
                      {formatCurrency(order.total)}
                    </p>
                  </div>
                  <Link
                    to={`/orders/${order._id}`}
                    className="btn-secondary whitespace-nowrap"
                  >
                    View details <ArrowRight size={15} />
                  </Link>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-100 pt-4 text-[11px] text-slate-500">
                <span>Payment: {order.paymentMethod}</span>
                <span>Payment status: {order.paymentStatus}</span>
                <span className="truncate">
                  Deliver to: {order.shippingAddress.city},{' '}
                  {order.shippingAddress.state}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
