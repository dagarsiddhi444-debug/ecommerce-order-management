import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, RefreshCw, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/index.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import { PageLoader } from '../../components/Loader.jsx';
import { formatCurrency, formatDate } from '../../utils/format.js';

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = async () => {
    const { data } = await adminApi.orders();
    setOrders(data.orders);
  };

  useEffect(() => {
    let active = true;
    adminApi
      .orders()
      .then(({ data }) => {
        if (active) setOrders(data.orders);
      })
      .catch(() => {
        if (active) toast.error('Could not load orders.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === 'All' || order.status === statusFilter;
      const matchesSearch =
        !term ||
        order.orderNumber.toLowerCase().includes(term) ||
        order.user?.name?.toLowerCase().includes(term) ||
        order.user?.email?.toLowerCase().includes(term);
      return matchesStatus && matchesSearch;
    });
  }, [orders, search, statusFilter]);

  const counts = useMemo(
    () => ({
      all: orders.length,
      pending: orders.filter((order) => order.status === 'Pending').length,
      active: orders.filter((order) =>
        ['Processing', 'Shipped'].includes(order.status)
      ).length,
      delivered: orders.filter((order) => order.status === 'Delivered').length,
    }),
    [orders]
  );

  const changeStatus = async (order, status) => {
    if (status === order.status) return;
    if (
      status === 'Cancelled' &&
      !window.confirm(
        'Cancel this order? Its stock will be returned to the catalog.'
      )
    ) {
      return;
    }
    if (
      status === 'Delivered' &&
      !window.confirm('Mark this order as delivered?')
    ) {
      return;
    }

    setUpdatingId(order._id);
    try {
      const { data } = await adminApi.updateOrderStatus(order._id, status);
      setOrders((current) =>
        current.map((item) =>
          item._id === order._id
            ? {
                ...item,
                status: data.order.status,
                paymentStatus: data.order.paymentStatus,
                statusHistory: data.order.statusHistory,
                deliveredAt: data.order.deliveredAt,
                cancelledAt: data.order.cancelledAt,
              }
            : item
        )
      );
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update order.');
    } finally {
      setUpdatingId(null);
    }
  };

  const refresh = async () => {
    try {
      await loadOrders();
      toast.success('Orders refreshed.');
    } catch {
      toast.error('Could not refresh orders.');
    }
  };

  if (loading) return <PageLoader label="Loading orders..." />;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
            Fulfilment
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold">Orders</h1>
          <p className="mt-1 text-sm text-slate-500">
            Review payments and move orders through fulfilment.
          </p>
        </div>
        <button type="button" onClick={refresh} className="btn-secondary">
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'All orders', value: counts.all },
          { label: 'Pending', value: counts.pending },
          { label: 'In progress', value: counts.active },
          { label: 'Delivered', value: counts.delivered },
        ].map((item) => (
          <div key={item.label} className="card px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              {item.label}
            </p>
            <p className="mt-1 text-xl font-bold">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search order number or customer"
            className="input-field pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="input-field w-full sm:w-44"
        >
          <option value="All">All statuses</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <div className="table-wrap mt-4">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Items</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th className="text-right">View</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <tr key={order._id}>
                <td>
                  <Link
                    to={`/orders/${order._id}`}
                    className="font-semibold text-brand-700 hover:underline"
                  >
                    {order.orderNumber}
                  </Link>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {order._id.slice(-6)}
                  </p>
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
                <td className="text-slate-500">
                  {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                </td>
                <td className="font-semibold">{formatCurrency(order.total)}</td>
                <td>
                  <p className="text-xs font-medium">{order.paymentMethod}</p>
                  <p
                    className={`text-[11px] ${
                      order.paymentStatus === 'Paid'
                        ? 'text-emerald-600'
                        : 'text-amber-600'
                    }`}
                  >
                    {order.paymentStatus}
                  </p>
                </td>
                <td>
                  <div className="flex flex-col gap-1.5">
                    <StatusBadge status={order.status} />
                    <select
                      value={order.status}
                      onChange={(event) =>
                        changeStatus(order, event.target.value)
                      }
                      disabled={
                        updatingId === order._id ||
                        ['Delivered', 'Cancelled'].includes(order.status)
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium outline-none focus:border-brand-400 disabled:opacity-50"
                      aria-label={`Update status for ${order.orderNumber}`}
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </td>
                <td>
                  <div className="flex justify-end">
                    <Link
                      to={`/orders/${order._id}`}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-brand-50 hover:text-brand-700"
                      aria-label={`View ${order.orderNumber}`}
                    >
                      <Eye size={16} />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="py-10 text-center text-slate-500">
                  No orders match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
