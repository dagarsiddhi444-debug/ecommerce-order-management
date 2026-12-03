import { Link } from 'react-router-dom';
import { ShoppingBag, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useShop } from '../context/ShopContext.jsx';
import QuantitySelector from '../components/QuantitySelector.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatCurrency } from '../utils/format.js';

export default function Cart() {
  const {
    cart,
    cartLoading,
    updateCartItem,
    removeCartItem,
    clearCart,
  } = useShop();

  const handleQuantity = async (productId, quantity, max) => {
    if (quantity > max) {
      toast.error(`Only ${max} unit(s) available.`);
      return;
    }
    try {
      await updateCartItem(productId, quantity);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update cart.');
    }
  };

  const handleRemove = async (productId) => {
    try {
      await removeCartItem(productId);
      toast.success('Item removed from your cart.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not remove item.');
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Remove all items from your cart?')) return;
    try {
      await clearCart();
      toast.success('Cart cleared.');
    } catch {
      toast.error('Could not clear your cart.');
    }
  };

  if (cartLoading && cart.items.length === 0) {
    return (
      <div className="container-page py-16">
        <div className="skeleton mx-auto h-80 max-w-3xl" />
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Add a few everyday essentials and they will show up here."
          action={
            <Link to="/shop" className="btn-primary">
              Browse products
            </Link>
          }
        />
      </div>
    );
  }

  const freeShippingGap = Math.max(0, 999 - cart.itemsTotal);

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="section-eyebrow">Your bag</p>
          <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
            Shopping cart
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {cart.itemCount} item{cart.itemCount === 1 ? '' : 's'} ready to go
          </p>
        </div>
        <button type="button" onClick={handleClear} className="btn-ghost text-rose-500">
          <Trash2 size={16} /> Clear cart
        </button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          {cart.items.map((item) => (
            <div
              key={item.product._id}
              className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
            >
              <Link
                to={`/product/${item.product.slug}`}
                className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-24"
              >
                <img
                  src={item.product.images?.[0]}
                  alt={item.product.name}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <Link
                  to={`/product/${item.product.slug}`}
                  className="line-clamp-2 text-sm font-semibold hover:text-brand-700"
                >
                  {item.product.name}
                </Link>
                <p className="mt-1 text-xs text-slate-500">
                  {formatCurrency(item.product.price)} each
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {item.product.stock} in stock
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <QuantitySelector
                  value={item.quantity}
                  max={item.product.stock}
                  onChange={(quantity) =>
                    handleQuantity(item.product._id, quantity, item.product.stock)
                  }
                />
                <div className="text-right">
                  <p className="text-sm font-bold">
                    {formatCurrency(item.lineTotal)}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleRemove(item.product._id)}
                    className="mt-1 text-[11px] font-semibold text-rose-500 hover:text-rose-600"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="h-fit lg:sticky lg:top-28">
          <div className="card p-5">
            <h2 className="text-base font-semibold">Order summary</h2>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Items ({cart.itemCount})</span>
                <span>{formatCurrency(cart.itemsTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Shipping</span>
                <span>
                  {cart.shippingFee === 0 ? 'Free' : formatCurrency(cart.shippingFee)}
                </span>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <div className="flex justify-between text-base font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(cart.total)}</span>
                </div>
              </div>
            </div>

            {freeShippingGap > 0 ? (
              <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700">
                Add {formatCurrency(freeShippingGap)} more for free shipping.
              </p>
            ) : (
              <p className="mt-4 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                You unlocked free shipping.
              </p>
            )}

            <Link to="/checkout" className="btn-primary mt-5 w-full py-3">
              Proceed to checkout
            </Link>
            <Link
              to="/shop"
              className="mt-3 block text-center text-xs font-semibold text-slate-500 hover:text-brand-700"
            >
              Continue shopping
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
