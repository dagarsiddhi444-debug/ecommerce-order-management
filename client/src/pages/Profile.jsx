import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  KeyRound,
  MapPin,
  Plus,
  Save,
  Shield,
  Trash2,
  User,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate } from '../utils/format.js';

const emptyAddress = {
  label: 'Home',
  fullName: '',
  phone: '',
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
};

export default function Profile() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);
  const [address, setAddress] = useState(emptyAddress);
  const [savingAddress, setSavingAddress] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);

  useEffect(() => {
    if (user) setProfile({ name: user.name, email: user.email });
  }, [user]);

  const updateProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await authApi.updateProfile(profile);
      setUser(data.user);
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setSavingPassword(true);
    try {
      const { data } = await authApi.changePassword(passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const addAddress = async (event) => {
    event.preventDefault();
    setSavingAddress(true);
    try {
      const { data } = await authApi.addAddress(address);
      setUser(data.user);
      setAddress(emptyAddress);
      setShowAddressForm(false);
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save address.');
    } finally {
      setSavingAddress(false);
    }
  };

  const deleteAddress = async (addressId) => {
    if (!window.confirm('Remove this saved address?')) return;
    try {
      const { data } = await authApi.deleteAddress(addressId);
      setUser(data.user);
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not remove address.');
    }
  };

  const setAddressField = (field) => (event) =>
    setAddress((current) => ({ ...current, [field]: event.target.value }));

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="section-eyebrow">Your account</p>
          <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
            Profile settings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Member since {formatDate(user?.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-card">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">
            {user?.name?.charAt(0).toUpperCase()}
          </span>
          <div>
            <p className="text-sm font-semibold">{user?.name}</p>
            <p className="flex items-center gap-1 text-[11px] text-slate-500">
              {user?.role === 'admin' ? (
                <>
                  <Shield size={11} /> Administrator
                </>
              ) : (
                <>
                  <BadgeCheck size={11} /> Customer account
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {user?.role === 'admin' && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink px-5 py-4 text-white">
          <div>
            <p className="text-sm font-semibold">You are signed in as an admin.</p>
            <p className="text-xs text-white/60">
              Manage products, categories, orders and reviews.
            </p>
          </div>
          <Link to="/admin" className="btn-primary">
            Open admin dashboard
          </Link>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-700">
              <User size={16} />
            </span>
            <h2 className="text-base font-semibold">Personal details</h2>
          </div>
          <form onSubmit={updateProfile} className="mt-5 space-y-4">
            <div>
              <label className="label" htmlFor="profile-name">
                Full name
              </label>
              <input
                id="profile-name"
                required
                value={profile.name}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="label" htmlFor="profile-email">
                Email address
              </label>
              <input
                id="profile-email"
                type="email"
                required
                value={profile.email}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    email: event.target.value,
                  }))
                }
                className="input-field"
              />
            </div>
            <button type="submit" disabled={savingProfile} className="btn-primary">
              <Save size={16} />
              {savingProfile ? 'Saving...' : 'Save changes'}
            </button>
          </form>
        </section>

        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-700">
              <KeyRound size={16} />
            </span>
            <h2 className="text-base font-semibold">Change password</h2>
          </div>
          <form onSubmit={changePassword} className="mt-5 space-y-4">
            <div>
              <label className="label" htmlFor="current-password">
                Current password
              </label>
              <input
                id="current-password"
                type="password"
                required
                value={passwords.currentPassword}
                onChange={(event) =>
                  setPasswords((current) => ({
                    ...current,
                    currentPassword: event.target.value,
                  }))
                }
                className="input-field"
                placeholder="Current password"
              />
            </div>
            <div>
              <label className="label" htmlFor="new-password">
                New password
              </label>
              <input
                id="new-password"
                type="password"
                required
                minLength={6}
                value={passwords.newPassword}
                onChange={(event) =>
                  setPasswords((current) => ({
                    ...current,
                    newPassword: event.target.value,
                  }))
                }
                className="input-field"
                placeholder="At least 6 characters"
              />
            </div>
            <button
              type="submit"
              disabled={savingPassword}
              className="btn-secondary"
            >
              <KeyRound size={16} />
              {savingPassword ? 'Updating...' : 'Update password'}
            </button>
          </form>
        </section>
      </div>

      <section className="card mt-6 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-700">
              <MapPin size={16} />
            </span>
            <div>
              <h2 className="text-base font-semibold">Saved addresses</h2>
              <p className="text-xs text-slate-500">
                Use these to speed up checkout.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowAddressForm((open) => !open)}
            className="btn-secondary"
          >
            <Plus size={16} /> Add address
          </button>
        </div>

        {showAddressForm && (
          <form
            onSubmit={addAddress}
            className="mt-5 grid gap-4 rounded-2xl border border-slate-100 bg-slate-50/50 p-4 sm:grid-cols-2"
          >
            <div>
              <label className="label">Label</label>
              <input
                value={address.label}
                onChange={setAddressField('label')}
                className="input-field"
                placeholder="Home / Work"
              />
            </div>
            <div>
              <label className="label">Full name</label>
              <input
                required
                value={address.fullName}
                onChange={setAddressField('fullName')}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">Phone</label>
              <input
                required
                value={address.phone}
                onChange={setAddressField('phone')}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">Postal code</label>
              <input
                required
                value={address.postalCode}
                onChange={setAddressField('postalCode')}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Street address</label>
              <input
                required
                value={address.street}
                onChange={setAddressField('street')}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">City</label>
              <input
                required
                value={address.city}
                onChange={setAddressField('city')}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">State</label>
              <input
                required
                value={address.state}
                onChange={setAddressField('state')}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">Country</label>
              <input
                required
                value={address.country}
                onChange={setAddressField('country')}
                className="input-field"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                disabled={savingAddress}
                className="btn-primary"
              >
                {savingAddress ? 'Saving...' : 'Save address'}
              </button>
              <button
                type="button"
                onClick={() => setShowAddressForm(false)}
                className="btn-ghost"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {user?.addresses?.length === 0 && (
            <p className="text-sm text-slate-500">
              No saved addresses yet. Add one to make checkout faster.
            </p>
          )}
          {user?.addresses?.map((saved) => (
            <div
              key={saved._id}
              className="rounded-xl border border-slate-100 p-4 text-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-700">
                  {saved.label || 'Saved'}
                </span>
                <button
                  type="button"
                  onClick={() => deleteAddress(saved._id)}
                  className="rounded p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                  aria-label="Delete address"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <p className="mt-2 font-semibold">{saved.fullName}</p>
              <p className="mt-0.5 text-xs leading-5 text-slate-500">
                {saved.street}, {saved.city}, {saved.state} {saved.postalCode},{' '}
                {saved.country}
                <br />
                {saved.phone}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
