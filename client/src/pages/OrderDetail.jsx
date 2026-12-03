import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  CreditCard,
  MapPin,
  Package,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { orderApi } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { PageLoader } from '../components/Loader.jsx';
import { formatCurrency, formatDateTime } from '../utils/format.js';

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    orderApi
      .get(id)
      .then(({ data }) => {
        if (active) setOrder(data.order);
      })
      .catch((error) => {
        if (!active) return;
        toast.error(
          error.response?.status === 404
            ? 'Order not found.'
            : 'Could not load this order.'
        );
        navigate('/orders');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, navigate]);

  const cancelOrder = async () => {
    if (!window.confirm('Cancel this order? Stock will be returned to the store.')) {
      return;
    }
    setCancelling(true);
    try {
      const { data } = await orderApi.cancel(order._id);
      setOrder(data.order);
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <PageLoader label="Loading order..." />;
  if (!order) return null;

  const isAdmin = user?.role === 'admin';

  return (
    <div className="container-page py-8 sm:py-12">
      <Link
        to={isAdmin ? '/admin/orders' : '/orders'}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-700"
      >
        <ArrowLeft size={16} /> {isAdmin ? 'Back to admin orders' : 'Back to orders'}
      </Link>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="section-eyebrow">Order details</p>
          <h1 className="mt-2 font-display text-3xl font-semibold">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Placed {formatDateTime(order.createdAt)} by{' '}
            {order.user?.name || user?.name}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={order.status} />
          {order.status === 'Pending' && !isAdmin && (
            <button
              type="button"
              onClick={cancelOrder}
              disabled={cancelling}
              className="btn-danger py-2"
            >
              <XCircle size={15} />
              {cancelling ? 'Cancelling...' : 'Cancel order'}
            </button>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <Package size={18} className="text-brand-700" /> Items
            </h2>
            <div className="mt-4 space-y-4">
              {order.items.map((item) => (
                <div key={`${item.product}-${item.name}`} className="flex gap-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-slate-300">
                        <Package size={22} />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{item.name}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Qty {item.quantity} × {formatCurrency(item.price)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="card p-5">
            <h2 className="text-base font-semibold">Status timeline</h2>
            <div className="mt-5">
              {order.statusHistory?.map((event, index) => {
                const isLast = index === order.statusHistory.length - 1;
                const isCancelled = event.status === 'Cancelled';
                return (
                  <div key={`${event.status}-${event.at}`} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      {isCancelled ? (
                        <XCircle size={20} className="text-rose-500" />
                      ) : (
                        <CheckCircle2
                          size={20}
                          className={isLast ? 'text-brand-700' : 'text-emerald-500'}
                        />
                      )}
                      {index < order.statusHistory.length - 1 && (
                        <span className="my-1 h-full min-h-8 w-px bg-slate-200" />
                      )}
                    </div>
                    <div className="pb-5">
                      <p className="text-sm font-semibold">{event.status}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{event.note}</p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {formatDateTime(event.at)}
                      </p>
                    </div>
                  </div>
                );
              })}
              {(!order.statusHistory || order.statusHistory.length === 0) && (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Circle size={16} /> Order placed.
                </div>
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <MapPin size={18} className="text-brand-700" /> Delivery address
            </h2>
            <div className="mt-3 text-sm leading-6 text-slate-600">
              <p className="font-semibold text-ink">
                {order.shippingAddress.fullName}
              </p>
              <p>{order.shippingAddress.street}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                {order.shippingAddress.postalCode}
              </p>
              <p>{order.shippingAddress.country}</p>
              <p className="mt-1 text-xs text-slate-400">
                Phone: {order.shippingAddress.phone}
              </p>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <CreditCard size={18} className="text-brand-700" /> Payment
            </h2>
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Method</span>
                <span className="font-semibold text-ink">
                  {order.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Status</span>
                <span className="font-semibold text-ink">
                  {order.paymentStatus}
                </span>
              </div>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="text-base font-semibold">Order summary</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span>{formatCurrency(order.itemsTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Shipping</span>
                <span>
                  {order.shippingFee === 0
                    ? 'Free'
                    : formatCurrency(order.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
