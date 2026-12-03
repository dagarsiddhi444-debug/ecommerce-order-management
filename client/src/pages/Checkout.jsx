import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Banknote,
  Check,
  CreditCard,
  MapPin,
  ShoppingBag,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { orderApi } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useShop } from '../context/ShopContext.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatCurrency } from '../utils/format.js';

const emptyAddress = {
  fullName: '',
  phone: '',
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
};

export default function Checkout() {
  const { user } = useAuth();
  const { cart, refreshCart } = useShop();
  const navigate = useNavigate();
  const savedAddress = user?.addresses?.[0];

  const [address, setAddress] = useState(() =>
    savedAddress ? { ...emptyAddress, ...savedAddress } : emptyAddress
  );
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [placing, setPlacing] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState(
    savedAddress?._id || ''
  );

  const update = (field) => (event) =>
    setAddress((current) => ({ ...current, [field]: event.target.value }));

  const useSavedAddress = (saved) => {
    setSelectedAddressId(saved._id);
    setAddress({
      fullName: saved.fullName,
      phone: saved.phone,
      street: saved.street,
      city: saved.city,
      state: saved.state,
      postalCode: saved.postalCode,
      country: saved.country || 'India',
    });
  };

  const placeOrder = async (event) => {
    event.preventDefault();
    if (cart.items.length === 0) return;
    setPlacing(true);
    try {
      const { data } = await orderApi.create({
        shippingAddress: address,
        paymentMethod,
      });
      await refreshCart();
      toast.success('Order placed successfully.');
      navigate(`/orders/${data.order._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not place your order.');
    } finally {
      setPlacing(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Nothing to check out"
          description="Your cart is empty. Add a product before placing an order."
          action={
            <Link to="/shop" className="btn-primary">
              Browse products
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-page py-8 sm:py-12">
      <div>
        <p className="section-eyebrow">Almost there</p>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          This is a demo checkout. No real payment will be taken.
        </p>
      </div>

      <form onSubmit={placeOrder} className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-700">
                  <MapPin size={16} />
                </span>
                <h2 className="text-base font-semibold">Shipping address</h2>
              </div>
              {user?.addresses?.length > 0 && (
                <span className="text-[11px] text-slate-400">
                  {user.addresses.length} saved address
                  {user.addresses.length === 1 ? '' : 'es'}
                </span>
              )}
            </div>

            {user?.addresses?.length > 0 && (
              <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                {user.addresses.map((saved) => (
                  <button
                    key={saved._id}
                    type="button"
                    onClick={() => useSavedAddress(saved)}
                    className={`min-w-[210px] rounded-xl border p-3 text-left text-xs transition ${
                      selectedAddressId === saved._id
                        ? 'border-brand-500 bg-brand-50/60'
                        : 'border-slate-200 hover:border-brand-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-700">
                        {saved.label || 'Saved'}
                      </span>
                      {selectedAddressId === saved._id && (
                        <Check size={14} className="text-brand-700" />
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-slate-500">
                      {saved.street}, {saved.city}
                    </p>
                  </button>
                ))}
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="fullName">
                  Full name
                </label>
                <input
                  id="fullName"
                  required
                  value={address.fullName}
                  onChange={update('fullName')}
                  className="input-field"
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="label" htmlFor="phone">
                  Phone
                </label>
                <input
                  id="phone"
                  required
                  value={address.phone}
                  onChange={update('phone')}
                  className="input-field"
                  placeholder="10-digit mobile number"
                />
              </div>
              <div>
                <label className="label" htmlFor="postalCode">
                  Postal code
                </label>
                <input
                  id="postalCode"
                  required
                  value={address.postalCode}
                  onChange={update('postalCode')}
                  className="input-field"
                  placeholder="560001"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="street">
                  Street address
                </label>
                <input
                  id="street"
                  required
                  value={address.street}
                  onChange={update('street')}
                  className="input-field"
                  placeholder="House number, street, area"
                />
              </div>
              <div>
                <label className="label" htmlFor="city">
                  City
                </label>
                <input
                  id="city"
                  required
                  value={address.city}
                  onChange={update('city')}
                  className="input-field"
                  placeholder="City"
                />
              </div>
              <div>
                <label className="label" htmlFor="state">
                  State
                </label>
                <input
                  id="state"
                  required
                  value={address.state}
                  onChange={update('state')}
                  className="input-field"
                  placeholder="State"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="country">
                  Country
                </label>
                <input
                  id="country"
                  required
                  value={address.country}
                  onChange={update('country')}
                  className="input-field"
                  placeholder="Country"
                />
              </div>
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-700">
                <CreditCard size={16} />
              </span>
              <h2 className="text-base font-semibold">Payment method</h2>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                  paymentMethod === 'COD'
                    ? 'border-brand-500 bg-brand-50/60'
                    : 'border-slate-200 hover:border-brand-200'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="COD"
                  checked={paymentMethod === 'COD'}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                  className="mt-1 h-4 w-4 text-brand-700 focus:ring-brand-500"
                />
                <span>
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <Banknote size={16} /> Cash on delivery
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-slate-500">
                    Pay when your order arrives. Payment status starts as pending.
                  </span>
                </span>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                  paymentMethod === 'Demo Card'
                    ? 'border-brand-500 bg-brand-50/60'
                    : 'border-slate-200 hover:border-brand-200'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="Demo Card"
                  checked={paymentMethod === 'Demo Card'}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                  className="mt-1 h-4 w-4 text-brand-700 focus:ring-brand-500"
                />
                <span>
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <CreditCard size={16} /> Demo card
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-slate-500">
                    Simulated payment. The order is marked paid immediately.
                  </span>
                </span>
              </label>
            </div>

            <p className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
              <BadgeCheck size={15} className="text-brand-700" />
              No card details are collected and no payment gateway is connected.
            </p>
          </section>
        </div>

        <aside className="h-fit lg:sticky lg:top-28">
          <div className="card p-5">
            <h2 className="text-base font-semibold">Your order</h2>
            <div className="mt-4 space-y-3">
              {cart.items.map((item) => (
                <div key={item.product._id} className="flex gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    <img
                      src={item.product.images?.[0]}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[10px] font-bold text-white">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs font-semibold">
                      {item.product.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {formatCurrency(item.product.price)} each
                    </p>
                  </div>
                  <p className="text-xs font-semibold">
                    {formatCurrency(item.lineTotal)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span>{formatCurrency(cart.itemsTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Shipping</span>
                <span>
                  {cart.shippingFee === 0 ? 'Free' : formatCurrency(cart.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold">
                <span>Total</span>
                <span>{formatCurrency(cart.total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={placing}
              className="btn-primary mt-5 w-full py-3"
            >
              {placing ? 'Placing order...' : 'Place order'}
            </button>
            <Link
              to="/cart"
              className="mt-3 block text-center text-xs font-semibold text-slate-500 hover:text-brand-700"
            >
              Back to cart
            </Link>
          </div>
        </aside>
      </form>
    </div>
  );
}
